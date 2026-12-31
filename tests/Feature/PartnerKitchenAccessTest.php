<?php

use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Http\Middleware\EnsureCanAccessPartnerKitchen;
use App\Models\CustomerProfile;
use App\Models\Meal;
use App\Models\User;
use App\Support\AdminConsultationPreviewProfile;
use App\Support\MealPlanDateRange;
use Illuminate\Support\Carbon;

/**
 * @return array<string, mixed>
 */
function partnerKitchenCraftPlanPayload(Meal $main): array
{
    return [
        'craft_key' => 'day',
        'fulfillment_choice' => 'partner_kitchen',
        'include_cutlery' => false,
        'week_duration' => 1,
        'selected_days' => [1],
        'days' => [
            [
                'day_of_week' => 1,
                'include_soup' => false,
                'selections' => [
                    'meals' => [$main->id],
                ],
            ],
        ],
    ];
}

test('regular customers see partner kitchen as coming soon and cannot enter the flow', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->create();

    $this->actingAs($customer)
        ->get(route('checkout.fulfillment'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Checkout/FulfillmentSelection')
            ->where('canAccessPartnerKitchen', false));

    $this->actingAs($customer)
        ->get(route('checkout.delivery'))
        ->assertRedirect($customer->homePath())
        ->assertSessionHas('error', EnsureCanAccessPartnerKitchen::DENIED_MESSAGE);

    $this->actingAs($customer)
        ->get(route('checkout.payment'))
        ->assertRedirect($customer->homePath())
        ->assertSessionHas('error', EnsureCanAccessPartnerKitchen::DENIED_MESSAGE);

    $this->actingAs($customer)
        ->get(route('consultation.crafted-for-you', [
            'receive' => 1,
            'fulfillment' => 'partner_kitchen',
        ]))
        ->assertRedirect(route('consultation.crafted-for-you', ['receive' => 1]))
        ->assertSessionHas('error', EnsureCanAccessPartnerKitchen::DENIED_MESSAGE);

    $main = Meal::factory()->create([
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 400,
    ]);

    $this->actingAs($customer)
        ->postJson('/api/customer/craft-plan', partnerKitchenCraftPlanPayload($main))
        ->assertForbidden();

    $this->actingAs($customer)
        ->postJson(route('api.customer.consultation-resume-draft.store'), [
            'craftKey' => 'full',
            'weekDuration' => 7,
            'selectedDays' => [1, 2, 3, 4, 5, 6, 7],
            'fulfillmentChoice' => 'partner_kitchen',
        ])
        ->assertForbidden();
});

test('regular customers can still submit a diy craft plan', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->create([
        'daily_calorie_target' => 1800,
    ]);

    $main = Meal::factory()->create([
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 400,
    ]);

    $this->actingAs($customer)
        ->postJson('/api/customer/craft-plan', [
            ...partnerKitchenCraftPlanPayload($main),
            'fulfillment_choice' => 'diy',
            'include_cutlery' => null,
        ])
        ->assertCreated()
        ->assertJsonPath('plan.fulfillment_choice', 'diy');
});

test('admin users can preview and enter the partner kitchen flow', function () {
    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->forceFill([
        'intake_declaration_accepted_at' => now(),
    ])->save();

    $this->actingAs($admin)
        ->get(route('checkout.fulfillment'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Checkout/FulfillmentSelection')
            ->where('canAccessPartnerKitchen', true));

    $this->actingAs($admin)
        ->get(route('checkout.delivery'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('Checkout/Delivery'));

    $this->actingAs($admin)
        ->get(route('checkout.payment'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('Checkout/Payment'));

    $response = $this->actingAs($admin)
        ->get(route('consultation.crafted-for-you', [
            'receive' => 1,
            'fulfillment' => 'partner_kitchen',
        ]))
        ->assertSuccessful();

    preg_match(
        '/id="mc-consultation-crafted-config" type="application\/json">(.*?)<\/script>/s',
        $response->getContent(),
        $matches,
    );

    $config = json_decode($matches[1] ?? '{}', true);

    expect($config['canAccessPartnerKitchen'] ?? null)->toBeTrue()
        ->and($config['initialFulfillmentChoice'] ?? null)->toBe('partner_kitchen');

    $main = Meal::factory()->create([
        'meal_type' => MealType::Main,
        'category' => RecipeCategory::Meal,
        'total_calories' => 400,
    ]);

    $this->actingAs($admin)
        ->postJson('/api/customer/craft-plan', partnerKitchenCraftPlanPayload($main))
        ->assertCreated()
        ->assertJsonPath('plan.fulfillment_choice', 'partner_kitchen');
});

test('customer home hides the meal deadline for diy users', function () {
    $customer = User::factory()->customer()->create();
    $profile = CustomerProfile::factory()->for($customer)->create();
    $profile->craftPlans()->create([
        'craft_key' => 'full',
        'fulfillment_choice' => 'diy',
        'week_duration' => 5,
        'selected_weekdays' => [1, 2, 3, 4, 5],
        'submitted_at' => now(),
    ]);

    $this->actingAs($customer)
        ->get(route('app.home'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('App/Home')
            ->where('canAccessPartnerKitchen', false)
            ->where('craftPlan.fulfillmentChoice', 'diy')
            ->where('chooseByFridayLabel', null));
});

test('customer home hides the meal deadline when a regular user has a stored partner kitchen plan', function () {
    $customer = User::factory()->customer()->create();
    $profile = CustomerProfile::factory()->for($customer)->create();
    $profile->craftPlans()->create([
        'craft_key' => 'full',
        'fulfillment_choice' => 'partner_kitchen',
        'week_duration' => 5,
        'selected_weekdays' => [1, 2, 3, 4, 5],
        'submitted_at' => now(),
    ]);

    $this->actingAs($customer)
        ->get(route('app.home'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('App/Home')
            ->where('canAccessPartnerKitchen', false)
            ->where('craftPlan.fulfillmentChoice', 'partner_kitchen')
            ->where('chooseByFridayLabel', null));
});

test('admin home shows the meal deadline only for an active partner kitchen plan', function () {
    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->craftPlans()->create([
        'craft_key' => 'full',
        'fulfillment_choice' => 'partner_kitchen',
        'week_duration' => 5,
        'selected_weekdays' => [1, 2, 3, 4, 5],
        'submitted_at' => now(),
    ]);

    $chooseByFriday = now()->startOfDay();
    if (! $chooseByFriday->isFriday()) {
        $chooseByFriday = $chooseByFriday->next(Carbon::FRIDAY);
    }

    $this->actingAs($admin)
        ->get(route('app.home'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('App/Home')
            ->where('canAccessPartnerKitchen', true)
            ->where('craftPlan.fulfillmentChoice', 'partner_kitchen')
            ->where('chooseByFridayLabel', MealPlanDateRange::dayLabel($chooseByFriday)));
});
