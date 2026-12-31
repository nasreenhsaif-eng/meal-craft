<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Meal;
use App\Services\Nutrition\AdaptedMenuBuilder;
use App\Services\Nutrition\AdaptedMenuBuildOptionsFromRequest;
use App\Support\AdminConsultationPreviewProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdaptedMenuController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $this->ensureAdaptedMenuMemoryLimit();

        $user = $request->user();

        $profile = AdminConsultationPreviewProfile::resolve($user);

        if ($profile === null || $profile->daily_calorie_target === null) {
            return response()->json([
                'message' => 'Set your daily calorie target in onboarding before viewing your adapted menu.',
            ], 422);
        }

        $includeSoup = $request->boolean('include_soup');
        $buildOptions = AdaptedMenuBuildOptionsFromRequest::resolve($request, $user);

        $menu = AdaptedMenuBuilder::build($profile, $buildOptions);

        return response()->json([
            'profile_id' => $profile->id,
            'daily_calorie_target' => $profile->daily_calorie_target,
            'include_soup' => $includeSoup,
            'meal_library_revision' => Meal::libraryRevisionTimestamp(),
            'plan' => $menu['plan'],
            'fixed_portion_meals' => $menu['fixed_portion_meals'],
            'optional_add_on_meals' => $menu['optional_add_on_meals'],
            'scalable_meals' => $menu['scalable_meals'],
            'fixed_meals' => $menu['fixed_meals'],
            'scheduled_soups_by_weekday' => $menu['scheduled_soups_by_weekday'],
            'scheduled_full_craft_by_weekday' => $menu['scheduled_full_craft_by_weekday'],
            'production_meal_plan_id' => $menu['production_meal_plan_id'],
        ]);
    }

    /**
     * Building the tiers catalog plus the weekly schedule peaks above Herd's 128M default.
     */
    private function ensureAdaptedMenuMemoryLimit(): void
    {
        $current = ini_get('memory_limit');

        if ($current === false || $current === '-1') {
            return;
        }

        if ($this->memoryLimitInBytes($current) >= 512 * 1024 * 1024) {
            return;
        }

        ini_set('memory_limit', '512M');
    }

    private function memoryLimitInBytes(string $limit): int
    {
        $limit = trim($limit);
        $unit = strtolower(substr($limit, -1));
        $value = (int) $limit;

        return match ($unit) {
            'g' => $value * 1024 * 1024 * 1024,
            'm' => $value * 1024 * 1024,
            'k' => $value * 1024,
            default => (int) $limit,
        };
    }
}
