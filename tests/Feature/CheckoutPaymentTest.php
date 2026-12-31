<?php

use App\Enums\CustomerDeliveryTime;
use App\Enums\DietProtocol;
use App\Enums\OnboardingStep;
use App\Models\CustomerCraftPlan;
use App\Models\CustomerProfile;
use App\Models\User;
use App\Support\AdminConsultationPreviewProfile;
use App\Support\CheckoutBasket;
use Database\Seeders\PartnerKitchenPriceSeeder;

/**
 * @return array<string, mixed>
 */
function paymentCheckoutConfirmPayload(array $overrides = []): array
{
    return array_merge([
        'declaration_accepted' => true,
        'phone' => '+97312345678',
        'contact_preference' => 'whatsapp',
        'delivery_time' => CustomerDeliveryTime::Morning->value,
        'area' => 'Adliya',
        'block' => '338',
        'road' => '1234',
        'house_number' => '12',
        'gate_flat_number' => '2',
        'country' => 'Bahrain',
        'planned_start_date' => now()->addWeek()->toDateString(),
    ], $overrides);
}

test('guests cannot visit checkout payment', function () {
    $this->get(route('checkout.payment'))
        ->assertRedirect(route('login'));
});

test('regular customers cannot open partner kitchen payment checkout', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->create([
        'intake_declaration_accepted_at' => null,
    ]);

    $this->actingAs($customer)
        ->get(route('checkout.payment'))
        ->assertRedirect($customer->homePath())
        ->assertSessionHas('error', 'Partner Kitchen is coming soon.');
});

test('admins without confirmed details are sent back to details', function () {
    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->forceFill([
        'intake_declaration_accepted_at' => null,
    ])->save();

    $this->actingAs($admin)
        ->get(route('checkout.payment'))
        ->assertRedirect(route('checkout.details'));
});

test('confirming details redirects customers to profile while partner kitchen is gated', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->create([
        'phone' => null,
        'diet_protocol' => DietProtocol::Balanced->value,
        'daily_calorie_target' => 1500,
        'area' => null,
    ]);

    $this->actingAs($customer)
        ->post(route('checkout.details.store'), paymentCheckoutConfirmPayload())
        ->assertRedirect(route('app.profile'));
});

test('confirming details redirects admins to payment checkout', function () {
    $admin = User::factory()->create();
    AdminConsultationPreviewProfile::ensure($admin);

    $this->actingAs($admin)
        ->post(route('checkout.details.store'), paymentCheckoutConfirmPayload())
        ->assertRedirect(route('checkout.payment'));
});

test('admins see basket summary on payment checkout', function () {
    $this->seed(PartnerKitchenPriceSeeder::class);

    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->forceFill([
        'diet_protocol' => DietProtocol::Balanced->value,
        'daily_calorie_target' => 2000,
        'area' => 'Adliya',
        'block' => '338',
        'road' => '1234',
        'house_number' => '12',
        'country' => 'Bahrain',
        'delivery_time' => CustomerDeliveryTime::Morning,
        'planned_start_date' => now()->addWeek()->toDateString(),
        'intake_declaration_accepted_at' => now(),
    ])->save();

    CustomerCraftPlan::query()->create([
        'customer_profile_id' => $profile->id,
        'craft_key' => 'full',
        'fulfillment_choice' => 'partner_kitchen',
        'week_duration' => 7,
        'plan_weeks' => 4,
        'selected_weekdays' => [1, 2, 3, 4, 5, 6, 7],
        'submitted_at' => now(),
    ]);

    $this->actingAs($admin)
        ->get(route('checkout.payment'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Checkout/Payment')
            ->where('customerName', $admin->name)
            ->where('basket.deliveryAddress.area', 'Adliya')
            ->where('basket.benefitPayNumber', '33177718')
            ->where('basket.currency', 'BHD')
            ->where('basket.subtotal', 353)
            ->where('basket.deliveryCost', 5)
            ->where('detailsUrl', route('checkout.details'))
            ->where('submitUrl', route('checkout.payment.store'))
            ->etc());

    expect($profile->fresh()->intake_declaration_accepted_at)->not->toBeNull();
});

test('admins can view freeze and refund policies', function () {
    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->forceFill([
        'intake_declaration_accepted_at' => now(),
    ])->save();

    $this->actingAs($admin)
        ->get(route('policies.refund'))
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Checkout/Policies')
            ->where('paymentUrl', route('checkout.payment'))
            ->where('homeUrl', route('app.home'))
            ->etc());
});

test('payment requires cart confirmation', function () {
    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->forceFill([
        'intake_declaration_accepted_at' => now(),
    ])->save();

    $this->actingAs($admin)
        ->post(route('checkout.payment.store'), [
            'cart_confirmed' => false,
            'refund_policy_accepted' => true,
            'payment_method' => 'benefit_pay',
            'invoice_same_address' => true,
        ])
        ->assertSessionHasErrors('cart_confirmed');
});

test('payment requires refund policy acceptance', function () {
    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->forceFill([
        'intake_declaration_accepted_at' => now(),
    ])->save();

    $this->actingAs($admin)
        ->post(route('checkout.payment.store'), [
            'cart_confirmed' => true,
            'refund_policy_accepted' => false,
            'payment_method' => 'benefit_pay',
            'invoice_same_address' => true,
        ])
        ->assertSessionHasErrors('refund_policy_accepted');
});

test('admins can submit benefit pay checkout', function () {
    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->forceFill([
        'intake_declaration_accepted_at' => now(),
    ])->save();

    $this->actingAs($admin)
        ->post(route('checkout.payment.store'), [
            'cart_confirmed' => true,
            'refund_policy_accepted' => true,
            'payment_method' => 'benefit_pay',
            'invoice_same_address' => true,
        ])
        ->assertRedirect(route('consultation.crafted-for-you', ['choose_meals' => 1]))
        ->assertSessionHas('success');
});

test('partner kitchen payment resumes consultation choose meals', function () {
    $admin = User::factory()->create();
    $profile = AdminConsultationPreviewProfile::ensure($admin);
    $profile->forceFill([
        'intake_declaration_accepted_at' => now(),
    ])->save();

    $this->actingAs($admin)
        ->withSession(['checkout_resume_choose_meals' => true])
        ->post(route('checkout.payment.store'), [
            'cart_confirmed' => true,
            'refund_policy_accepted' => true,
            'payment_method' => 'benefit_pay',
            'invoice_same_address' => true,
        ])
        ->assertRedirect(route('consultation.crafted-for-you', ['choose_meals' => 1]))
        ->assertSessionHas('success')
        ->assertSessionHas('consultation_resume_choose_meals', true);
});

test('checkout basket averages day calories from summary categories', function () {
    $average = CheckoutBasket::averageDayCaloriesFromSummary([
        'planTierCalories' => 1500,
        'days' => [
            [
                'categories' => [
                    'breakfasts' => [['calories' => 400]],
                    'meals' => [['calories' => 500]],
                    'sideSalads' => [['calories' => 200]],
                    'desserts' => [['calories' => 100]],
                    'soup' => [],
                ],
            ],
            [
                'categories' => [
                    'breakfasts' => [['calories' => 300]],
                    'meals' => [['calories' => 500]],
                    'sideSalads' => [['calories' => 200]],
                    'desserts' => [['calories' => 100]],
                    'soup' => [],
                ],
            ],
        ],
    ]);

    expect($average)->toBe(1150);
});

test('incomplete customers cannot open payment checkout', function () {
    $customer = User::factory()->customer()->create();
    CustomerProfile::factory()->for($customer)->withoutOnboarding()->create([
        'onboarding_step' => OnboardingStep::Gender,
    ]);

    $this->actingAs($customer)
        ->get(route('checkout.payment'))
        ->assertRedirect(route('onboarding.show', ['step' => OnboardingStep::Gender->value]));
});
