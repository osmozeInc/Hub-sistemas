<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class Lead extends Model
{
    public const STAGES = ['prospeccao', 'contato', 'proposta', 'cliente_ativo', 'perdido'];

    // Estágios que representam uma conversa ativa com o lead
    private const CONTACT_STAGES = ['contato', 'proposta'];

    protected $fillable = [
        'name', 'company', 'niche', 'whatsapp', 'instagram', 'current_link',
        'origin', 'stage', 'notes', 'last_contact_at',
    ];

    protected $attributes = [
        'stage' => 'prospeccao',
    ];

    protected $casts = [
        'last_contact_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        // Entrou em "contato" ou "proposta" sem data informada: registra o contato agora
        static::saving(function (Lead $lead) {
            if (
                $lead->isDirty('stage')
                && in_array($lead->stage, self::CONTACT_STAGES, true)
                && ! $lead->isDirty('last_contact_at')
            ) {
                $lead->last_contact_at = now();
            }
        });
    }

    // O front envia ISO em UTC; converte para o fuso da aplicação antes de gravar (evita deslocar o horário)
    protected function lastContactAt(): Attribute
    {
        return Attribute::make(
            set: fn ($value) => $value
                ? Carbon::parse($value)->setTimezone(config('app.timezone'))->format($this->getDateFormat())
                : null,
        );
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class, 'lead_id', 'id');
    }
}
