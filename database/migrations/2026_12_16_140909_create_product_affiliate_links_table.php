<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_affiliate_links', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shop_product_id')->constrained('shop_products')->cascadeOnDelete();
            $table->string('network');
            $table->string('region_code', 10)->default('GLOBAL')->index();
            $table->string('merchant_name')->nullable();
            $table->text('affiliate_url');
            $table->string('tracking_id')->nullable();
            $table->string('external_sku_or_asin')->nullable();
            $table->decimal('commission_rate_pct', 5, 2)->nullable();
            $table->unsignedSmallInteger('cookie_window_days')->nullable();
            $table->boolean('opens_external_browser')->default(true);
            $table->boolean('is_primary')->default(false);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();

            $table->index(['shop_product_id', 'region_code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_affiliate_links');
    }
};
