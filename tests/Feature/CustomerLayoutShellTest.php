<?php

use Illuminate\Support\Facades\Blade;

test('blade customer shell uses a wide app container without phone chrome', function () {
    $html = Blade::render('<x-checkout.customer-shell><p>Slot</p></x-checkout.customer-shell>');

    expect($html)
        ->toContain('max-w-5xl')
        ->toContain('px-4 sm:px-6 lg:px-8')
        ->toContain('data-customer-onboarding-frame="app"')
        ->and($html)->not->toContain('max-w-[430px]')
        ->and($html)->not->toContain('rounded-[28px]')
        ->and($html)->not->toContain('rounded-[36px]')
        ->and($html)->not->toContain('shadow-lg');
});

test('react customer shells keep a wide app column and a readable auth column without phone chrome', function () {
    $frame = (string) file_get_contents(resource_path('js/Components/Molecules/Customer/CustomerOnboardingPhoneFrame.jsx'));
    $viewport = (string) file_get_contents(resource_path('js/storybook/MobileStoryViewport.jsx'));
    $login = (string) file_get_contents(resource_path('js/Pages/Auth/LoginPage.jsx'));
    $join = (string) file_get_contents(resource_path('js/Pages/Auth/JoinPage.jsx'));
    $verify = (string) file_get_contents(resource_path('js/Pages/Auth/JoinVerifyPage.jsx'));
    $layout = (string) file_get_contents(resource_path('js/Layouts/CustomerLayout.jsx'));

    expect($frame)
        ->toContain('max-w-5xl')
        ->toContain('max-w-[28rem]')
        ->toContain("variant === 'auth'")
        ->and($frame)->not->toContain('max-w-[430px]')
        ->and($frame)->not->toContain('rounded-[36px]')
        ->and($frame)->not->toContain('rounded-[28px]')
        ->and($frame)->not->toContain('shadow-lg')
        ->and($frame)->not->toContain('h-[min(844px');

    expect($viewport)
        ->not->toContain('max-w-[430px]')
        ->and($viewport)->not->toContain('rounded-[36px]')
        ->and($viewport)->not->toContain('shadow-lg');

    expect($login)->toContain('variant="auth"');
    expect($join)->toContain('variant="auth"');
    expect($verify)->toContain('variant="auth"');
    expect($layout)->toContain("frameVariant ?? (isOnboarding ? 'auth' : 'app')");
});
