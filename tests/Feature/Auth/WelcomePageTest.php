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
    $header = (string) file_get_contents(resource_path('js/Layouts/PublicSiteHeader.jsx'));
    $welcome = (string) file_get_contents(resource_path('views/welcome.blade.php'));
    $boot = (string) file_get_contents(resource_path('js/auth-welcome.jsx'));
    $nav = (string) file_get_contents(resource_path('js/Layouts/publicSiteNav.js'));

    expect($page)
        ->toContain('overflow-x-clip')
        ->toContain('font-montserrat')
        ->toContain('#6E8C47')
        ->toContain('#C44F5D')
        ->toContain('#8F55A8')
        ->toContain('#D8A933')
        ->toContain('#2F4C9B')
        ->toContain('grid-cols-1')
        ->toContain('lg:grid-cols-[1.15fr_0.85fr]')
        ->toContain('lg:justify-start')
        ->toContain('lg:justify-end')
        ->toContain('vertical-marketing')
        ->toContain('w-full min-w-0 max-w-[min(25rem,100%)]')
        ->and($page)->not->toContain('LandingIntro')
        ->and($page)->not->toContain('intro.mp4')
        ->and($page)->not->toContain('marketing-animated')
        ->and($page)->not->toContain('max-w-[430px]')
        ->and($page)->not->toContain('rounded-[36px]')
        ->and($page)->not->toContain('rounded-[28px]')
        ->and($page)->not->toContain('CustomerOnboardingPhoneFrame')
        ->and($page)->not->toContain('h-[min(844px');

    expect($header)
        ->toContain('public-mobile-nav')
        ->toContain('font-montserrat')
        ->and($header)->not->toContain('rounded-[36px]')
        ->and($header)->not->toContain('CustomerOnboardingPhoneFrame');

    expect($welcome)
        ->toContain('overflow-x-clip')
        ->toContain('mc-auth-welcome-root')
        ->toContain('scrollRestoration')
        ->toContain("landingNav.type === 'reload'")
        ->and($welcome)->not->toContain('max-w-[430px]')
        ->and($welcome)->not->toContain('rounded-[36px]');

    expect($page)
        ->toContain('resetLandingScrollOnReload')
        ->toContain('isLandingReload');

    expect($boot)
        ->toContain('resetLandingScrollOnReload')
        ->toContain('disableLandingScrollRestoration');

    expect($nav)
        ->toContain('export function resetLandingScrollOnReload')
        ->toContain("window.history.scrollRestoration = 'manual'");
});

test('reloading the marketing landing starts at the hero instead of restoring a section', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertSee('scrollRestoration', false)
        ->assertSee("landingNav.type === 'reload'", false);
});
