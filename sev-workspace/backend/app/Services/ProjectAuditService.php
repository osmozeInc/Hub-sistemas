<?php

namespace App\Services;

use App\Exceptions\AuditUnavailableException;
use App\Models\Project;
use App\Support\ProjectHealth;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Audita só os itens ligados em health.monitoring; os desligados ficam como estão.
 *
 * GA4, robots.txt e sitemap gravam o resultado nos dois sentidos. Clarity e GSC só são
 * promovidos para true quando há evidência (nunca desmarcados). Uma verificação inconclusiva
 * (rede, HTTP 403/5xx) mantém o valor e a data anteriores e registra o motivo em health.errors.
 * O status do projeto não é alterado.
 */
class ProjectAuditService
{
    private const USER_AGENT = 'SevWorkspaceAuditor/1.0';

    // O robots.txt vem do site do cliente: limita quantos sitemaps declarados são testados
    private const MAX_DECLARED_SITEMAPS = 2;

    // Resultados desta execução, aplicados ao health no fim
    private array $tools = [];

    private array $checked = [];

    private array $errors = [];

    private ?array $lighthouse = null;

    private bool $sitemapUrlChanged = false;

    private ?string $sitemapUrl = null;

    public function __construct(private DnsTxtResolver $dns) {}

    public function auditProject(Project $project): Project
    {
        $monitoring = ProjectHealth::monitoring($project->health);
        $target = $this->target($project);

        if ($target === null) {
            throw new AuditUnavailableException('Defina um domínio atual válido no projeto antes de auditar.');
        }
        if (! in_array(true, $monitoring, true)) {
            throw new AuditUnavailableException('Nenhum item de monitoramento está ligado neste projeto.');
        }

        $this->tools = [];
        $this->checked = [];
        $this->errors = [];
        $this->lighthouse = null;
        $this->sitemapUrlChanged = false;
        $this->sitemapUrl = null;

        // Uma requisição à home serve ao GA4, ao Clarity e à meta tag do GSC
        if ($monitoring['ga4'] || $monitoring['clarity'] || $monitoring['gsc']) {
            $this->checkHome($target, $monitoring);
        }
        // O robots.txt serve aos dois itens: ao próprio e à descoberta do sitemap
        if ($monitoring['robots'] || $monitoring['sitemap']) {
            $this->checkRobotsAndSitemap($target, $monitoring);
        }
        if ($monitoring['lighthouse']) {
            $this->checkLighthouse($target['url']);
        }

        return $this->persist($project);
    }

    /**
     * URL cadastrada, origem (robots.txt e /sitemap.xml ficam na raiz do host) e hosts aceitos
     * para sitemaps declarados (domínio atual e futuro, com ou sem www).
     *
     * @return array{url: string, origin: string, host: string, allowedHosts: list<string>}|null
     */
    private function target(Project $project): ?array
    {
        $url = $this->toUrl($project->domain['current'] ?? '');
        if ($url === null) {
            return null;
        }

        $parts = parse_url($url);
        $origin = strtolower($parts['scheme']).'://'.$parts['host'].(isset($parts['port']) ? ':'.$parts['port'] : '');
        $allowedHosts = [$this->bareHost($parts['host'])];

        $future = $this->toUrl($project->domain['future'] ?? '');
        if ($future !== null) {
            $allowedHosts[] = $this->bareHost((string) parse_url($future, PHP_URL_HOST));
        }

        return [
            'url' => $url,
            'origin' => $origin,
            'host' => strtolower($parts['host']),
            'allowedHosts' => array_values(array_unique($allowedHosts)),
        ];
    }

    private function toUrl(mixed $domain): ?string
    {
        $domain = trim((string) $domain);
        if ($domain === '') {
            return null;
        }

        // Garante protocolo e remove barra extra no final
        $url = preg_match('#^https?://#i', $domain) ? rtrim($domain, '/') : 'https://'.rtrim($domain, '/');
        $host = parse_url($url, PHP_URL_HOST);

        return is_string($host) && $host !== '' ? $url : null;
    }

    private function checkHome(array $target, array $monitoring): void
    {
        [$response, $error] = $this->get($target['url'], 10);
        $html = null;

        if ($response !== null && $response->successful()) {
            $html = $response->body();
        } elseif ($response !== null) {
            // 403 de proteção anti-bot, 5xx etc.: não dá para afirmar que a tag sumiu
            $error = "A página inicial respondeu HTTP {$response->status()}";
        }

        if ($monitoring['ga4']) {
            if ($html !== null) {
                $this->setResult('ga4', $this->hasGa4Tag($html));
            } else {
                $this->fail('ga4', $error);
            }
        }

        if ($monitoring['clarity']) {
            if ($html !== null) {
                $this->promoteIf('clarity', str_contains($html, 'clarity.ms/tag'));
            } else {
                $this->fail('clarity', $error);
            }
        }

        if ($monitoring['gsc']) {
            $this->checkGsc($target['host'], $html, $error);
        }
    }

    // Tag carregada só por JavaScript (SPA) não aparece no HTML: falso negativo conhecido
    private function hasGa4Tag(string $html): bool
    {
        return str_contains($html, 'googletagmanager.com/gtag/js')
            || str_contains($html, 'gtag(')
            || preg_match('/\bG-[A-Z0-9]{6,12}\b/', $html) === 1
            || preg_match('/\bGTM-[A-Z0-9]{4,10}\b/', $html) === 1;
    }

    // Evidência: meta google-site-verification na home ou TXT google-site-verification= no DNS.
    // O token prova verificação em alguma conta do GSC; os métodos por arquivo e via GA continuam manuais.
    private function checkGsc(string $host, ?string $html, ?string $homeError): void
    {
        if ($html !== null && preg_match('/<meta\b[^>]*\bname\s*=\s*["\']?google-site-verification\b/i', $html) === 1) {
            $this->promoteIf('gsc', true);

            return;
        }

        // Propriedade de domínio fica no domínio sem www
        $dnsAnswered = false;
        foreach (array_unique([$host, $this->bareHost($host)]) as $candidate) {
            $records = $this->dns->txt($candidate);
            if ($records === null) {
                continue;
            }
            $dnsAnswered = true;
            foreach ($records as $txt) {
                if (str_starts_with($txt, 'google-site-verification=')) {
                    $this->promoteIf('gsc', true);

                    return;
                }
            }
        }

        if ($html !== null || $dnsAnswered) {
            $this->promoteIf('gsc', false);
        } else {
            $this->fail('gsc', $homeError ?? 'Falha na consulta DNS');
        }
    }

    private function checkRobotsAndSitemap(array $target, array $monitoring): void
    {
        [$response, $error] = $this->get($target['origin'].'/robots.txt', 8);
        $robotsBody = null;
        $conclusive = true;

        if ($response === null) {
            $conclusive = false;
        } elseif ($response->successful()) {
            // SPA que devolve o index.html para qualquer rota não tem robots.txt de verdade
            $isText = str_contains(strtolower((string) $response->header('Content-Type')), 'text/plain');
            if ($isText) {
                $robotsBody = $response->body();
            }
            if ($monitoring['robots']) {
                $this->setResult('robots', $isText);
            }
        } elseif ($this->isMissing($response)) {
            if ($monitoring['robots']) {
                $this->setResult('robots', false);
            }
        } else {
            $conclusive = false;
            $error = "O robots.txt respondeu HTTP {$response->status()}";
        }

        if (! $conclusive && $monitoring['robots']) {
            $this->fail('robots', $error);
        }

        if ($monitoring['sitemap']) {
            $this->checkSitemap($target, $robotsBody, $conclusive ? null : $error);
        }
    }

    // Testa os sitemaps declarados no robots.txt e, por último, /sitemap.xml
    private function checkSitemap(array $target, ?string $robotsBody, ?string $robotsError): void
    {
        $candidates = $this->declaredSitemaps($robotsBody ?? '', $target['allowedHosts']);
        $candidates[] = $target['origin'].'/sitemap.xml';

        // Com o robots.txt inconclusivo, um sitemap declarado nele pode ter ficado de fora
        $inconclusive = $robotsError;

        foreach (array_unique($candidates) as $url) {
            [$response, $error] = $this->get($url, 8);

            if ($response !== null && $response->successful() && $this->looksLikeSitemap($response->body())) {
                $this->setResult('sitemap', true);
                $this->sitemapUrlChanged = true;
                $this->sitemapUrl = $url;

                return;
            }

            if ($response === null) {
                $inconclusive = $error;
            } elseif (! $response->successful() && ! $this->isMissing($response)) {
                $inconclusive = "{$url} respondeu HTTP {$response->status()}";
            }
        }

        if ($inconclusive !== null) {
            $this->fail('sitemap', $inconclusive);

            return;
        }

        $this->setResult('sitemap', false);
        $this->sitemapUrlChanged = true;
        $this->sitemapUrl = null;
    }

    /** @return list<string> */
    private function declaredSitemaps(string $robots, array $allowedHosts): array
    {
        $robots = preg_replace('/^\xEF\xBB\xBF/', '', substr($robots, 0, 512 * 1024));
        preg_match_all('/^\s*sitemap\s*:\s*(\S+)/im', $robots, $matches);

        $urls = [];
        foreach ($matches[1] as $url) {
            $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
            $host = (string) parse_url($url, PHP_URL_HOST);

            // Só http(s) e no próprio domínio do projeto: o robots.txt não pode mandar a auditoria para outros hosts
            if (in_array($scheme, ['http', 'https'], true) && in_array($this->bareHost($host), $allowedHosts, true)) {
                $urls[] = $url;
            }
            if (count($urls) >= self::MAX_DECLARED_SITEMAPS) {
                break;
            }
        }

        return $urls;
    }

    private function looksLikeSitemap(string $body): bool
    {
        return str_contains($body, '<urlset') || str_contains($body, '<sitemapindex');
    }

    private function checkLighthouse(string $url): void
    {
        $apiKey = (string) config('services.pagespeed.key');
        $query = http_build_query(array_filter(['url' => $url, 'strategy' => 'desktop', 'key' => $apiKey]))
            .'&category=PERFORMANCE&category=SEO&category=BEST_PRACTICES&category=ACCESSIBILITY';

        try {
            $response = Http::timeout(45)->get('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?'.$query);
        } catch (\Throwable $e) {
            // A mensagem do Guzzle traz a URL com a chave da API: não vai para o health
            Log::warning('PageSpeed falhou para '.$url.': '.$this->redact($e->getMessage(), $apiKey));
            $this->fail('lighthouse', $e instanceof ConnectionException
                ? 'O PageSpeed não respondeu (limite de 45 s)'
                : 'Erro inesperado ao consultar o PageSpeed');

            return;
        }

        if (! $response->successful()) {
            $detail = (string) ($response->json('error.message') ?? '');
            $this->fail('lighthouse', "O PageSpeed respondeu HTTP {$response->status()}"
                .($detail !== '' ? ': '.Str::limit($this->redact($detail, $apiKey), 200) : ''));

            return;
        }

        $categories = $response->json('lighthouseResult.categories');
        $scores = [];
        foreach (['perf' => 'performance', 'seo' => 'seo', 'best' => 'best-practices', 'a11y' => 'accessibility'] as $key => $category) {
            $score = $categories[$category]['score'] ?? null;
            if (! is_numeric($score)) {
                $this->fail('lighthouse', 'O PageSpeed não retornou as quatro notas');

                return;
            }
            $scores[$key] = (int) round($score * 100);
        }

        $this->lighthouse = $scores;
        $this->checked[] = 'lighthouse';
        $this->errors['lighthouse'] = null;
    }

    // Item automático verificado: grava o resultado, a data e limpa o erro anterior
    private function setResult(string $item, bool $value): void
    {
        $this->tools[$item] = $value;
        $this->checked[] = $item;
        $this->errors[$item] = null;
    }

    // Clarity e GSC: com evidência, marca e grava a data de detecção; sem evidência, não mexe no valor
    private function promoteIf(string $item, bool $found): void
    {
        $this->errors[$item] = null;
        if ($found) {
            $this->tools[$item] = true;
            $this->checked[] = $item;
        }
    }

    // Verificação inconclusiva: mantém valor e data anteriores e registra o motivo
    private function fail(string $item, ?string $reason): void
    {
        $this->errors[$item] = $reason ?? 'Falha desconhecida';
    }

    /** @return array{0: ?Response, 1: ?string} a resposta ou, se não houve resposta, o motivo */
    private function get(string $url, int $timeout): array
    {
        try {
            return [Http::timeout($timeout)->withHeaders(['User-Agent' => self::USER_AGENT])->get($url), null];
        } catch (ConnectionException $e) {
            Log::warning("Auditoria sem resposta de {$url}: ".$e->getMessage());

            return [null, $this->describeConnectionFailure($e->getMessage())];
        } catch (\Throwable $e) {
            Log::warning("Auditoria com erro ao acessar {$url}: ".$e->getMessage());

            return [null, 'Erro inesperado ao acessar o site'];
        }
    }

    // Mensagem curta para a tela, sem detalhes internos do cURL
    private function describeConnectionFailure(string $message): string
    {
        return match (true) {
            str_contains($message, 'cURL error 28:') => 'Tempo esgotado sem resposta do site',
            str_contains($message, 'cURL error 6:') => 'Domínio não encontrado no DNS',
            // Códigos de erro de TLS/certificado do cURL
            preg_match('/cURL error (35|51|53|54|58|59|60|64|66|77|80|82|83|90|91):/', $message) === 1 => 'Falha no certificado HTTPS do site',
            default => 'Sem resposta do site (conexão recusada ou interrompida)',
        };
    }

    private function isMissing(Response $response): bool
    {
        return in_array($response->status(), [404, 410], true);
    }

    private function bareHost(string $host): string
    {
        $host = strtolower(rtrim($host, '.'));

        return str_starts_with($host, 'www.') ? substr($host, 4) : $host;
    }

    private function redact(string $text, string $secret): string
    {
        return $secret === '' ? $text : str_replace($secret, '***', $text);
    }

    private function persist(Project $project): Project
    {
        // A auditoria pode levar ~1 min: relê o projeto para não desfazer o que foi salvo nesse meio-tempo
        $project->refresh();
        $health = ProjectHealth::normalize($project->health);
        $now = now()->toIso8601String();

        $tools = is_array($health['tools'] ?? null) ? $health['tools'] : [];
        $health['tools'] = array_replace($tools, $this->tools);

        $checkedAt = is_array($health['checkedAt'] ?? null) ? $health['checkedAt'] : [];
        foreach ($this->checked as $item) {
            $checkedAt[$item] = $now;
        }
        $health['checkedAt'] = $checkedAt;

        $errors = is_array($health['errors'] ?? null) ? $health['errors'] : [];
        foreach ($this->errors as $item => $message) {
            if ($message === null) {
                unset($errors[$item]);
            } else {
                $errors[$item] = $message;
            }
        }
        $health['errors'] = $errors;

        if ($this->lighthouse !== null) {
            $health['lighthouse'] = $this->lighthouse;
        }
        if ($this->sitemapUrlChanged) {
            $health['sitemapUrl'] = $this->sitemapUrl;
        }

        $project->update([
            'health' => ProjectHealth::withoutEmptyServerKeys($health),
            'last_audited_at' => now(),
        ]);

        return $project->fresh();
    }
}
