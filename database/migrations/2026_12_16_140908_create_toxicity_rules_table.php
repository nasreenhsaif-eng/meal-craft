<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('toxicity_rules', function (Blueprint $table) {
            $table->id();
            $table->string('domain')->index();
            $table->string('canonical_name')->index();
            $table->json('aliases')->nullable();
            $table->string('code_or_identifier')->nullable()->index();
            $table->string('verdict')->default('avoid');
            $table->unsignedTinyInteger('severity_score')->default(8);
            $table->text('health_or_material_reason');
            $table->string('swap_key')->nullable()->index();
            $table->string('recommended_category_slug')->nullable();
            $table->text('alternative_tip')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('toxicity_rules');
    }
};
