<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use App\Services\DnsTxtResolver;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProjectAuditTest extends TestCase
{
    use RefreshDatabase;

    private const ID = 'site-auditado-ab12';

    private const OFF = ['lighthouse' => false, 'ga4' => false, 'clarity' => false, 'robots' => false, 'sitemap' => false, 'gsc' => false];

    private const HOME_GA4 = '<html><head><script async src="https://www.googletagmanager.com/gtag/js?id=G-ABC1234567"></script></head></html>';

    private const PSI = 'www.googleapis.com/pagespeedonline/*';

    private object $dns;

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
        Http::preventStrayRequests();
        Log::spy(); // as falhas simuladas não vão para o laravel.log
        $this->fakeDns([]);
    }

    // Só os itens passados ficam ligados
    private function makeProject(array $monitoring, array $health = [], array $attributes = []): Project
    {
        return Project::forceCreate(array_merge([
            'id' => self::ID,
            'title' => 'Site Auditado',
            'category' => 'Vitrine',
            'status' => 'active',
            'domain' => ['current' => 'site.com.br'],
            'health' => array_merge(['monitoring' => array_merge(self::OFF, $monitoring)], $health),
        ], $attributes));
    }

    private function fakeSite(array $overrides = []): void
    {
        Http::fake(array_merge([
            'site.com.br/robots.txt' => Http::response("User-agent: *\nAllow: /\n", 200, ['Content-Type' => 'text/plain; charset=utf-8']),
            'site.com.br/sitemap.xml' => Http::response('<?xml version="1.0"?><urlset></urlset>', 200, ['Content-Type' => 'application/xml']),
            self::PSI => Http::response(['lighthouseResult' => ['categories' => [
                'performance' => ['score' => 0.91],
                'seo' => ['score' => 1],
                'best-practices' => ['score' => 0.96],
                'accessibility' => ['score' => 0.88],
            ]]]),
            'site.com.br' => Http::response(self::HOME_GA4),
        ], $overrides));
    }

    // Registros TXT por host; null simula falha na consulta
    private function fakeDns(array $records): void
    {
        $this->dns = new class($records) extends DnsTxtResolver
        {
            public array $asked = [];

            public function __construct(private array $records) {}

            public function txt(string $host): ?array
            {
                $this->asked[] = $host;

                return array_key_exists($host, $this->records) ? $this->records[$host] : [];
            }
        };
        $this->app->instance(DnsTxtResolver::class, $this->dns);
    }

    private function audit(): array
    {
        return $this->postJson('/api/workspace/projects/'.self::ID.'/audit')->assertOk()->json('health');
    }

    public function test_audita_so_itens_ligados_e_preserva_os_desligados(): void
    {
        $this->makeProject(['ga4' => true], ['tools' => ['ga4' => false, 'robots' => true, 'sitemap' => true]]);
        $this->fakeSite();

        $health = $this->audit();

        $this->assertTrue($health['tools']['ga4']);
        $this->assertTrue($health['tools']['robots']);
        $this->assertTrue($health['tools']['sitemap']);
        $this->assertSame(['ga4'], array_keys($health['checkedAt']));
        Http::assertSentCount(1);
        $this->assertNotNull(Project::find(self::ID)->last_audited_at);
    }

    public function test_resultados_automaticos_gravam_nos_dois_sentidos_sem_mexer_no_status(): void
    {
        $this->makeProject(
            ['ga4' => true, 'robots' => true, 'sitemap' => true],
            ['tools' => ['ga4' => true, 'robots' => true, 'sitemap' => true], 'sitemapUrl' => 'https://site.com.br/velho.xml'],
        );
        $this->fakeSite([
            'site.com.br/robots.txt' => Http::response('', 404),
            'site.com.br/sitemap.xml' => Http::response('<html>SPA</html>', 200, ['Content-Type' => 'text/html']),
            'site.com.br' => Http::response('<html><body class="BIG-ABC123">sem tag</body></html>'),
        ]);

        $health = $this->audit();

        $this->assertFalse($health['tools']['ga4']);
        $this->assertFalse($health['tools']['robots']);
        $this->assertFalse($health['tools']['sitemap']);
        $this->assertEqualsCanonicalizing(['ga4', 'robots', 'sitemap'], array_keys($health['checkedAt']));
        $this->assertArrayNotHasKey('errors', $health);
        $this->assertArrayNotHasKey('sitemapUrl', $health);
        $this->assertSame('active', Project::find(self::ID)->status);
    }

    public function test_sitemap_declarado_no_robots_txt_e_hosts_externos_ignorados(): void
    {
        $this->makeProject(['sitemap' => true]);
        $robots = "User-agent: *\nSitemap: http://169.254.169.254/latest/meta-data\n"
            ."sitemap: https://evil.example/sitemap.xml\nSitemap: https://www.site.com.br/mapa.xml\n";
        $this->fakeSite([
            'site.com.br/robots.txt' => Http::response($robots, 200, ['Content-Type' => 'text/plain']),
            'www.site.com.br/mapa.xml' => Http::response('<?xml version="1.0"?><sitemapindex></sitemapindex>'),
        ]);

        $health = $this->audit();

        $this->assertTrue($health['tools']['sitemap']);
        $this->assertSame('https://www.site.com.br/mapa.xml', $health['sitemapUrl']);
        $this->assertArrayNotHasKey('robots', $health['tools']);
        Http::assertNotSent(fn (Request $request) => str_contains($request->url(), '169.254.169.254')
            || str_contains($request->url(), 'evil.example')
            || $request->url() === 'https://site.com.br/sitemap.xml');
    }

    public function test_clarity_e_gsc_sao_promovidos_pela_home(): void
    {
        $this->makeProject(['clarity' => true, 'gsc' => true], ['tools' => ['clarity' => false, 'gsc' => false]]);
        $home = '<html><head><meta content="abc" name="google-site-verification" />'
            .'<script>t.src="https://www.clarity.ms/tag/"+i;</script></head></html>';
        $this->fakeSite(['site.com.br' => Http::response($home)]);

        $health = $this->audit();

        $this->assertTrue($health['tools']['clarity']);
        $this->assertTrue($health['tools']['gsc']);
        $this->assertEqualsCanonicalizing(['clarity', 'gsc'], array_keys($health['checkedAt']));
        Http::assertSentCount(1);
    }

    public function test_clarity_e_gsc_marcados_a_mao_nao_sao_desmarcados(): void
    {
        $this->makeProject(['clarity' => true, 'gsc' => true], ['tools' => ['clarity' => true, 'gsc' => true]]);
        $this->fakeSite(['site.com.br' => Http::response('<html>sem evidência</html>')]);

        $health = $this->audit();

        $this->assertTrue($health['tools']['clarity']);
        $this->assertTrue($health['tools']['gsc']);
        $this->assertArrayNotHasKey('checkedAt', $health);
    }

    public function test_gsc_detectado_pelo_txt_do_dominio_sem_www(): void
    {
        $this->makeProject(['gsc' => true], [], ['domain' => ['current' => 'https://www.site.com.br/']]);
        $this->fakeDns(['site.com.br' => ['v=spf1 -all', 'google-site-verification=xyz']]);
        $this->fakeSite();

        $health = $this->audit();

        $this->assertTrue($health['tools']['gsc']);
        $this->assertSame(['www.site.com.br', 'site.com.br'], $this->dns->asked);
    }

    public function test_falha_de_rede_mantem_valor_e_data_e_registra_o_motivo(): void
    {
        $this->makeProject(
            ['ga4' => true, 'robots' => true, 'sitemap' => true, 'gsc' => true],
            ['tools' => ['ga4' => true, 'robots' => true, 'sitemap' => true, 'gsc' => false], 'checkedAt' => ['ga4' => '2026-12-01T10:00:00-03:00']],
        );
        $this->fakeDns(['site.com.br' => null]);
        Http::fake(['*' => Http::failedConnection()]);

        $health = $this->audit();

        $this->assertTrue($health['tools']['ga4']);
        $this->assertTrue($health['tools']['robots']);
        $this->assertTrue($health['tools']['sitemap']);
        $this->assertFalse($health['tools']['gsc']);
        $this->assertSame(['ga4' => '2026-12-01T10:00:00-03:00'], $health['checkedAt']);
        $this->assertSame('Domínio não encontrado no DNS', $health['errors']['ga4']);
        $this->assertSame('Domínio não encontrado no DNS', $health['errors']['gsc']);
        $this->assertArrayHasKey('robots', $health['errors']);
        $this->assertArrayHasKey('sitemap', $health['errors']);
    }

    public function test_bloqueio_403_e_inconclusivo(): void
    {
        $this->makeProject(['ga4' => true, 'robots' => true], ['tools' => ['ga4' => true, 'robots' => true]]);
        $this->fakeSite([
            'site.com.br/robots.txt' => Http::response('', 403),
            'site.com.br' => Http::response('Forbidden', 403),
        ]);

        $health = $this->audit();

        $this->assertTrue($health['tools']['ga4']);
        $this->assertTrue($health['tools']['robots']);
        $this->assertSame('A página inicial respondeu HTTP 403', $health['errors']['ga4']);
        $this->assertSame('O robots.txt respondeu HTTP 403', $health['errors']['robots']);
    }

    public function test_sucesso_limpa_o_erro_anterior(): void
    {
        $this->makeProject(['ga4' => true], ['errors' => ['ga4' => 'Tempo esgotado sem resposta do site', 'robots' => 'x']]);
        $this->fakeSite();

        $health = $this->audit();

        $this->assertSame(['robots' => 'x'], $health['errors']);
    }

    public function test_lighthouse_grava_notas_e_data(): void
    {
        $this->makeProject(['lighthouse' => true], ['lighthouse' => ['perf' => 10, 'seo' => 10, 'best' => 10, 'a11y' => 10]]);
        $this->fakeSite();

        $health = $this->audit();

        $this->assertSame(['perf' => 91, 'seo' => 100, 'best' => 96, 'a11y' => 88], $health['lighthouse']);
        $this->assertSame(['lighthouse'], array_keys($health['checkedAt']));
        Http::assertSentCount(1);
    }

    public function test_falha_do_pagespeed_nao_expoe_a_chave_da_api(): void
    {
        config(['services.pagespeed.key' => 'CHAVE-SECRETA-123']);
        $this->makeProject(['lighthouse' => true], ['lighthouse' => ['perf' => 70, 'seo' => 70, 'best' => 70, 'a11y' => 70]]);
        Http::fake([self::PSI => Http::failedConnection()]);

        $this->audit();

        $raw = Project::find(self::ID)->getRawOriginal('health');
        $this->assertStringNotContainsString('CHAVE-SECRETA-123', $raw);
        $health = json_decode($raw, true);
        $this->assertSame('O PageSpeed não respondeu (limite de 45 s)', $health['errors']['lighthouse']);
        $this->assertSame(70, $health['lighthouse']['perf']);
        Log::shouldHaveReceived('warning')->withArgs(fn (string $message) => ! str_contains($message, 'CHAVE-SECRETA-123'));
    }

    public function test_formato_antigo_e_convertido_pela_auditoria(): void
    {
        Project::forceCreate([
            'id' => self::ID,
            'title' => 'Site Antigo',
            'category' => 'Vitrine',
            'status' => 'warning',
            'domain' => ['current' => 'site.com.br'],
            'health' => ['skipLighthouse' => true, 'skipSeo' => false, 'audit_error' => 'velho', 'tools' => []],
        ]);
        $this->fakeSite();

        $health = $this->audit();

        $this->assertFalse($health['monitoring']['lighthouse']);
        $this->assertTrue($health['monitoring']['clarity']);
        $this->assertArrayNotHasKey('skipLighthouse', $health);
        $this->assertArrayNotHasKey('skipSeo', $health);
        $this->assertArrayNotHasKey('audit_error', $health);
        Http::assertNotSent(fn (Request $request) => str_contains($request->url(), 'pagespeedonline'));
        $this->assertSame('warning', Project::find(self::ID)->status);
    }

    public function test_nada_monitorado_responde_422_sem_requisicoes(): void
    {
        Project::forceCreate([
            'id' => self::ID,
            'title' => 'Site Sem SEO',
            'category' => 'Vitrine',
            'status' => 'dev',
            'domain' => ['current' => 'site.com.br'],
            'health' => ['skipSeo' => true],
        ]);
        Http::fake();

        $this->postJson('/api/workspace/projects/'.self::ID.'/audit')
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Nenhum item de monitoramento está ligado neste projeto.');

        Http::assertNothingSent();
        $this->assertNull(Project::find(self::ID)->last_audited_at);
    }

    public function test_sem_dominio_responde_422(): void
    {
        $this->makeProject(['ga4' => true], [], ['domain' => ['current' => '  ']]);
        Http::fake();

        $this->postJson('/api/workspace/projects/'.self::ID.'/audit')->assertUnprocessable();

        Http::assertNothingSent();
    }

    public function test_viewer_nao_audita(): void
    {
        $this->makeProject(['ga4' => true]);
        Sanctum::actingAs(User::factory()->create(['role' => 'viewer']));

        $this->postJson('/api/workspace/projects/'.self::ID.'/audit')->assertForbidden();
    }
}
