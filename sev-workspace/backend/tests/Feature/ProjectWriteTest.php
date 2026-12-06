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
            'health' => ['skipLighthouse' => true, 'tools' => ['ga4' => true]],
        ])->assertOk();

        $saved = Project::find(self::ID);
        $this->assertTrue($saved->health['skipLighthouse']);
        $this->assertSame('Site Teste', $saved->title);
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
