<?php

namespace App\Exceptions;

use RuntimeException;

// Auditoria impossível pelos dados do projeto (sem domínio válido ou sem item ligado): o controller responde 422
class AuditUnavailableException extends RuntimeException {}
