<?php

use App\Enums\MealPlanLibraryCategory;
use App\Enums\MealPlanSchemaType;
use App\Models\CustomerProfile;
use App\Models\MealPlan;
use App\Services\KetobioticWeeklyMealPlanBuilder;
use App\Services\Nutrition\ProductionWeeklyMenuSchedule;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('ketobiotic profiles resolve the ketobiotic weekly protocol plan', function (): void {
    MealPlan::query()->create([
        'name' => 'Balanced Anti-inflammatory',
        'goal' => 'Published balanced plan',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => MealPlanLibraryCategory::NutrientDense,
        'published_starts_on' => now()->toDateString(),
        'published_ends_on' => now()->addDays(6)->toDateString(),
    ]);

    $ketobiotic = MealPlan::query()->create([
        'name' => KetobioticWeeklyMealPlanBuilder::PLAN_NAME,
        'goal' => 'Ketobiotic weekly protocol',
        'schema_type' => MealPlanSchemaType::WeeklyStructured,
        'plan_category' => MealPlanLibraryCategory::Ketobiotic,
    ]);

    $profile = CustomerProfile::factory()->create([
        'diet_protocol' => 'ketobiotic',
        'daily_calorie_target' => 1500,
    ]);

    expect(ProductionWeeklyMenuSchedule::resolveProductionMealPlan($profile)?->id)->toBe($ketobiotic->id)
        ->and(ProductionWeeklyMenuSchedule::resolveKetobioticProductionMealPlan()?->id)->toBe($ketobiotic->id);
});
