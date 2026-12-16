<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('shop_guides', function (Blueprint $table) {
            $table->unsignedTinyInteger('reading_time_minutes')
                ->default(4)
                ->after('hero_image_url');
        });
    }

    public function down(): void
    {
        Schema::table('shop_guides', function (Blueprint $table) {
            $table->dropColumn('reading_time_minutes');
        });
    }
};
