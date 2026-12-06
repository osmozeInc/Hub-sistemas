<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProjectWriteTest extends TestCase
{
    use RefreshDatabase;

    private const ID = 'site-teste-ab12';

    protected function setUp(): void
    {
        parent::setUp();

        Sanctum::actingAs(User::factory()->create(['role' => 'admin']));
    }

    private function makeProject(array $attributes = []): Project
    {
        return Project::forceCreate(array_merge([
            'id' => self::ID,
            'title' => 'Site Teste',
            'category' => 'Vitrine',
            'status' => 'active',
        ], $attributes));
    }

    public function test_patch_nao_troca_o_id_do_projeto(): void
    {
        $this->makeProject();

        $this->patchJson('/api/workspace/projects/'.self::ID, ['id' => 'outro-id', 'title' => 'Novo Título'])
            ->assertOk()
            ->assertJsonPath('id', self::ID)
            ->assertJsonPath('title', 'Novo Título');

        $this->assertDatabaseHas('projects', ['id' => self::ID, 'title' => 'Novo Título']);
        $this->assertDatabaseMissing('projects', ['id' => 'outro-id']);
    }

    public function test_create_ignora_id_enviado_e_gera_pelo_titulo(): void
    {
        $this->makeProject();

        $id = $this->postJson('/api/workspace/projects', ['id' => self::ID, 'title' => 'Clínica Sorriso'])
            ->assertCreated()
            ->json('id');

        $this->assertMatchesRegularExpression('/^clinica-sorriso-[a-z0-9]{4}$/', $id);
        $this->assertDatabaseCount('projects', 2);
    }

    public function test_salvar_do_editor_persiste_campos_e_aliases_camelcase(): void
    {
        $this->makeProject();
        $project = $this->getJson('/api/workspace/bootstrap')->json('projects.0');

        // Mesmo formato do handleSaveProject: projeto inteiro + aliases camelCase
        $payload = array_merge($project, [
            'statusText' => 'Online · GA4 ok',
            'status_text' => 'Online · GA4 ok',
            'analyticsSummary' => ['period' => 'Últimos 30 dias', 'whatsappClicks' => 7],
            'analytics_summary' => ['period' => 'Últimos 30 dias', 'whatsappClicks' => 7],
            'tags' => ['Landing Page', 'VPS'],
            'domain' => ['current' => 'exemplo.com.br', 'share_token' => 'tok123'],
            'notes' => 'Anotação',
        ]);

        $this->patchJson('/api/workspace/projects/'.self::ID, $payload)->assertOk();

        $saved = Project::find(self::ID);
        $this->assertSame('Online · GA4 ok', $saved->status_text);
        $this->assertSame(7, $saved->analytics_summary['whatsappClicks']);
        $this->assertSame(['Landing Page', 'VPS'], $saved->tags);
        $this->assertSame('tok123', $saved->domain['share_token']);
        $this->assertSame('Anotação', $saved->notes);
    }

    public function test_patch_parcial_altera_so_o_campo_enviado(): void
    {
        $this->makeProject();

        $this->patchJson('/api/workspace/projects/'.self::ID, [
            'health' => ['monitoring' => ['lighthouse' => false]],
        ])->assertOk();

        $saved = Project::find(self::ID);
        $this->assertFalse($saved->health['monitoring']['lighthouse']);
        $this->assertSame('Site Teste', $saved->title);
    }

    public function test_salvar_converte_formato_antigo_e_remove_flags(): void
    {
        $this->makeProject();

        $this->patchJson('/api/workspace/projects/'.self::ID, [
            'health' => ['skipLighthouse' => true, 'skipSeo' => false, 'audit_error' => 'x', 'tools' => []],
        ])->assertOk();

        $health = Project::find(self::ID)->health;
        $this->assertSame(
            ['lighthouse' => false, 'ga4' => true, 'clarity' => true, 'robots' => true, 'sitemap' => true, 'gsc' => true],
            $health['monitoring'],
        );
        $this->assertArrayNotHasKey('skipLighthouse', $health);
        $this->assertArrayNotHasKey('skipSeo', $health);
        $this->assertArrayNotHasKey('audit_error', $health);
    }

    public function test_salvar_sem_monitoring_mantem_o_gravado(): void
    {
        $this->makeProject(['health' => ['monitoring' => ['ga4' => false, 'clarity' => true]]]);

        $this->patchJson('/api/workspace/projects/'.self::ID, ['health' => ['tools' => []]])->assertOk();

        $monitoring = Project::find(self::ID)->health['monitoring'];
        $this->assertFalse($monitoring['ga4']);
        $this->assertTrue($monitoring['clarity']);
        $this->assertTrue($monitoring['lighthouse']);
    }

    public function test_salvar_preserva_o_que_so_a_auditoria_escreve(): void
    {
        $this->makeProject(['health' => [
            'monitoring' => ['ga4' => true, 'gsc' => true],
            'tools' => ['ga4' => true, 'robots' => true, 'sitemap' => false, 'gsc' => true, 'clarity' => true],
            'checkedAt' => ['ga4' => '2026-12-05T18:00:00-03:00', 'gsc' => '2026-12-05T18:00:00-03:00'],
            'errors' => ['sitemap' => 'Tempo esgotado sem resposta do site'],
            'sitemapUrl' => 'https://exemplo.com.br/sitemap.xml',
            'lighthouse' => ['perf' => 90, 'seo' => 90, 'best' => 90, 'a11y' => 90],
        ]]);

        // Cópia antiga do cliente: resultados diferentes, sem datas nem erros, GSC desmarcado à mão
        $this->patchJson('/api/workspace/projects/'.self::ID, ['health' => [
            'monitoring' => ['ga4' => true, 'gsc' => true],
            'tools' => ['ga4' => false, 'robots' => false, 'sitemap' => true, 'gsc' => false, 'clarity' => true],
            'checkedAt' => ['ga4' => '2020-01-01T00:00:00-03:00'],
            'lighthouse' => ['perf' => 90, 'seo' => 90, 'best' => 90, 'a11y' => 90],
            'clarityUrl' => 'https://clarity.microsoft.com/projects/view/abc',
        ]])->assertOk();

        $health = Project::find(self::ID)->health;
        $this->assertSame(['ga4' => true, 'robots' => true, 'sitemap' => false, 'gsc' => false, 'clarity' => true], $health['tools']);
        // GSC desmarcado perde a data de detecção; a do GA4 continua a gravada
        $this->assertSame(['ga4' => '2026-12-05T18:00:00-03:00'], $health['checkedAt']);
        $this->assertSame('Tempo esgotado sem resposta do site', $health['errors']['sitemap']);
        $this->assertSame('https://exemplo.com.br/sitemap.xml', $health['sitemapUrl']);
        $this->assertSame('https://clarity.microsoft.com/projects/view/abc', $health['clarityUrl']);
    }

    public function test_nota_do_lighthouse_editada_a_mao_perde_a_data_da_auditoria(): void
    {
        $this->makeProject(['health' => [
            'lighthouse' => ['perf' => 90, 'seo' => 90, 'best' => 90, 'a11y' => 90],
            'checkedAt' => ['lighthouse' => '2026-12-05T18:00:00-03:00', 'ga4' => '2026-12-05T18:00:00-03:00'],
        ]]);

        $this->patchJson('/api/workspace/projects/'.self::ID, ['health' => [
            'lighthouse' => ['perf' => 75, 'seo' => 90, 'best' => 90, 'a11y' => 90],
        ]])->assertOk();

        $health = Project::find(self::ID)->health;
        $this->assertSame(75, $health['lighthouse']['perf']);
        $this->assertSame(['ga4' => '2026-12-05T18:00:00-03:00'], $health['checkedAt']);
    }

    public function test_monitoring_invalido_retorna_422(): void
    {
        $this->makeProject();

        $this->patchJson('/api/workspace/projects/'.self::ID, ['health' => ['monitoring' => ['ga4' => 'talvez']]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('health.monitoring.ga4');
    }

    public function test_criar_projeto_usa_monitoramento_padrao_e_nada_verificado(): void
    {
        $id = $this->postJson('/api/workspace/projects', [
            'title' => 'Novo Site',
            // Cliente não decide resultado automático
            'health' => ['tools' => ['ga4' => true, 'gsc' => true], 'checkedAt' => ['ga4' => 'x']],
        ])->assertCreated()->json('id');

        $health = Project::find($id)->health;
        $this->assertSame(
            ['lighthouse' => true, 'ga4' => true, 'clarity' => false, 'robots' => true, 'sitemap' => true, 'gsc' => true],
            $health['monitoring'],
        );
        $this->assertFalse($health['tools']['ga4']);
        $this->assertTrue($health['tools']['gsc']);
        $this->assertArrayNotHasKey('checkedAt', $health);
    }

    public function test_portal_publico_so_expoe_itens_monitorados(): void
    {
        $this->makeProject([
            'domain' => ['current' => 'exemplo.com.br', 'share_token' => 'tok-publico'],
            'health' => [
                'monitoring' => ['lighthouse' => false, 'ga4' => true, 'clarity' => false, 'gsc' => true],
                'lighthouse' => ['perf' => 50, 'seo' => 50, 'best' => 50, 'a11y' => 50],
                'tools' => ['ga4' => true, 'gsc' => false, 'clarity' => true],
                'checkedAt' => ['ga4' => '2026-12-05T18:00:00-03:00'],
                'errors' => ['gsc' => 'Falha na consulta DNS'],
                'sitemapUrl' => 'https://exemplo.com.br/sitemap.xml',
            ],
        ]);

        $health = $this->getJson('/api/workspace/public/tok-publico')->assertOk()->json('health');

        $this->assertNull($health['lighthouse']);
        $this->assertSame(['ga4' => true, 'gsc' => false], $health['tools']);
        $this->assertArrayNotHasKey('checkedAt', $health);
        $this->assertArrayNotHasKey('errors', $health);
        $this->assertArrayNotHasKey('sitemapUrl', $health);
    }

    public function test_salvar_nao_desloca_last_audited_at(): void
    {
        $this->makeProject(['last_audited_at' => '2026-12-05 18:00:00']);

        // O SPA devolve o projeto inteiro no "Salvar", com a data serializada em UTC
        $payload = $this->getJson('/api/workspace/bootstrap')->json('projects.0');
        $this->patchJson('/api/workspace/projects/'.self::ID, $payload)->assertOk();

        $this->assertSame(
            '2026-12-05 18:00:00',
            Project::find(self::ID)->last_audited_at->format('Y-m-d H:i:s'),
        );
    }

    public function test_patch_com_campo_obrigatorio_nulo_retorna_422(): void
    {
        $this->makeProject();

        $this->patchJson('/api/workspace/projects/'.self::ID, ['domain' => null])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('domain');
    }

    public function test_viewer_nao_edita_projeto(): void
    {
        $this->makeProject();
        Sanctum::actingAs(User::factory()->create(['role' => 'viewer']));

        $this->patchJson('/api/workspace/projects/'.self::ID, ['title' => 'X'])->assertForbidden();
    }
}
