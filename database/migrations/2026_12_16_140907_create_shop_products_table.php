<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shop_products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shop_guide_id')->nullable()->constrained('shop_guides')->nullOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('brand_name')->index();
            $table->string('category_slug')->index();
            $table->string('swap_key')->nullable()->index();
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();
            $table->json('free_from_tags')->nullable();
            $table->json('made_with_tags')->nullable();
            $table->json('ingredients_or_materials')->nullable();
            $table->boolean('is_clean_pick')->default(true);
            $table->boolean('is_active')->default(true)->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shop_products');
    }
};
