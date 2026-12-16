<?php

use App\Models\ShopGuide;
use Database\Seeders\ShopAndScannerSeeder;

test('guests can view the public shop without logging in', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Index')
            ->has('guides', 1)
            ->has('products', 3)
            ->has('categories', 5)
            ->where('selectedRegion', 'GLOBAL')
            ->where('selectedCategory', 'ingredients')
            ->where('categories.0.label', 'Pantry & Ingredients')
            ->where('categories.1.label', 'Clean Supplements')
            ->where('categories.2.label', 'Non-Plastic Kitchenware')
            ->where('categories.3.label', 'Natural Textiles')
            ->where('categories.4.label', 'Clean Beauty & Scents')
            ->where('guides.0.slug', 'whole-food-pantry-guide'));
});

test('shop category filter returns only matching products', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.index', ['category' => 'kitchenware']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Index')
            ->has('products', 3)
            ->has('guides', 1)
            ->where('selectedCategory', 'kitchenware')
            ->where('guides.0.slug', 'non-toxic-kitchen-tools-guide'));
});

test('guests can view a published shop guide', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.guides.show', 'non-toxic-kitchen-tools-guide'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Guide')
            ->where('guide.slug', 'non-toxic-kitchen-tools-guide')
            ->has('guide.content_html'));
});

test('unpublished shop guides are not publicly visible', function () {
    ShopGuide::factory()->create([
        'slug' => 'draft-guide',
        'is_published' => false,
    ]);

    $this->get(route('shop.guides.show', 'draft-guide'))
        ->assertNotFound();
});

test('shop without a category query defaults to pantry products and hides the all dump', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.index', ['category' => 'all']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Index')
            ->where('selectedCategory', 'ingredients')
            ->has('products', 3)
            ->has('categories', 5)
            ->where('categories.0.slug', 'ingredients')
            ->where('categories.0.label', 'Pantry & Ingredients'));
});

test('guests can open the public scanner page', function () {
    $this->get(route('shop.scanner'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Scanner')
            ->has('regions')
            ->has('analyzeUrl')
            ->has('shopUrl')
            ->where('selectedRegion', 'GLOBAL')
            ->where('analyzeUrl', route('api.scanner.analyze')));
});
