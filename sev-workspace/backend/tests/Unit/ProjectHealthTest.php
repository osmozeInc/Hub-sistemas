<?php

namespace Tests\Unit;

use App\Support\ProjectHealth;
use PHPUnit\Framework\TestCase;

class ProjectHealthTest extends TestCase
{
    private const ALL_ON = ['lighthouse' => true, 'ga4' => true, 'clarity' => true, 'robots' => true, 'sitemap' => true, 'gsc' => true];

    public function test_sem_flags_tudo_ligado(): void
    {
        $this->assertSame(self::ALL_ON, ProjectHealth::monitoring(null));
        $this->assertSame(self::ALL_ON, ProjectHealth::monitoring(['tools' => []]));
    }

    public function test_skip_seo_desliga_tudo(): void
    {
        $this->assertSame(array_map(fn () => false, self::ALL_ON), ProjectHealth::monitoring(['skipSeo' => true]));
    }

    public function test_skip_especifico_vence_skip_seo(): void
    {
        $monitoring = ProjectHealth::monitoring(['skipSeo' => true, 'skipLighthouse' => false]);

        $this->assertTrue($monitoring['lighthouse']);
        $this->assertFalse($monitoring['ga4']);
        $this->assertFalse($monitoring['clarity']);
    }

    public function test_skip_indexing_desliga_tags_e_indexacao(): void
    {
        $monitoring = ProjectHealth::monitoring(['skipIndexing' => true]);

        $this->assertTrue($monitoring['lighthouse']);
        foreach (['ga4', 'clarity', 'robots', 'sitemap', 'gsc'] as $item) {
            $this->assertFalse($monitoring[$item], $item);
        }
    }

    public function test_monitoring_vence_flags_antigas(): void
    {
        $monitoring = ProjectHealth::monitoring([
            'skipSeo' => true,
            'monitoring' => ['ga4' => true, 'lighthouse' => true],
        ]);

        $this->assertTrue($monitoring['ga4']);
        $this->assertTrue($monitoring['lighthouse']);
        $this->assertFalse($monitoring['sitemap']);
    }

    public function test_sem_informacao_usa_fallback(): void
    {
        $fallback = ProjectHealth::DEFAULT_MONITORING;

        $this->assertSame($fallback, ProjectHealth::monitoring(['tools' => []], $fallback));
        // Flag antiga presente: o fallback não se aplica
        $this->assertTrue(ProjectHealth::monitoring(['skipLighthouse' => false], $fallback)['clarity']);
    }
}
