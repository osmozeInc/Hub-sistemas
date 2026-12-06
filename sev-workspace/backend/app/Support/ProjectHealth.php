<?php

namespace App\Support;

/**
 * Regras do blob health dos projetos.
 *
 * health.monitoring liga ou desliga cada item. O formato antigo (skipSeo, skipLighthouse,
 * skipIndexing) ainda é lido e some quando o projeto é salvo ou auditado.
 * Precedência: monitoring > skipLighthouse/skipIndexing > skipSeo.
 */
final class ProjectHealth
{
    public const ITEMS = ['lighthouse', 'ga4', 'clarity', 'robots', 'sitemap', 'gsc'];

    // Resultado só da auditoria, nos dois sentidos (o painel mostra sem permitir edição)
    public const AUTOMATIC_TOOLS = ['ga4', 'robots', 'sitemap'];

    // Marcados à mão; a auditoria só promove para true quando acha evidência, nunca desmarca
    public const PROMOTE_ONLY_TOOLS = ['clarity', 'gsc'];

    // Padrão de projeto novo: tudo ligado menos o Clarity
    public const DEFAULT_MONITORING = [
        'lighthouse' => true,
        'ga4' => true,
        'clarity' => false,
        'robots' => true,
        'sitemap' => true,
        'gsc' => true,
    ];

    private const LEGACY_KEYS = ['skipSeo', 'skipLighthouse', 'skipIndexing', 'audit_error'];

    // Escritas só pela auditoria: no salvar valem as gravadas, não a cópia (talvez antiga) do cliente
    private const SERVER_KEYS = ['checkedAt', 'errors', 'sitemapUrl'];

    private const SCORE_KEYS = ['perf', 'seo', 'best', 'a11y'];

    // Validadas à parte: com regras aninhadas em health.*, o validated() descartaria o resto do health
    public static function rules(): array
    {
        return [
            'health.monitoring' => 'sometimes|array',
            'health.monitoring.*' => 'boolean',
        ];
    }

    /**
     * Itens monitorados (6 booleanos). Sem monitoring nem flags antigas, usa $fallback
     * (ou "tudo ligado", que era o significado de nenhuma flag no formato antigo).
     */
    public static function monitoring(?array $health, ?array $fallback = null): array
    {
        $health = $health ?? [];
        $hasLegacy = array_key_exists('skipSeo', $health)
            || array_key_exists('skipLighthouse', $health)
            || array_key_exists('skipIndexing', $health);

        if ($hasLegacy || $fallback === null) {
            $skipSeo = (bool) ($health['skipSeo'] ?? false);
            $lighthouse = ! (bool) ($health['skipLighthouse'] ?? $skipSeo);
            $indexing = ! (bool) ($health['skipIndexing'] ?? $skipSeo);
            $result = ['lighthouse' => $lighthouse];
            foreach (array_diff(self::ITEMS, ['lighthouse']) as $item) {
                $result[$item] = $indexing;
            }
        } else {
            $result = $fallback;
        }

        $monitoring = is_array($health['monitoring'] ?? null) ? $health['monitoring'] : [];
        foreach (self::ITEMS as $item) {
            if (array_key_exists($item, $monitoring)) {
                $result[$item] = (bool) $monitoring[$item];
            } else {
                $result[$item] = (bool) ($result[$item] ?? true);
            }
        }

        return $result;
    }

    // health gravado com monitoring resolvido e sem as chaves antigas (usado pela auditoria)
    public static function normalize(?array $health): array
    {
        $health = $health ?? [];
        $health['monitoring'] = self::monitoring($health);

        return self::withoutLegacyKeys($health);
    }

    /**
     * health enviado pelo cliente, pronto para gravar. $stored null indica projeto novo.
     * O resto do blob continua substituído inteiro, como nas demais colunas JSON.
     */
    public static function forWrite(?array $incoming, ?array $stored): array
    {
        $isNew = $stored === null;
        $stored = $stored ?? [];
        $health = $incoming ?? ['lighthouse' => array_fill_keys(self::SCORE_KEYS, 0)];

        $health['monitoring'] = self::monitoring(
            $health,
            $isNew ? self::DEFAULT_MONITORING : self::monitoring($stored),
        );
        $health = self::withoutLegacyKeys($health);

        foreach (self::SERVER_KEYS as $key) {
            unset($health[$key]);
            if (isset($stored[$key])) {
                $health[$key] = $stored[$key];
            }
        }
        $checkedAt = is_array($health['checkedAt'] ?? null) ? $health['checkedAt'] : [];

        $tools = is_array($health['tools'] ?? null) ? $health['tools'] : [];
        foreach (self::AUTOMATIC_TOOLS as $item) {
            $tools[$item] = (bool) ($stored['tools'][$item] ?? false);
        }
        foreach (self::PROMOTE_ONLY_TOOLS as $item) {
            $tools[$item] = (bool) ($tools[$item] ?? false);
            // Desmarcado à mão: sem data de detecção para um item pendente
            if (! $tools[$item]) {
                unset($checkedAt[$item]);
            }
        }
        $health['tools'] = $tools;

        // Nota editada à mão: a data da última auditoria deixa de valer para o Lighthouse
        if (self::scores($health['lighthouse'] ?? null) !== self::scores($stored['lighthouse'] ?? null)) {
            unset($checkedAt['lighthouse']);
        }
        $health['checkedAt'] = $checkedAt;

        return self::withoutEmptyServerKeys($health);
    }

    // Versão do link público: só os itens monitorados que o portal mostra, sem datas, erros e URLs
    public static function forPublic(?array $health): array
    {
        $health = $health ?? [];
        $monitoring = self::monitoring($health);

        $tools = [];
        foreach (['ga4', 'gsc', 'clarity'] as $item) {
            if ($monitoring[$item]) {
                $tools[$item] = (bool) ($health['tools'][$item] ?? false);
            }
        }

        return [
            'monitoring' => $monitoring,
            'lighthouse' => $monitoring['lighthouse']
                ? array_combine(self::SCORE_KEYS, self::scores($health['lighthouse'] ?? null))
                : null,
            'tools' => (object) $tools,
        ];
    }

    public static function withoutEmptyServerKeys(array $health): array
    {
        foreach (self::SERVER_KEYS as $key) {
            if (array_key_exists($key, $health) && ($health[$key] === null || $health[$key] === [] || $health[$key] === '')) {
                unset($health[$key]);
            }
        }

        return $health;
    }

    private static function withoutLegacyKeys(array $health): array
    {
        return array_diff_key($health, array_flip(self::LEGACY_KEYS));
    }

    private static function scores(mixed $lighthouse): array
    {
        $lighthouse = is_array($lighthouse) ? $lighthouse : [];

        return array_map(fn (string $key) => (int) ($lighthouse[$key] ?? 0), self::SCORE_KEYS);
    }
}
