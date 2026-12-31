<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminSettingsController;
use App\Http\Controllers\Admin\AdminUserActionController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\CustomerProfileController;
use App\Http\Controllers\Admin\IngredientLibraryController;
use App\Http\Controllers\Admin\IngredientLibraryCsvExportController;
use App\Http\Controllers\Admin\IngredientLibraryCsvImportController;
use App\Http\Controllers\Admin\KitchenLogisticsController;
use App\Http\Controllers\Admin\MealController;
use App\Http\Controllers\Admin\MealLibraryController;
use App\Http\Controllers\Admin\MealLibraryCsvImportController;
use App\Http\Controllers\Admin\MealPlanLibraryController;
use App\Http\Controllers\Admin\MealTiersLibraryController;
use App\Http\Controllers\Admin\PartnerKitchenPricingController;
use App\Http\Controllers\Admin\PartnerKitchenPricingCsvExportController;
use App\Http\Controllers\Admin\PartnerKitchenPricingCsvImportController;
use App\Http\Controllers\Api\AdaptedMenuController;
use App\Http\Controllers\Api\ConsultationResumeDraftController;
use App\Http\Controllers\Api\CustomerCraftPlanController;
use App\Http\Controllers\Api\IngredientDetailViewController;
use App\Http\Controllers\Api\MealDetailViewController;
use App\Http\Controllers\Auth\JoinVerificationController;
use App\Http\Controllers\Auth\PortalChoiceController;
use App\Http\Controllers\Auth\WelcomeController;
use App\Http\Controllers\Customer\CheckoutController;
use App\Http\Controllers\Customer\ConsultationCraftedForYouController;
use App\Http\Controllers\Customer\ConsultationCraftedForYouEditController;
use App\Http\Controllers\Customer\CustomerAppController;
use App\Http\Controllers\Customer\OnboardingController;
use App\Http\Controllers\MealLibraryCsvExportController;
use App\Http\Controllers\MealLibraryCsvImportController as JsonMealLibraryCsvImportController;
use App\Http\Controllers\ScannerController;
use App\Http\Controllers\ShopController;
use App\Models\Meal;
use Illuminate\Support\Facades\Route;

Route::get('/', [WelcomeController::class, 'show'])->name('home');

Route::get('/shop', [ShopController::class, 'index'])->name('shop.index');
Route::get('/shop/scanner', [ShopController::class, 'scanner'])->name('shop.scanner');
Route::redirect('/shop/kitchen-guide', '/non-toxic-kitchen-guide', 301);
Route::get('/non-toxic-kitchen-guide', [ShopController::class, 'kitchenGuide'])->name('kitchen-guide');
Route::get('/shop/guides/{slug}', [ShopController::class, 'showGuide'])->name('shop.guides.show');
Route::post('/api/scanner/analyze', [ScannerController::class, 'analyze'])
    ->middleware('throttle:20,1')
    ->name('api.scanner.analyze');

Route::get('/welcome', function () {
    return redirect()->route('home');
})->name('welcome');

Route::middleware('guest')->group(function (): void {
    Route::view('/join', 'pages::auth.join')->name('join');
});

Route::view('/sign-out', 'pages::auth.sign-out')->name('sign-out');

Route::middleware('auth')->group(function (): void {
    Route::get('/join/verify', [JoinVerificationController::class, 'show'])->name('join.verify');
    Route::post('/join/verify', [JoinVerificationController::class, 'store'])->name('join.verify.store');
    Route::post('/join/verify/resend', [JoinVerificationController::class, 'resend'])
        ->middleware('throttle:3,1')
        ->name('join.verify.resend');
});

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::get('/login/portal-choice', [PortalChoiceController::class, 'show'])
        ->middleware('portal.choice')
        ->name('login.portal-choice');

    Route::get('dashboard', function () {
        $user = auth()->user();

        return redirect($user?->homePath() ?? route('login', absolute: false));
    })->name('dashboard');

    Route::middleware('admin')->group(function (): void {
        Route::prefix('admin')
            ->name('admin.')
            ->group(function (): void {
                Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

                Route::middleware('admin.permission:ingredient-db')->group(function (): void {
                    Route::get('/ingredient-library', [IngredientLibraryController::class, 'index'])->name('ingredient-library');
                    Route::get('/ingredient-library/export-csv', IngredientLibraryCsvExportController::class)->name('ingredient-library.export-csv');
                    Route::post('/ingredient-library/import-csv', IngredientLibraryCsvImportController::class)->name('ingredient-library.import-csv');
                    Route::post('/ingredient-library/base-ingredient', [IngredientLibraryController::class, 'store'])->name('ingredient-library.base-ingredient.store');
                    Route::post('/ingredient-library/base-ingredient/{ingredient}', [IngredientLibraryController::class, 'update'])->name('ingredient-library.base-ingredient.update');
                    Route::post('/ingredient-library', [IngredientLibraryController::class, 'store'])->name('ingredient-library.store');
                    Route::post('/ingredient-library/bulk-destroy', [IngredientLibraryController::class, 'bulkDestroy'])->name('ingredient-library.bulk-destroy');
                    Route::post('/ingredient-library/{ingredient}', [IngredientLibraryController::class, 'update'])->name('ingredient-library.update');
                });

                Route::middleware('admin.permission:meal-hub')->group(function (): void {
                    Route::get('/meal-library', [MealLibraryController::class, 'index'])->name('meal-library');
                    Route::get('/meal-library/csv-template', [MealLibraryController::class, 'downloadMealCraftCsvTemplate'])->name('meal-library.csv-template');
                    Route::post('/meal-library/import-csv', MealLibraryCsvImportController::class)->name('meal-library.import-csv');
                    Route::post('/meal-library', [MealController::class, 'store'])->name('meal-library.store');
                    Route::post('/meal-library/bulk-destroy', [MealLibraryController::class, 'bulkDestroy'])->name('meal-library.bulk-destroy');
                    Route::post('/meal-library/reorder', [MealLibraryController::class, 'reorder'])->name('meal-library.reorder');
                    Route::post('/meal-library/{meal}', [MealController::class, 'update'])->name('meal-library.update');
                });

                Route::middleware('admin.permission:meal-tiers')->group(function (): void {
                    Route::get('/meal-tiers-library', [MealTiersLibraryController::class, 'index'])->name('meal-tiers-library');
                    Route::post('/meal-tiers-library', [MealTiersLibraryController::class, 'store'])->name('meal-tiers-library.store');
                    Route::post('/meal-tiers-library/copy', [MealTiersLibraryController::class, 'copy'])->name('meal-tiers-library.copy');
                    Route::post('/meal-tiers-library/copy-all', [MealTiersLibraryController::class, 'copyAll'])->name('meal-tiers-library.copy-all');
                    Route::post('/meal-tiers-library/{meal}', [MealTiersLibraryController::class, 'update'])->name('meal-tiers-library.update');
                    Route::delete('/meal-tiers-library/{meal}', [MealTiersLibraryController::class, 'destroy'])->name('meal-tiers-library.destroy');
                });

                Route::middleware('admin.permission:meal-plans')->group(function (): void {
                    Route::get('/meal-plan-library', [MealPlanLibraryController::class, 'index'])->name('meal-plan-library');
                    Route::post('/meal-plan-library', [MealPlanLibraryController::class, 'store'])->name('meal-plan-library.store');
                    Route::get('/meal-plan-library/meals/search', [MealPlanLibraryController::class, 'searchMeals'])->name('meal-plan-library.meals.search');
                    Route::get('/meal-plan-library/{mealPlan}', [MealPlanLibraryController::class, 'show'])->name('meal-plan-library.show');
                    Route::put('/meal-plan-library/{mealPlan}/default-selections', [MealPlanLibraryController::class, 'storeDefaultSelections'])->name('meal-plan-library.default-selections');
                    Route::get('/meal-plan-library/{mealPlan}/tier-preview', [MealPlanLibraryController::class, 'tierPreview'])->name('meal-plan-library.tier-preview');
                });

                Route::middleware('admin.permission:customer-profiles')->group(function (): void {
                    Route::get('/customers', [CustomerProfileController::class, 'index'])->name('customers');
                    Route::get('/customers/{customer}', [CustomerProfileController::class, 'show'])->name('customers.show');
                    Route::put('/customers/{customer}', [CustomerProfileController::class, 'update'])->name('customers.update');
                });

                Route::middleware('admin.permission:kitchen-logistics')->group(function (): void {
                    Route::get('/kitchen-logistics', [KitchenLogisticsController::class, 'index'])->name('kitchen-logistics');
                });

                Route::middleware('admin.permission:pricing')->group(function (): void {
                    Route::get('/partner-kitchen-pricing', [PartnerKitchenPricingController::class, 'index'])->name('partner-kitchen-pricing');
                    Route::put('/partner-kitchen-pricing', [PartnerKitchenPricingController::class, 'update'])->name('partner-kitchen-pricing.update');
                    Route::post('/partner-kitchen-pricing/discounts/apply', [PartnerKitchenPricingController::class, 'applyDiscount'])->name('partner-kitchen-pricing.discounts.apply');
                    Route::post('/partner-kitchen-pricing/discounts/reset', [PartnerKitchenPricingController::class, 'resetDiscounts'])->name('partner-kitchen-pricing.discounts.reset');
                    Route::get('/partner-kitchen-pricing/export-csv', PartnerKitchenPricingCsvExportController::class)->name('partner-kitchen-pricing.export-csv');
                    Route::post('/partner-kitchen-pricing/import-csv', PartnerKitchenPricingCsvImportController::class)->name('partner-kitchen-pricing.import-csv');
                    Route::post('/partner-kitchen-pricing/discounts', [PartnerKitchenPricingController::class, 'storeDiscount'])->name('partner-kitchen-pricing.discounts.store');
                    Route::delete('/partner-kitchen-pricing/discounts/{discount}', [PartnerKitchenPricingController::class, 'destroyDiscount'])->name('partner-kitchen-pricing.discounts.destroy');
                });

                Route::prefix('settings')->name('settings.')->group(function (): void {
                    Route::redirect('/', '/admin/settings/profile')->name('index');
                    Route::get('/profile', [AdminSettingsController::class, 'editProfile'])->name('profile');
                    Route::patch('/profile', [AdminSettingsController::class, 'updateProfile'])->name('profile.update');
                    Route::get('/security', [AdminSettingsController::class, 'editSecurity'])->name('security');
                    Route::put('/security/password', [AdminSettingsController::class, 'updatePassword'])->name('security.password');
                    Route::get('/appearance', [AdminSettingsController::class, 'editAppearance'])->name('appearance');
                });

                Route::middleware('admin.craft-master')->group(function (): void {
                    Route::post('/users', [AdminUserController::class, 'store'])->name('users.store');
                    Route::put('/users/{user}', [AdminUserController::class, 'update'])->name('users.update');
                    Route::post('/users/{user}/toggle-active', [AdminUserActionController::class, 'toggleActive'])->name('users.toggle-active');
                    Route::put('/users/{user}/password', [AdminUserActionController::class, 'updatePassword'])->name('users.password');
                    Route::post('/users/{user}/password-reset', [AdminUserActionController::class, 'sendPasswordReset'])->name('users.password-reset');
                });
            });
    });

    Route::middleware('kitchen')->group(function (): void {
        Route::livewire('ingredients', 'pages::ingredients')->name('ingredients.index');
        Route::livewire('meals', 'pages::meals')->name('meals.index');
        Route::livewire('meals/{meal}/edit', 'pages::meals')->name('meals.edit');
        Route::post('meals/library/import-csv', JsonMealLibraryCsvImportController::class)->name('meals.library.import-csv');
        Route::get('meals/library/export-csv', MealLibraryCsvExportController::class)->name('meals.library.export-csv');
        Route::livewire('meal-plans', 'pages::meal-plans')->name('meal-plans.index');
        Route::livewire('meal-plans/four-week', 'pages::meal-plans-four-week')->name('meal-plans.four-week');

        Route::redirect('recipes', '/meals')->name('recipes.redirect.index');
        Route::redirect('recipes/create', '/meals')->name('recipes.redirect.create');
        Route::get('recipes/{meal}/edit', function (Meal $meal) {
            return redirect()->route('meals.edit', $meal);
        })->name('recipes.redirect.edit');
    });

    Route::middleware(['customer', 'signup.verified'])->group(function (): void {
        Route::post('/onboarding/reset', [OnboardingController::class, 'resetForTesting'])
            ->name('onboarding.reset');

        Route::prefix('onboarding')
            ->name('onboarding.')
            ->middleware('onboarding.incomplete')
            ->group(function (): void {
                Route::get('/', [OnboardingController::class, 'index'])->name('index');
                Route::get('/{step}', [OnboardingController::class, 'show'])
                    ->middleware('onboarding.step')
                    ->name('show');
                Route::post('/gender', [OnboardingController::class, 'storeGender'])->name('gender.store');
                Route::post('/period-tracking', [OnboardingController::class, 'storePeriodTracking'])->name('period-tracking.store');
                Route::post('/protocol-selection', [OnboardingController::class, 'storeProtocolSelection'])->name('protocol-selection.store');
                Route::post('/active-phase', [OnboardingController::class, 'storeActivePhase'])->name('active-phase.store');
                Route::post('/birthday', [OnboardingController::class, 'storeBirthday'])->name('birthday.store');
                Route::post('/height', [OnboardingController::class, 'storeHeight'])->name('height.store');
                Route::post('/weight', [OnboardingController::class, 'storeWeight'])->name('weight.store');
                Route::post('/target-weight', [OnboardingController::class, 'storeTargetWeight'])->name('target-weight.store');
                Route::post('/activity', [OnboardingController::class, 'storeActivity'])->name('activity.store');
                Route::post('/diet-protocol', [OnboardingController::class, 'storeDietProtocol'])->name('diet-protocol.store');
                Route::post('/daily-targets', [OnboardingController::class, 'storeDailyTargets'])->name('daily-targets.store');
                Route::post('/food-filters', [OnboardingController::class, 'storeFoodFilters'])->name('food-filters.store');
            });

        Route::prefix('app')
            ->name('app.')
            ->group(function (): void {
                Route::get('/meal-plan', [CustomerAppController::class, 'mealPlan'])
                    ->name('meal-plan');

                Route::middleware('onboarding.complete')->group(function (): void {
                    Route::get('/', [CustomerAppController::class, 'home'])->name('home');
                    Route::get('/profile', [CustomerAppController::class, 'profile'])->name('profile');
                    Route::get('/shop', [CustomerAppController::class, 'shop'])->name('shop');
                    Route::get('/favourites', [CustomerAppController::class, 'favourites'])->name('favourites');
                    Route::get('/tools', [CustomerAppController::class, 'tools'])->name('tools');
                    Route::get('/tools/period-tracker', [CustomerAppController::class, 'periodTracker'])
                        ->name('tools.period-tracker');
                    Route::put('/tools/period-tracker', [CustomerAppController::class, 'updatePeriodTrackerCycle'])
                        ->name('tools.period-tracker.update');
                    Route::put('/protocol-mode', [CustomerAppController::class, 'updateProtocolMode'])
                        ->name('protocol-mode.update');
                    Route::get('/cart', [CustomerAppController::class, 'cart'])->name('cart');
                });
            });

        Route::middleware('onboarding.complete')->group(function (): void {
            Route::get('/checkout', [CheckoutController::class, 'fulfillment'])->name('checkout.fulfillment');
            Route::middleware('partner-kitchen')->group(function (): void {
                Route::get('/checkout/delivery', [CheckoutController::class, 'delivery'])->name('checkout.delivery');
                Route::post('/checkout/delivery/plan-weeks', [CheckoutController::class, 'storePlanWeeks'])->name('checkout.delivery.plan-weeks');
                Route::get('/checkout/payment', [CheckoutController::class, 'payment'])->name('checkout.payment');
                Route::post('/checkout/payment', [CheckoutController::class, 'storePayment'])->name('checkout.payment.store');
                Route::get('/refund-policy', [CheckoutController::class, 'policies'])->name('policies.refund');
            });
            Route::get('/checkout/details', [CheckoutController::class, 'details'])->name('checkout.details');
            Route::post('/checkout/details', [CheckoutController::class, 'storeDetails'])->name('checkout.details.store');
            Route::get('/meal-plan/recipes', [CustomerAppController::class, 'recipes'])->name('meal-plan.recipes');
        });

        Route::prefix('api')->group(function (): void {
            Route::get('/menu/adapted', AdaptedMenuController::class)->name('api.menu.adapted');
            Route::get('/meals/{meal}/detail-view', MealDetailViewController::class)->name('api.meals.detail-view');
            Route::get('/ingredients/{ingredient}/detail-view', IngredientDetailViewController::class)->name('api.ingredients.detail-view');
            Route::post('/customer/craft-plan', [CustomerCraftPlanController::class, 'store'])
                ->name('api.customer.craft-plan.store');
            Route::post('/customer/consultation-resume-draft', [ConsultationResumeDraftController::class, 'store'])
                ->name('api.customer.consultation-resume-draft.store');
        });

        Route::get('consultation/crafted-for-you', ConsultationCraftedForYouController::class)
            ->name('consultation.crafted-for-you');
        Route::get('consultation/crafted-for-you/edit', ConsultationCraftedForYouEditController::class)
            ->name('consultation.crafted-for-you.edit');
    });
});

require __DIR__.'/settings.php';
