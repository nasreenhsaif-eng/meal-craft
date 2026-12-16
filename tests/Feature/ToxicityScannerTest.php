<?php

use Database\Seeders\ShopAndScannerSeeder;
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

test('scanner requires a barcode or an image', function () {
    $this->postJson(route('api.scanner.analyze'), [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['barcode']);
});
