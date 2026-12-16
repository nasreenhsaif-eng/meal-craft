<?php

use App\Models\ShopGuide;
use App\Models\ShopProduct;
use App\Models\ToxicityRule;
use Database\Seeders\ShopAndScannerSeeder;

test('shop and scanner seeder creates published guides, products, and toxicity rules', function () {
    $this->seed(ShopAndScannerSeeder::class);

    expect(ShopGuide::query()->published()->count())->toBe(5)
        ->and(ShopProduct::query()->active()->count())->toBe(15)
        ->and(ToxicityRule::query()->active()->count())->toBe(25);

    $swapKeys = ShopProduct::query()->active()->pluck('swap_key')->filter()->unique();

    expect(
        ToxicityRule::query()
            ->active()
            ->whereNotNull('swap_key')
            ->whereIn('swap_key', $swapKeys)
            ->count()
    )->toBe(25);
});
