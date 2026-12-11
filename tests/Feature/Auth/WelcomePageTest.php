<?php

use App\Models\User;

test('guests visiting home see the marketing landing page', function () {
    $response = $this->get(route('home'))
        ->assertOk()
        ->assertSee('Home - mealcraft', false)
        ->assertSee('/brand/meal-craft-icon.png', false)
        ->assertSee('mc-auth-welcome-root', false);

    $configJson = $response->getContent();
    preg_match('/id="mc-auth-welcome-config"[^>]*>(.*?)<\/script>/s', $configJson, $matches);

    expect($matches[1] ?? null)->not->toBeNull();

    $config = json_decode($matches[1], true, flags: JSON_THROW_ON_ERROR);

    expect($config)
        ->loginHref->toBe(route('login'))
        ->joinHref->toBe(route('join'));
});

test('guests visiting welcome are redirected to home', function () {
    $this->get(route('welcome'))
        ->assertRedirect(route('home'));
});

test('authenticated users visiting home are redirected to their home path', function () {
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->get(route('home'))
        ->assertRedirect(route('admin.dashboard', absolute: false));
});

test('authenticated users visiting welcome are redirected to home then their home path', function () {
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->get(route('welcome'))
        ->assertRedirect(route('home'));
});

test('marketing landing page source stacks on mobile without phone-frame chrome', function () {
    $page = (string) file_get_contents(resource_path('js/Pages/Landing/LandingPage.jsx'));
    $intro = (string) file_get_contents(resource_path('js/Pages/Landing/LandingIntro.jsx'));
    $welcome = (string) file_get_contents(resource_path('views/welcome.blade.php'));

    expect($page)
        ->toContain('overflow-x-clip')
        ->toContain('landing-mobile-nav')
        ->toContain('font-montserrat')
        ->toContain('#6E8C47')
        ->toContain('#C44F5D')
        ->toContain('#8F55A8')
        ->toContain('#D8A933')
        ->toContain('#2F4C9B')
        ->toContain('grid-cols-1')
        ->toContain('w-full min-w-0 max-w-[min(25rem,100%)]')
        ->toContain('items-center justify-center')
        ->toContain('LandingIntro')
        ->and($page)->not->toContain('max-w-[430px]')
        ->and($page)->not->toContain('rounded-[36px]')
        ->and($page)->not->toContain('rounded-[28px]')
        ->and($page)->not->toContain('CustomerOnboardingPhoneFrame')
        ->and($page)->not->toContain('h-[min(844px');

    expect($intro)
        ->toContain('/videos/landing/intro.mp4')
        ->toContain('LANDING_INTRO_PLAYBACK_RATE = 1')
        ->toContain('onEnded')
        ->toContain('marketing-animated')
        ->toContain('MealCraftLogo')
        ->toContain('createPortal')
        ->toContain('h-dvh')
        ->toContain('object-center')
        ->and($intro)->not->toContain('rounded-[36px]')
        ->and($intro)->not->toContain('CustomerOnboardingPhoneFrame');

    expect($welcome)
        ->toContain('overflow-x-clip')
        ->toContain('mc-auth-welcome-root')
        ->and($welcome)->not->toContain('max-w-[430px]')
        ->and($welcome)->not->toContain('rounded-[36px]');
});
