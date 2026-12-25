<?php

use App\Enums\MealPlanSchemaType;
use App\Enums\MealPlanSlotType;
use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Models\Meal;
use App\Models\MealPlan;
use App\Models\User;

test('guests cannot store a meal plan from the library page', function (): void {
    $this->post(route('admin.meal-plan-library.store'))->assertRedirect();
});

test('authenticated users can store a weekly structured meal plan from scheduler slots', function (): void {
    $user = User::factory()->create();

    $mealsBySlot = [];
    foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
        $category = $slotType->recipeCategory();
        $key = $slotType->value.'_'.$slotIndex;
        if (! isset($mealsBySlot[$key])) {
            $mealsBySlot[$key] = Meal::factory()->tiers()->create([
                'name' => ucfirst($slotType->value).' fixture '.$slotIndex,
                'category' => $category,
                'meal_type' => MealType::fromRecipeCategory($category),
            ]);
        }
    }

    $slots = [];
    foreach (range(1, 7) as $dayNumber) {
        foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
            $key = $slotType->value.'_'.$slotIndex;
            $slots[] = [
                'day_number' => $dayNumber,
                'slot_type' => $slotType->value,
                'slot_index' => $slotIndex,
                'meal_id' => $mealsBySlot[$key]->id,
            ];
        }
    }

    $this->actingAs($user)
        ->post(route('admin.meal-plan-library.store'), [
            'name' => 'Scheduler Saved Plan',
            'goal' => 'Support balanced weekly nutrition.',
            'plan_category' => 'balanced',
            'target_daily_calories' => 2000,
            'target_daily_protein_g' => 120,
            'slots' => $slots,
        ])
        ->assertRedirect(route('admin.meal-plan-library'))
        ->assertSessionHas('success');

    $plan = MealPlan::query()->where('name', 'Scheduler Saved Plan')->first();

    expect($plan)->not->toBeNull()
        ->and($plan->schema_type)->toBe(MealPlanSchemaType::WeeklyStructured)
        ->and($plan->dayMeals()->count())->toBe(count($slots) * 2);
});

test('store meal plan validates missing scheduler slots', function (): void {
    $user = User::factory()->create();

    $breakfast = Meal::factory()->tiers()->create([
        'category' => RecipeCategory::Breakfast,
        'meal_type' => MealType::Breakfast,
    ]);

    $this->actingAs($user)
        ->from(route('admin.meal-plan-library'))
        ->post(route('admin.meal-plan-library.store'), [
            'name' => 'Incomplete Plan',
            'goal' => 'Missing slots.',
            'plan_category' => 'balanced',
            'target_daily_calories' => 1800,
            'slots' => [[
                'day_number' => 1,
                'slot_type' => MealPlanSlotType::Breakfast->value,
                'slot_index' => 1,
                'meal_id' => $breakfast->id,
            ]],
        ])
        ->assertSessionHasErrors('slots');
});

test('store meal plan rejects classic meal library ids', function (): void {
    $user = User::factory()->create();

    $mealsBySlot = [];
    foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
        $category = $slotType->recipeCategory();
        $key = $slotType->value.'_'.$slotIndex;
        if (! isset($mealsBySlot[$key])) {
            $mealsBySlot[$key] = Meal::factory()->tiers()->create([
                'name' => ucfirst($slotType->value).' tiers fixture '.$slotIndex,
                'category' => $category,
                'meal_type' => MealType::fromRecipeCategory($category),
            ]);
        }
    }

    $classicBreakfast = Meal::factory()->create([
        'name' => 'Classic Breakfast Leak',
        'category' => RecipeCategory::Breakfast,
        'meal_type' => MealType::Breakfast,
    ]);

    $slots = [];
    foreach (range(1, 7) as $dayNumber) {
        foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
            $key = $slotType->value.'_'.$slotIndex;
            $slots[] = [
                'day_number' => $dayNumber,
                'slot_type' => $slotType->value,
                'slot_index' => $slotIndex,
                'meal_id' => $slotType === MealPlanSlotType::Breakfast
                    ? $classicBreakfast->id
                    : $mealsBySlot[$key]->id,
            ];
        }
    }

    $this->actingAs($user)
        ->from(route('admin.meal-plan-library'))
        ->post(route('admin.meal-plan-library.store'), [
            'name' => 'Classic Leak Plan',
            'goal' => 'Should reject classic meals.',
            'plan_category' => 'balanced',
            'target_daily_calories' => 2000,
            'slots' => $slots,
        ])
        ->assertSessionHasErrors('slots.0.meal_id');

    expect(MealPlan::query()->where('name', 'Classic Leak Plan')->exists())->toBeFalse();
});

test('store meal plan accepts the ketobiotic library category', function (): void {
    $user = User::factory()->create();

    $mealsBySlot = [];
    foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
        $category = $slotType->recipeCategory();
        $key = $slotType->value.'_'.$slotIndex;
        if (! isset($mealsBySlot[$key])) {
            $mealsBySlot[$key] = Meal::factory()->tiers()->create([
                'name' => ucfirst($slotType->value).' keto fixture '.$slotIndex,
                'category' => $category,
                'meal_type' => MealType::fromRecipeCategory($category),
            ]);
        }
    }

    $slots = [];
    foreach (range(1, 7) as $dayNumber) {
        foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
            $key = $slotType->value.'_'.$slotIndex;
            $slots[] = [
                'day_number' => $dayNumber,
                'slot_type' => $slotType->value,
                'slot_index' => $slotIndex,
                'meal_id' => $mealsBySlot[$key]->id,
            ];
        }
    }

    $this->actingAs($user)
        ->post(route('admin.meal-plan-library.store'), [
            'name' => 'Ketobiotic Scheduler Plan',
            'goal' => 'Support ketobiotic weekly nutrition.',
            'plan_category' => 'ketobiotic',
            'target_daily_calories' => 1800,
            'slots' => $slots,
        ])
        ->assertRedirect(route('admin.meal-plan-library'))
        ->assertSessionHas('success');

    $plan = MealPlan::query()->where('name', 'Ketobiotic Scheduler Plan')->first();

    expect($plan)->not->toBeNull()
        ->and($plan->plan_category?->value)->toBe('ketobiotic')
        ->and($plan->dietProtocol()->value)->toBe('ketobiotic');
});

test('store meal plan accepts chia pudding in breakfast slot two', function (): void {
    $user = User::factory()->create();

    $mealsBySlot = [];
    foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
        $category = $slotType->recipeCategory();
        $key = $slotType->value.'_'.$slotIndex;
        if (! isset($mealsBySlot[$key])) {
            $mealsBySlot[$key] = Meal::factory()->tiers()->create([
                'name' => ucfirst($slotType->value).' chia fixture '.$slotIndex,
                'category' => $category,
                'meal_type' => MealType::fromRecipeCategory($category),
            ]);
        }
    }

    $chia = Meal::factory()->tiers()->create([
        'name' => 'Blueberry Walnut Greek Yogurt Chia Pudding',
        'category' => RecipeCategory::ChiaPudding,
        'meal_type' => MealType::Dessert,
    ]);

    $slots = [];
    foreach (range(1, 7) as $dayNumber) {
        foreach (MealPlanSlotType::daySlotTemplate() as [$slotType, $slotIndex]) {
            $key = $slotType->value.'_'.$slotIndex;
            $slots[] = [
                'day_number' => $dayNumber,
                'slot_type' => $slotType->value,
                'slot_index' => $slotIndex,
                'meal_id' => $slotType === MealPlanSlotType::Breakfast && $slotIndex === 2
                    ? $chia->id
                    : $mealsBySlot[$key]->id,
            ];
        }
    }

    $this->actingAs($user)
        ->post(route('admin.meal-plan-library.store'), [
            'name' => 'Chia Breakfast Scheduler Plan',
            'goal' => 'Store chia in breakfast slot two.',
            'plan_category' => 'balanced',
            'target_daily_calories' => 2000,
            'slots' => $slots,
        ])
        ->assertRedirect(route('admin.meal-plan-library'))
        ->assertSessionHas('success');

    $plan = MealPlan::query()->where('name', 'Chia Breakfast Scheduler Plan')->first();

    expect($plan)->not->toBeNull()
        ->and($plan->dayMeals()->where('slot_type', MealPlanSlotType::Breakfast->value)->where('slot_index', 2)->where('is_option_b', false)->count())->toBe(7)
        ->and($plan->dayMeals()->where('meal_id', $chia->id)->count())->toBe(14);
});
