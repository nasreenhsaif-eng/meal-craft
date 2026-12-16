<?php

use Database\Seeders\ShopAndScannerSeeder;

test('guests can open the non-toxic kitchen guide quiz', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('kitchen-guide'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/KitchenGuide')
            ->has('products', 5)
            ->where('selectedRegion', 'GLOBAL')
            ->where('shopUrl', route('shop.index', ['category' => 'non-toxic-kitchenware']))
            ->where('products.0.slug', 'cast-iron-skillet')
            ->where('products.1.swap_key', 'wooden-utensils')
            ->where('products.2.swap_key', 'cutting-board')
            ->where('products.4.swap_key', 'food-storage'));
});

test('the old kitchen guide path redirects to the dedicated quiz', function () {
    $this->get('/shop/kitchen-guide')
        ->assertRedirect('/non-toxic-kitchen-guide');
});

test('the non-toxic kitchenware alias opens the kitchenware shop with the quiz banner', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.index', ['category' => 'non-toxic-kitchenware']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Index')
            ->where('selectedCategory', 'kitchenware')
            ->has('products', 5)
            ->where('editorial.href', route('kitchen-guide'))
            ->where('editorial.cta_label', 'Take the Kitchen Quiz →'));
});

test('kitchen guide and shop entry points use the shared quiz', function () {
    $quiz = (string) file_get_contents(resource_path('js/Components/Shop/kitchenAuditQuiz.js'));
    $quizView = (string) file_get_contents(resource_path('js/Components/Shop/KitchenAuditQuiz.jsx'));
    $page = (string) file_get_contents(resource_path('js/Pages/Shop/KitchenGuide.jsx'));
    $shop = (string) file_get_contents(resource_path('js/Pages/Shop/Index.jsx'));
    $presenter = (string) file_get_contents(app_path('Services/ShopProductPresenter.php'));
    $landing = (string) file_get_contents(resource_path('js/Pages/Landing/LandingPage.jsx'));

    expect($quiz)
        ->toContain('MEAL CRAFT NON-TOXIC KITCHEN GUIDE')
        ->toContain('Kitchen Audit Quiz')
        ->toContain('#688744')
        ->toContain('#D94848')
        ->toContain('#D49B2A');

    expect($quizView)
        ->toContain('Retake Quiz')
        ->toContain('KitchenAuditQuiz');

    expect($page)
        ->toContain('Non-Toxic Kitchen Guide')
        ->toContain('KitchenAuditQuiz')
        ->toContain('bg-[#688744]');

    expect($quizView)->toContain('Shop Now ↗');

    expect($presenter)
        ->toContain('Take the Kitchen Quiz →')
        ->toContain('Explore Categories')
        ->toContain('Clean swaps for a toxin-free life');

    expect($shop)
        ->not->toContain('KitchenAuditQuiz')
        ->not->toContain('id="kitchen-audit"');

    expect($landing)
        ->toContain("quizHref = '/non-toxic-kitchen-guide'")
        ->toContain('Take the Quiz');
});
