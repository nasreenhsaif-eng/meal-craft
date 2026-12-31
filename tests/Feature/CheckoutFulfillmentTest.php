<?php

use App\Enums\OnboardingStep;
use App\Models\CustomerProfile;
use App\Models\User;

test('guests cannot visit the fulfillment selection page', function () {
    $this->get(route('checkout.fulfillment'))
        ->assertRedirect(route('login'));
});

test('incomplete customers are sent back to onboarding from fulfillment selection', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->withoutOnboarding()->create();

    $this->actingAs($customer)
        ->get(route('checkout.fulfillment'))
        ->assertRedirect(route('onboarding.show', ['step' => OnboardingStep::Gender->value]));
});

test('completed customers can choose how to receive their meal plan', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->create();

    $this->actingAs($customer)
        ->get(route('checkout.fulfillment'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Checkout/FulfillmentSelection')
            ->where('homeUrl', route('app.home'))
            ->where('profileUrl', route('app.profile'))
            ->where('shopUrl', route('app.shop'))
            ->where('mealPlanSummaryUrl', route('app.meal-plan'))
            ->where('deliveryUrl', route('checkout.delivery'))
            ->where('recipesUrl', route('meal-plan.recipes'))
            ->where('canAccessPartnerKitchen', false));
});

test('completed customers cannot open the partner kitchen delivery checkout step', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->create();

    $this->actingAs($customer)
        ->get(route('checkout.delivery'))
        ->assertRedirect($customer->homePath())
        ->assertSessionHas('error', 'Partner Kitchen is coming soon.');
});

test('admins can open the fresh delivery checkout step', function () {
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->get(route('checkout.delivery'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Checkout/Delivery')
            ->where('detailsUrl', route('checkout.details'))
            ->where('homeUrl', route('app.home'))
            ->where('profileUrl', route('app.profile'))
            ->where('shopUrl', route('app.shop'))
            ->where('mealPlanSummaryUrl', route('app.meal-plan')));
});

test('partner kitchen delivery from consultation flags resume choose meals', function () {
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->get(route('checkout.delivery', ['resume' => 'choose_meals']))
        ->assertSuccessful()
        ->assertSessionHas('checkout_resume_choose_meals', true);
});

test('digital recipes path sends the customer to consultation when no craft plan exists', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->create();

    $this->actingAs($customer)
        ->get(route('meal-plan.recipes'))
        ->assertRedirect(route('consultation.crafted-for-you'));
});

test('customer home without submitted meals redirects to crafted for you', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->create();

    $this->actingAs($customer)
        ->get(route('app.home'))
        ->assertRedirect(route('consultation.crafted-for-you'));
});

test('customer home offers profile, meals plan, and summary destinations', function () {
    $customer = User::factory()->customer()->create();
    $profile = CustomerProfile::factory()->for($customer)->create();
    $profile->craftPlans()->create([
        'craft_key' => 'full',
        'week_duration' => 5,
        'selected_weekdays' => [1, 2, 3, 4, 5],
        'submitted_at' => now(),
    ]);

    $this->actingAs($customer)
        ->get(route('app.home'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('App/Home')
            ->where('homeUrl', route('app.home'))
            ->where('profileUrl', route('app.profile'))
            ->where('shopUrl', route('app.shop'))
            ->where('profileEditUrl', route('onboarding.show', ['step' => OnboardingStep::Gender->value]))
            ->where('consultationUrl', route('consultation.crafted-for-you'))
            ->where('consultationEditUrl', route('consultation.crafted-for-you.edit'))
            ->where('mealPlanSummaryUrl', route('app.meal-plan'))
            ->where('fulfillmentUrl', route('checkout.fulfillment'))
            ->where('chooseByFridayLabel', null)
            ->where('showPlanReady', true)
            ->where('craftPlan.fulfillmentChoice', null)
            ->where('canAccessPartnerKitchen', false));
});

test('customer home exposes diy fulfillment so the meal deadline can stay hidden', function () {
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
            ->where('showPlanReady', true)
            ->where('craftPlan.fulfillmentChoice', 'diy')
            ->where('chooseByFridayLabel', null));
});

test('customer home hides partner kitchen deadline prompts for regular users', function () {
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
            ->where('showPlanReady', true)
            ->where('craftPlan.fulfillmentChoice', 'partner_kitchen')
            ->where('canAccessPartnerKitchen', false)
            ->where('chooseByFridayLabel', null));
});
