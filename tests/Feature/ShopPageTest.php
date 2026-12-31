<?php

use App\Models\ShopGuide;
use App\Models\User;
use Database\Seeders\ShopAndScannerSeeder;

test('guests can view the public shop without logging in', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Index')
            ->has('guides', 5)
            ->has('products', 17)
            ->has('categories', 6)
            ->where('selectedRegion', 'GLOBAL')
            ->where('selectedCategory', 'all')
            ->where('categories.0.label', 'Shop All')
            ->where('categories.1.label', 'Pantry & Ingredients')
            ->where('categories.2.label', 'Clean Supplements')
            ->where('categories.3.label', 'Non-Toxic Kitchenware')
            ->where('categories.4.label', 'Natural Textiles')
            ->where('categories.5.label', 'Clean Beauty & Scents')
            ->where('editorial.eyebrow', 'Editorial lifestyle guide')
            ->where('editorial.title', 'Clean swaps for a toxin-free life')
            ->where('editorial.summary', 'Affiliate-backed picks across whole-food pantry staples, clean supplements, non-toxic cookware, natural textiles, and synthetic-free self-care.')
            ->where('editorial.cta_label', 'Read a guide')
            ->where('editorial.secondary_cta_label', 'Explore Categories')
            ->where('guides.0.slug', 'whole-food-pantry-guide'));
});

test('shop category filter returns only matching products', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.index', ['category' => 'kitchenware']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Index')
            ->has('products', 5)
            ->has('guides', 1)
            ->where('selectedCategory', 'kitchenware')
            ->where('guides.0.slug', 'non-plastic-kitchenware-guide')
            ->where('editorial.eyebrow', 'Kitchen audit quiz')
            ->where('editorial.title', 'Is your cookware leaching into your food?')
            ->where('editorial.cta_label', 'Take the Kitchen Quiz →')
            ->where('editorial.href', route('kitchen-guide'))
            ->where('editorial.secondary_cta_label', null));
});

test('guests can view a published shop guide', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.guides.show', 'non-plastic-kitchenware-guide'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Guide')
            ->where('guide.slug', 'non-plastic-kitchenware-guide')
            ->where('guide.hero_image_url', '/images/shop/guides/non-plastic-kitchenware-guide.jpg')
            ->where('guide.reading_time_minutes', 8)
            ->has('guide.content_html')
            ->has('guide.comparison_matrix', 10)
            ->has('guide.label_reading.avoid')
            ->has('guide.label_reading.look_for')
            ->has('guide.label_reading.scanner_tip')
            ->where('scannerUrl', route('shop.scanner'))
            ->has('products', 5)
            ->where('products.0.image_url', '/images/shop/products/cast-iron-skillet.jpg'));
});

test('requested editorial guide slugs are published', function () {
    $this->seed(ShopAndScannerSeeder::class);

    foreach ([
        'whole-food-pantry-guide',
        'clean-supplements-guide',
        'non-plastic-kitchenware-guide',
        'synthetic-free-textiles-guide',
        'clean-candles-inci-decoder',
    ] as $slug) {
        $this->get(route('shop.guides.show', $slug))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Shop/Guide')
                ->where('guide.slug', $slug)
                ->has('guide.comparison_matrix', 10));
    }

    $this->get(route('shop.guides.show', 'non-toxic-kitchen-tools-guide'))
        ->assertRedirect(route('shop.guides.show', 'non-plastic-kitchenware-guide'));
    $this->get(route('shop.guides.show', 'synthetic-free-fabric-guide'))
        ->assertRedirect(route('shop.guides.show', 'synthetic-free-textiles-guide'));
});

test('clean candles guide page includes magazine editorial fields', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.guides.show', 'clean-candles-inci-decoder'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Guide')
            ->where('guide.slug', 'clean-candles-inci-decoder')
            ->where('guide.title', 'Clean Candles & INCI Decoder')
            ->where('guide.hero_image_url', '/images/shop/guides/clean-candles-inci-decoder.jpg')
            ->where('guide.reading_time_minutes', 8)
            ->has('guide.comparison_matrix', 10)
            ->where('guide.label_reading.avoid', fn (string $avoid): bool => str_contains($avoid, 'Paraffin'))
            ->has('products', 3)
            ->where('products.0.image_url', '/images/shop/products/beeswax-pillar-candle.jpg')
            ->where('scannerUrl', route('shop.scanner')));
});

test('shop guide source uses the magazine editorial layout', function () {
    $page = (string) file_get_contents(resource_path('js/Pages/Shop/Guide.jsx'));

    expect($page)
        ->toContain('aspect-[4/3]')
        ->toContain('rounded-2xl')
        ->toContain('bg-[#6E8C47]/10')
        ->toContain('How to Read the Label')
        ->toContain('Avoid vs. Choose vs. Why')
        ->toContain('What to Avoid')
        ->toContain('What to Look For')
        ->toContain('Scanner Tip')
        ->toContain('Related clean picks')
        ->toContain('ShopProductCard')
        ->toContain('#C44F5D')
        ->toContain('#6E8C47')
        ->toContain('scannerUrl');
});

test('unpublished shop guides are not publicly visible', function () {
    ShopGuide::factory()->create([
        'slug' => 'draft-guide',
        'is_published' => false,
    ]);

    $this->get(route('shop.guides.show', 'draft-guide'))
        ->assertNotFound();
});

test('shop without a category query defaults to shop all and treats unknown categories as shop all', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $this->get(route('shop.index', ['category' => 'unknown']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Index')
            ->where('selectedCategory', 'all')
            ->has('products', 17)
            ->has('categories', 6)
            ->where('categories.0.slug', 'all')
            ->where('categories.0.label', 'Shop All'));
});

test('shop index source uses the editorial sidebar layout', function () {
    $page = (string) file_get_contents(resource_path('js/Pages/Shop/Index.jsx'));
    $header = (string) file_get_contents(resource_path('js/Layouts/PublicSiteHeader.jsx'));
    $nav = (string) file_get_contents(resource_path('js/Layouts/publicSiteNav.js'));

    expect($page)
        ->toContain('Featured')
        ->toContain('w-60 shrink-0')
        ->toContain('bg-[#6E8C47]/10 rounded-2xl p-8')
        ->toContain('lg:grid-cols-3')
        ->toContain('overflow-x-auto')
        ->and($page)->not->toContain('role="tablist"')
        ->and($page)->not->toContain('Non-Plastic Kitchenware');

    expect($header)
        ->toContain('SHOP_NAV_CATEGORIES')
        ->toContain('group-hover:visible');

    expect($nav)
        ->toContain('Non-Toxic Kitchenware')
        ->and($nav)->not->toContain('Non-Plastic Kitchenware');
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
            ->where('analyzeUrl', route('api.scanner.analyze'))
            ->where('authenticated', false)
            ->where('homeUrl', route('home')));
});

test('authenticated customers open the scanner with app home fallback', function () {
    $customer = User::factory()->customer()->create();

    $this->actingAs($customer)
        ->get(route('shop.scanner'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Shop/Scanner')
            ->where('authenticated', true)
            ->where('homeUrl', route('app.home'))
            ->where('cartUrl', route('app.cart')));
});
