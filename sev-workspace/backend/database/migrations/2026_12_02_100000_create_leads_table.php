<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Nome da pessoa ou empresa
            $table->string('company')->nullable(); // Empresa/marca, quando diferente do nome
            $table->string('niche')->nullable(); // Ex: Clínica, Personal, Advocacia
            $table->string('whatsapp')->nullable();
            $table->string('instagram')->nullable();
            $table->string('current_link', 2048)->nullable(); // Site ou link na bio analisado
            $table->string('origin')->nullable(); // Ex: Instagram, Meta Ads, Google Maps, Indicação
            $table->string('stage')->default('prospeccao'); // prospeccao, contato, proposta, cliente_ativo, perdido
            $table->text('notes')->nullable();
            $table->timestamp('last_contact_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leads');
    }
};
