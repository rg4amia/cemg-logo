<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commandes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('reference', 20)->unique();
            $table->string('offre', 20);
            $table->unsignedInteger('montant');
            $table->string('moyen', 20);
            $table->string('statut', 20)->index();
            $table->string('nom');
            $table->string('eglise');
            $table->string('email')->index();
            $table->string('telephone');
            $table->string('preuve')->nullable();
            $table->string('preuve_empreinte', 64)->nullable()->index();
            $table->foreignId('abonne_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('validee_par')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('payee_le')->nullable();
            $table->timestamp('livree_le')->nullable();
            $table->timestamp('mail_envoye_le')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commandes');
    }
};
