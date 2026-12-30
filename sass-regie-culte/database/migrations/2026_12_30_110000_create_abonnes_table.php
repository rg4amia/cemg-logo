<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('abonnes', function (Blueprint $table) {
            $table->id();
            $table->string('code', 12)->unique();
            $table->string('eglise');
            $table->string('email')->unique();
            $table->string('telephone');
            $table->date('fin');
            $table->boolean('actif')->default(true);
            $table->string('version_installee', 20)->nullable();
            $table->timestamp('vu_le')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('abonnes');
    }
};
