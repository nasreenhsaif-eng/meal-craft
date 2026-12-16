<?php

use App\Enums\ToxicityDomain;
use App\Models\ShopGuide;
use App\Models\ShopProduct;
use App\Models\ToxicityRule;
use Database\Seeders\ShopAndScannerSeeder;
use Database\Seeders\ToxicityRuleCatalog;

test('shop and scanner seeder creates published guides, products, and toxicity rules', function () {
    $this->seed(ShopAndScannerSeeder::class);

    $definitions = ToxicityRuleCatalog::definitions();
    $foodGroups = collect($definitions)
        ->where('domain', ToxicityDomain::FoodSupplements)
        ->pluck('group')
        ->reject(fn (?string $group): bool => $group === null || $group === 'supplement_fillers')
        ->unique()
        ->sort()
        ->values()
        ->all();

    expect(ShopGuide::query()->published()->count())->toBe(5)
        ->and(ShopProduct::query()->active()->count())->toBe(17)
        ->and(ToxicityRule::query()->active()->count())->toBe(count($definitions))
        ->and(ShopGuide::query()->published()->whereNull('hero_image_url')->count())->toBe(0)
        ->and(ShopGuide::query()->published()->where('reading_time_minutes', '<', 4)->count())->toBe(0)
        ->and(ShopProduct::query()->active()->whereNull('image_url')->count())->toBe(0)
        ->and(ShopGuide::query()->published()->get()->every(
            fn (ShopGuide $guide): bool => is_array($guide->comparison_matrix)
                && count($guide->comparison_matrix) >= 8
                && str_contains($guide->content_markdown, 'Label-Reading Checklist')
        ))->toBeTrue()
        ->and($foodGroups)->toBe([
            'dough_anticaking',
            'emulsifiers',
            'flavorings',
            'gluten',
            'gums_starches',
            'industrial_oils',
            'preservatives',
            'refined_sugars',
            'sweeteners',
            'synthetic_dyes',
        ]);

    $swapKeys = ShopProduct::query()->active()->pluck('swap_key')->filter()->unique();

    expect(
        ToxicityRule::query()
            ->active()
            ->whereNotNull('swap_key')
            ->whereIn('swap_key', $swapKeys)
            ->count()
    )->toBe(count($definitions));

    $codes = ToxicityRule::query()
        ->active()
        ->where('domain', ToxicityDomain::FoodSupplements->value)
        ->get()
        ->flatMap(function (ToxicityRule $rule): array {
            return [
                strtolower((string) $rule->code_or_identifier),
                ...array_map(strtolower(...), $rule->aliases ?? []),
            ];
        });

    expect($codes->all())->toContain(
        'e102',
        'e171',
        'e950',
        'e968',
        'e420',
        'e421',
        'e476',
        'e471',
        'e407',
        'e1450',
        'e621',
        'e551',
        'e900',
        'e322',
    );
});
