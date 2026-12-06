<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

// Consulta DNS isolada em uma classe para os testes poderem substituí-la (sem rede)
class DnsTxtResolver
{
    /**
     * Registros TXT do host. Lista vazia quando não há registros ou o domínio não existe;
     * null quando a consulta falhou (o resultado é inconclusivo).
     *
     * @return list<string>|null
     */
    public function txt(string $host): ?array
    {
        try {
            $records = dns_get_record($host, DNS_TXT);
        } catch (\Throwable $e) {
            Log::warning("Falha na consulta DNS TXT de {$host}: ".$e->getMessage());

            return null;
        }

        if ($records === false) {
            return null;
        }

        return array_values(array_filter(array_map(
            fn (array $record) => isset($record['txt']) ? (string) $record['txt'] : null,
            $records,
        ), fn (?string $txt) => $txt !== null));
    }
}
