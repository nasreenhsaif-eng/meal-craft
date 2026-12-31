<?php

namespace Database\Seeders;

use App\Services\KetobioticWeeklyMealPlanBuilder;
use Illuminate\Database\Seeder;

class KetobioticMealPlanSeeder extends Seeder
{
    /**
     * Populate the Ketobiotic weekly plan from live tiers meal IDs.
     */
    public function run(): void
    {
        app(KetobioticWeeklyMealPlanBuilder::class)->build();
    }
}
