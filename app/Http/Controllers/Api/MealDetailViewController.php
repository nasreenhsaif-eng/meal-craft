<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Admin\MealLibraryController;
use App\Http\Controllers\Controller;
use App\Models\Meal;
use App\Services\CollapsedPrimaryProteinHealer;
use App\Services\Nutrition\AdaptedMenuBuilder;
use App\Services\Nutrition\AdaptedMenuBuildOptionsFromRequest;
use App\Services\ShopCleanPickMatcher;
use App\Support\AdminConsultationPreviewProfile;
use App\Support\MealLibraryEditGuard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MealDetailViewController extends Controller
{
    public function __invoke(
        Request $request,
        Meal $meal,
        MealLibraryController $mealLibrary,
        ShopCleanPickMatcher $cleanPickMatcher,
    ): JsonResponse {
        if (MealLibraryEditGuard::mealHasCollapsedOrMissingPrimaryMeat($meal)) {
            $meal = app(CollapsedPrimaryProteinHealer::class)->ensureMeal($meal);
        }

        $user = $request->user();
        $profile = AdminConsultationPreviewProfile::resolve($user);

        $row = $mealLibrary->presentMealRowForUi($meal);

        if ($profile !== null && $profile->daily_calorie_target !== null) {
            $buildOptions = AdaptedMenuBuildOptionsFromRequest::resolve($request, $user);
            $adapted = AdaptedMenuBuilder::adaptedMealForDetailView($profile, $meal, $buildOptions);

            if ($adapted !== null) {
                $row = $mealLibrary->applyAdaptedToMealRow($row, $adapted, $meal);
            }
        }

        if ($user?->isCustomer() && isset($row['detailView']) && is_array($row['detailView'])) {
            $row['detailView'] = $cleanPickMatcher->attachToDetailView($row['detailView']);
        }

        return response()->json([
            'detailView' => $row['detailView'],
            'editForm' => $row['editForm'],
        ]);
    }
}
