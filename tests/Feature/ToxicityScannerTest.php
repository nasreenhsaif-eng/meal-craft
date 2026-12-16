<?php

use Database\Seeders\ShopAndScannerSeeder;
use Illuminate\Http\Client\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->seed(ShopAndScannerSeeder::class);
    Http::preventStrayRequests();
});

test('scanner flags a barcode product and returns clean swaps', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/1234567890123.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Crunchy Snack',
                'ingredients_text' => 'Corn, canola oil, salt',
            ],
        ], 200),
    ]);

    $this->postJson(route('api.scanner.analyze'), [
        'barcode' => '1234567890123',
        'region' => 'US',
    ])
        ->assertSuccessful()
        ->assertJsonPath('verdict', 'avoid')
        ->assertJsonPath('source', 'open_food_facts')
        ->assertJsonPath('flags.0.canonical_name', 'Canola oil')
        ->assertJsonPath('swaps.0.swap_key', 'olive-oil')
        ->assertJsonPath('swaps.0.primary_link.region_code', 'US');
});

test('scanner falls back to open beauty facts when food lookup misses', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/999.json' => Http::response([
            'status' => 0,
        ], 200),
        'https://world.openbeautyfacts.org/api/v2/product/999.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Night Cream',
                'ingredients_text' => 'Aqua, Parfum, Glycerin',
            ],
        ], 200),
    ]);

    $this->postJson(route('api.scanner.analyze'), [
        'barcode' => '999',
    ])
        ->assertSuccessful()
        ->assertJsonPath('domain', 'beauty_scents')
        ->assertJsonPath('source', 'open_beauty_facts')
        ->assertJsonPath('flags.0.canonical_name', 'Parfum')
        ->assertJsonPath('swaps.0.swap_key', 'face-oil');
});

test('scanner returns a validation error when the barcode is unknown', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/000.json' => Http::response(['status' => 0], 200),
        'https://world.openbeautyfacts.org/api/v2/product/000.json' => Http::response(['status' => 0], 200),
    ]);

    $this->postJson(route('api.scanner.analyze'), [
        'barcode' => '000',
    ])
        ->assertUnprocessable()
        ->assertJsonPath('message', 'No product was found for that barcode.');
});

test('scanner reads a label photo through gemini vision', function () {
    config(['services.gemini.api_key' => 'test-key']);

    Http::fake([
        'https://generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [[
                'content' => [
                    'parts' => [[
                        'text' => json_encode([
                            'name' => 'Pan stamp',
                            'domain' => 'packaging_cookware',
                            'text' => 'Non-stick coating PTFE',
                        ], JSON_THROW_ON_ERROR),
                    ]],
                ],
            ]],
        ], 200),
    ]);

    $image = UploadedFile::fake()->image('pan.jpg');

    $this->post(route('api.scanner.analyze'), [
        'image' => $image,
        'region' => 'GLOBAL',
    ], [
        'Accept' => 'application/json',
    ])
        ->assertSuccessful()
        ->assertJsonPath('verdict', 'avoid')
        ->assertJsonPath('source', 'vision')
        ->assertJsonPath('flags.0.canonical_name', 'PTFE')
        ->assertJsonPath('swaps.0.swap_key', 'cookware');
});

test('scanner asks gemini to translate labels and read barcode digits', function () {
    config(['services.gemini.api_key' => 'test-key']);

    Http::fake([
        'https://generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [[
                'content' => [
                    'parts' => [[
                        'text' => json_encode([
                            'name' => 'Pan stamp',
                            'domain' => 'packaging_cookware',
                            'text' => 'Non-stick coating PTFE',
                            'barcode' => '',
                        ], JSON_THROW_ON_ERROR),
                    ]],
                ],
            ]],
        ], 200),
    ]);

    $this->post(route('api.scanner.analyze'), [
        'image' => UploadedFile::fake()->image('pan.jpg'),
        'region' => 'GLOBAL',
    ], [
        'Accept' => 'application/json',
    ])->assertSuccessful();

    Http::assertSent(function (Request $request): bool {
        if (! str_contains($request->url(), 'generativelanguage.googleapis.com')) {
            return false;
        }

        $prompt = (string) data_get($request->data(), 'contents.0.parts.0.text', '');

        return str_contains($prompt, 'barcode')
            && str_contains($prompt, 'Turkish')
            && str_contains($prompt, 'Arabic')
            && str_contains($prompt, 'French')
            && str_contains($prompt, 'English canonical')
            && str_contains($prompt, 'E-number')
            && str_contains($prompt, 'E476')
            && str_contains($prompt, 'clean English');
    });
});

test('scanner looks up a barcode extracted from a photo when vision finds no label text', function () {
    config(['services.gemini.api_key' => 'test-key']);

    Http::fake([
        'https://generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [[
                'content' => [
                    'parts' => [[
                        'text' => json_encode([
                            'name' => 'Package barcode',
                            'domain' => 'food_supplements',
                            'text' => '',
                            'barcode' => '8684 9920 08859',
                        ], JSON_THROW_ON_ERROR),
                    ]],
                ],
            ]],
        ], 200),
        'https://world.openfoodfacts.org/api/v2/product/8684992008859.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Damla Bitter Çikolata',
                'ingredients_text' => 'Kakao, şeker, soya lesitini',
                'ingredients_text_en' => 'Cocoa, sugar, soy lecithin',
            ],
        ], 200),
    ]);

    $response = $this->post(route('api.scanner.analyze'), [
        'image' => UploadedFile::fake()->image('barcode.jpg'),
        'region' => 'GLOBAL',
    ], [
        'Accept' => 'application/json',
    ]);

    $response
        ->assertSuccessful()
        ->assertJsonPath('product_name', 'Damla Bitter Çikolata')
        ->assertJsonPath('source', 'open_food_facts');

    expect(collect($response->json('flags'))->pluck('canonical_name')->all())
        ->toContain('Lecithin', 'Refined sugar');
});

test('scanner merges translated partial label text with a barcode lookup', function () {
    config(['services.gemini.api_key' => 'test-key']);

    Http::fake([
        'https://generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [[
                'content' => [
                    'parts' => [[
                        'text' => json_encode([
                            'name' => 'Bitter chocolate',
                            'domain' => 'food_supplements',
                            'text' => 'Cocoa butter, sugar, soy lecithin',
                            'barcode' => '8684992008859',
                        ], JSON_THROW_ON_ERROR),
                    ]],
                ],
            ]],
        ], 200),
        'https://world.openfoodfacts.org/api/v2/product/8684992008859.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Damla Bitter Çikolata',
            ],
        ], 200),
    ]);

    $response = $this->post(route('api.scanner.analyze'), [
        'image' => UploadedFile::fake()->image('turkish-label.jpg'),
        'region' => 'GLOBAL',
    ], [
        'Accept' => 'application/json',
    ]);

    $response
        ->assertSuccessful()
        ->assertJsonPath('product_name', 'Damla Bitter Çikolata')
        ->assertJsonPath('source', 'open_food_facts');

    expect(collect($response->json('flags'))->pluck('canonical_name')->all())
        ->toContain('Lecithin', 'Refined sugar');

    expect($response->json('extracted_text'))
        ->toContain('soy lecithin')
        ->toContain('Damla Bitter Çikolata');
});

test('scanner asks for a clearer photo or typed barcode when vision and lookup are empty', function () {
    config(['services.gemini.api_key' => 'test-key']);

    Http::fake([
        'https://generativelanguage.googleapis.com/*' => Http::response([
            'candidates' => [[
                'content' => [
                    'parts' => [[
                        'text' => json_encode([
                            'name' => 'Unknown package',
                            'domain' => 'food_supplements',
                            'text' => '',
                            'barcode' => '8684992008859',
                        ], JSON_THROW_ON_ERROR),
                    ]],
                ],
            ]],
        ], 200),
        'https://world.openfoodfacts.org/api/v2/product/8684992008859.json' => Http::response([
            'status' => 0,
        ], 200),
        'https://world.openbeautyfacts.org/api/v2/product/8684992008859.json' => Http::response([
            'status' => 0,
        ], 200),
    ]);

    $this->post(route('api.scanner.analyze'), [
        'image' => UploadedFile::fake()->image('blank.jpg'),
        'region' => 'GLOBAL',
    ], [
        'Accept' => 'application/json',
    ])
        ->assertUnprocessable()
        ->assertJsonPath(
            'message',
            'No ingredient or material text was found on that photo. Snap a clearer photo of the full ingredients list, or type the barcode digits.',
        );
});

test('scanner looks up barcode 8684992008859 from the barcode field', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/8684992008859.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Damla Bitter Çikolata',
            ],
        ], 200),
    ]);

    $this->postJson(route('api.scanner.analyze'), [
        'barcode' => '8684992008859',
        'region' => 'GLOBAL',
    ])
        ->assertSuccessful()
        ->assertJsonPath('product_name', 'Damla Bitter Çikolata')
        ->assertJsonPath('source', 'open_food_facts');
});

test('scanner requires a barcode or an image', function () {
    $this->postJson(route('api.scanner.analyze'), [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['barcode']);
});

test('scanner flags chocolate additives from english ingredients and open food facts e-number tags', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/3017620422003.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Hazelnut Spread',
                'ingredients_text' => 'Sucre, huile de palme, lécithine de soja',
                'ingredients_text_en' => 'Sugar, palm oil, cocoa, hazelnuts, soy lecithin, polyglycerol polyricinoleate, vanillin',
                'additives_tags' => ['en:e322i', 'en:e476'],
            ],
        ], 200),
    ]);

    $response = $this->postJson(route('api.scanner.analyze'), [
        'barcode' => '3017620422003',
    ]);

    $response->assertSuccessful()->assertJsonPath('verdict', 'avoid');

    $flags = collect($response->json('flags'));

    expect($flags->pluck('canonical_name')->all())->toContain(
        'Refined sugar',
        'Palm oil',
        'Lecithin',
        'PGPR',
        'Vanillin',
    );

    $lecithin = $flags->firstWhere('canonical_name', 'Lecithin');
    $pgpr = $flags->firstWhere('canonical_name', 'PGPR');

    expect($lecithin['code_or_identifier'])->toBe('E322')
        ->and($pgpr['code_or_identifier'])->toBe('E476')
        ->and($pgpr['matched_term'])->toBe('polyglycerol polyricinoleate');
});

test('scanner flags snack additives and e-numbers without flagging whole corn or salt', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/111.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Cheese Crackers',
                'ingredients_text_en' => 'Corn, vegetable oil (canola, palm), maltodextrin, sugar, salt, red 40, yellow 5, monosodium glutamate, bht, citric acid',
                'additives_tags' => ['en:e129', 'en:e102', 'en:e621', 'en:e321'],
            ],
        ], 200),
    ]);

    $names = collect($this->postJson(route('api.scanner.analyze'), [
        'barcode' => '111',
    ])->assertSuccessful()->json('flags'))->pluck('canonical_name');

    expect($names->all())->toContain(
        'Vegetable oil',
        'Canola oil',
        'Palm oil',
        'Maltodextrin',
        'Refined sugar',
        'Allura red',
        'Tartrazine',
        'Monosodium glutamate',
        'BHT',
    )->and($names->all())->not->toContain('Corn oil');
});

test('scanner flags condiment syrup, benzoate, and natural flavors', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/222.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Tomato Ketchup',
                'ingredients_text' => 'Tomato concentrate, distilled vinegar, high fructose corn syrup, salt, sodium benzoate as a preservative, natural flavors',
                'additives_tags' => ['en:e211'],
            ],
        ], 200),
    ]);

    $names = collect($this->postJson(route('api.scanner.analyze'), [
        'barcode' => '222',
    ])->assertSuccessful()->json('flags'))->pluck('canonical_name');

    expect($names->all())->toContain('Refined sugar syrup', 'Benzoates', 'Added flavors')
        ->and($names)->toHaveCount(3);
});

test('scanner matches open food facts additive tags when the ingredient sentence is not english', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/333.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Çikolata',
                'ingredients_text' => 'Kakao kitlesi, şeker',
                'additives_tags' => [
                    'en:e322i',
                    'en:e476',
                    'en:e150d',
                    'en:e171',
                    'en:e407',
                    'en:e415',
                    'en:e466',
                    'en:e1450',
                    'en:e551',
                    'en:e900',
                    'en:e950',
                    'en:e955',
                    'en:e420',
                    'en:e202',
                    'en:e250',
                    'en:e620',
                ],
            ],
        ], 200),
    ]);

    $names = collect($this->postJson(route('api.scanner.analyze'), [
        'barcode' => '333',
    ])->assertSuccessful()->json('flags'))->pluck('canonical_name');

    expect($names->all())->toContain(
        'Lecithin',
        'PGPR',
        'Caramel color',
        'Titanium dioxide',
        'Carrageenan',
        'Xanthan gum',
        'Cellulose gum',
        'Modified food starch',
        'Silicon dioxide',
        'Dimethylpolysiloxane',
        'Acesulfame K',
        'Sucralose',
        'Sorbitol',
        'Sorbates',
        'Nitrites and nitrates',
        'Monosodium glutamate',
    );
});

test('scanner leaves whole-food oils, vitamin c, gluten-free grains, and buckwheat unflagged', function () {
    Http::fake([
        'https://world.openfoodfacts.org/api/v2/product/444.json' => Http::response([
            'status' => 1,
            'product' => [
                'product_name' => 'Olive Oil Crackers',
                'ingredients_text_en' => 'Gluten-free buckwheat flour, rice flour, extra virgin olive oil, ascorbic acid, citric acid, sea salt, no added sugar',
                'additives_tags' => [],
            ],
        ], 200),
    ]);

    $this->postJson(route('api.scanner.analyze'), [
        'barcode' => '444',
    ])
        ->assertSuccessful()
        ->assertJsonPath('verdict', 'clean')
        ->assertJsonPath('flags', []);
});
