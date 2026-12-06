<?php

namespace App\Services;

use App\Models\Project;
use Google\Analytics\Data\V1beta\Client\BetaAnalyticsDataClient;
use Google\Analytics\Data\V1beta\DateRange;
use Google\Analytics\Data\V1beta\Dimension;
use Google\Analytics\Data\V1beta\Metric;
use Google\Analytics\Data\V1beta\RunReportRequest;

class Ga4Service
{
    private const ENGAGEMENT_EVENTS = [
        'plan_simulator_interact',
        'chat_open',
        'chat_quick_reply',
        'chat_message_sent',
        'contact_link_click',
    ];

    public function syncProject(Project $project): Project
    {
        $propertyId = $this->resolvePropertyId($project);
        $credentials = $this->resolveCredentials();

        $client = new BetaAnalyticsDataClient(['credentials' => $credentials]);
        $property = 'properties/' . $propertyId;
        $dateRange = [new DateRange(['start_date' => '30daysAgo', 'end_date' => 'today'])];

        try {
            // 1. Métricas agregadas globais (sem dimensão, evita contagem duplicada de activeUsers)
            $overviewRes = $client->runReport(
                (new RunReportRequest())
                    ->setProperty($property)
                    ->setDateRanges($dateRange)
                    ->setMetrics([
                        new Metric(['name' => 'activeUsers']),
                        new Metric(['name' => 'sessions']),
                        new Metric(['name' => 'screenPageViews']),
                        new Metric(['name' => 'engagedSessions']),
                    ])
            );

            $activeUsers = 0;
            $sessions = 0;
            $totalViews = 0;
            $engagedSessions = 0;

            foreach ($overviewRes->getRows() as $row) {
                $vals = $row->getMetricValues();
                $activeUsers = (int) $vals[0]->getValue();
                $sessions = (int) $vals[1]->getValue();
                $totalViews = (int) $vals[2]->getValue();
                $engagedSessions = (int) $vals[3]->getValue();
            }

            // 2. Eventos (whatsapp_click + engajamento customizado)
            $eventsRes = $client->runReport(
                (new RunReportRequest())
                    ->setProperty($property)
                    ->setDateRanges($dateRange)
                    ->setDimensions([new Dimension(['name' => 'eventName'])])
                    ->setMetrics([new Metric(['name' => 'eventCount'])])
            );

            $whatsappClicks = 0;
            $customEngagement = 0;
            $topEngagementEvent = null;
            $highestEngagementCount = 0;

            foreach ($eventsRes->getRows() as $row) {
                $eventName = $row->getDimensionValues()[0]->getValue();
                $count = (int) $row->getMetricValues()[0]->getValue();

                if ($eventName === 'whatsapp_click') {
                    $whatsappClicks += $count;
                } elseif (in_array($eventName, self::ENGAGEMENT_EVENTS, true)) {
                    $customEngagement += $count;
                    if ($count > $highestEngagementCount) {
                        $highestEngagementCount = $count;
                        $topEngagementEvent = $this->humanizeEngagementEvent($eventName);
                    }
                }
            }

            // 3. Rota mais acessada (fallback para sites multi-página)
            $topPage = '/';
            $highestViews = 0;
            $pagesRes = $client->runReport(
                (new RunReportRequest())
                    ->setProperty($property)
                    ->setDateRanges($dateRange)
                    ->setDimensions([new Dimension(['name' => 'pagePath'])])
                    ->setMetrics([new Metric(['name' => 'screenPageViews'])])
            );

            foreach ($pagesRes->getRows() as $row) {
                $path = $row->getDimensionValues()[0]->getValue();
                $views = (int) $row->getMetricValues()[0]->getValue();
                if ($views > $highestViews) {
                    $highestViews = $views;
                    $topPage = $path;
                }
            }

            // 4. Dimensões personalizadas (fallback seguro se ainda não existirem na propriedade)
            $topSource = $this->fetchTopWhatsappDimension($client, $property, $dateRange, 'customEvent:source');
            $topCity = $this->fetchTopWhatsappDimension($client, $property, $dateRange, 'customEvent:city');
        } finally {
            $client->close();
        }

        $summary = is_array($project->analytics_summary) ? $project->analytics_summary : [];
        $summary['period'] = 'Últimos 30 dias';
        $summary['activeUsers'] = $activeUsers;
        $summary['sessions'] = $sessions;
        $summary['totalClicks'] = $sessions > 0 ? $sessions : $totalViews; // compatibilidade com visão agregada/portal público
        $summary['pageViews'] = $totalViews;
        $summary['whatsappClicks'] = $whatsappClicks;
        $summary['engagementCount'] = $customEngagement > 0 ? $customEngagement : $engagedSessions;
        $summary['topEngagementEvent'] = $customEngagement > 0
            ? $topEngagementEvent
            : ($engagedSessions > 0 ? 'Leitura ativa na página' : null);
        $summary['topPage'] = $topPage;
        $summary['topSource'] = $topSource;
        $summary['topCity'] = $topCity;
        $summary['lastSyncedAt'] = now()->format('d/m/Y H:i');

        $project->update(['analytics_summary' => $summary]);

        return $project->fresh();
    }

    private function fetchTopWhatsappDimension(
        BetaAnalyticsDataClient $client,
        string $property,
        array $dateRange,
        string $dimensionName
    ): ?string {
        try {
            $res = $client->runReport(
                (new RunReportRequest())
                    ->setProperty($property)
                    ->setDateRanges($dateRange)
                    ->setDimensions([
                        new Dimension(['name' => 'eventName']),
                        new Dimension(['name' => $dimensionName]),
                    ])
                    ->setMetrics([new Metric(['name' => 'eventCount'])])
            );

            $topValue = null;
            $highest = 0;

            foreach ($res->getRows() as $row) {
                $eventName = $row->getDimensionValues()[0]->getValue();
                $dimValue = trim($row->getDimensionValues()[1]->getValue());
                $count = (int) $row->getMetricValues()[0]->getValue();

                if (
                    $eventName === 'whatsapp_click'
                    && $dimValue !== ''
                    && $dimValue !== '(not set)'
                    && $count > $highest
                ) {
                    $highest = $count;
                    $topValue = $dimValue;
                }
            }

            return $topValue;
        } catch (\Throwable) {
            return null;
        }
    }

    private function resolvePropertyId(Project $project): string
    {
        $raw = trim((string) ($project->ga4_property_id ?? ''));

        if ($raw !== '') {
            if (str_starts_with(strtoupper($raw), 'G-')) {
                throw new \Exception('Informe o Property ID numérico do GA4 (ex: 459182736), não o Measurement ID (G-...).');
            }
            $digits = preg_replace('/\D/', '', $raw);
            if (strlen($digits) >= 8) {
                return $digits;
            }
            throw new \Exception('Property ID do GA4 inválido. Use apenas o número da propriedade (8 a 12 dígitos).');
        }

        // Fallback para projetos antigos que tinham o ID apenas na Ficha Técnica
        foreach ($project->dossier ?? [] as $item) {
            $cat = strtolower($item['category'] ?? '');
            $label = strtolower($item['label'] ?? '');
            if (str_contains($cat, 'analytics') || str_contains($label, 'ga4')) {
                if (preg_match('/\b[0-9]{8,12}\b/', (string) ($item['value'] ?? ''), $matches)) {
                    return $matches[0];
                }
            }
        }

        throw new \Exception('Property ID numérico do GA4 não configurado. Preencha na aba "4. Saúde & SEO" do editor.');
    }

    private function resolveCredentials(): string|array
    {
        $rawJson = config('services.ga4.credentials_json');
        if (!empty($rawJson)) {
            $decoded = json_decode($rawJson, true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new \Exception('GA4_CREDENTIALS_JSON contém JSON inválido.');
            }
            return $decoded;
        }

        $path = (string) config('services.ga4.credentials_path');
        if ($path !== '' && !str_starts_with($path, '/')) {
            $path = base_path($path);
        }

        if (!is_file($path)) {
            throw new \Exception("Arquivo de credenciais GA4 não encontrado em: {$path}");
        }

        return $path;
    }

    private function humanizeEngagementEvent(string $eventName): string
    {
        return match ($eventName) {
            'plan_simulator_interact' => 'Simulador de planos',
            'chat_open' => 'Abertura do chat',
            'chat_quick_reply' => 'Resposta rápida no chat',
            'chat_message_sent' => 'Mensagem enviada no chat',
            'contact_link_click' => 'Clique em canal de contato',
            default => $eventName,
        };
    }
}