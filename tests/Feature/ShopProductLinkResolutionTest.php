<?php

use App\Enums\AffiliateNetwork;
use App\Enums\ShopRegion;
use App\Models\ProductAffiliateLink;
use App\Models\ShopProduct;

test('resolve link prefers an exact region match over a global primary link', function () {
    $product = ShopProduct::factory()->create();

    ProductAffiliateLink::factory()->create([
        'shop_product_id' => $product->id,
        'region_code' => ShopRegion::Global,
        'network' => AffiliateNetwork::Iherb,
        'merchant_name' => 'iHerb',
        'affiliate_url' => 'https://example.com/global',
        'is_primary' => true,
        'is_active' => true,
    ]);

    $usLink = ProductAffiliateLink::factory()->create([
        'shop_product_id' => $product->id,
        'region_code' => ShopRegion::Us,
        'network' => AffiliateNetwork::AmazonOnelink,
        'merchant_name' => 'Amazon',
        'affiliate_url' => 'https://example.com/us',
        'is_primary' => true,
        'is_active' => true,
    ]);

    $resolved = $product->fresh(['affiliateLinks'])->resolveLinkForRegion('US');

    expect($resolved?->id)->toBe($usLink->id);
});

test('resolve link falls back to a primary link when the region has no match', function () {
    $product = ShopProduct::factory()->create();

    $primary = ProductAffiliateLink::factory()->create([
        'shop_product_id' => $product->id,
        'region_code' => ShopRegion::Uk,
        'network' => AffiliateNetwork::AmazonOnelink,
        'merchant_name' => 'Amazon',
        'affiliate_url' => 'https://example.com/uk-primary',
        'is_primary' => true,
        'is_active' => true,
    ]);

    ProductAffiliateLink::factory()->create([
        'shop_product_id' => $product->id,
        'region_code' => ShopRegion::Global,
        'network' => AffiliateNetwork::Iherb,
        'merchant_name' => 'iHerb',
        'affiliate_url' => 'https://example.com/global',
        'is_primary' => false,
        'is_active' => true,
    ]);

    $resolved = $product->fresh(['affiliateLinks'])->resolveLinkForRegion('TR');

    expect($resolved?->id)->toBe($primary->id);
});

test('resolve link falls back to global when no region or primary link exists', function () {
    $product = ShopProduct::factory()->create();

    $global = ProductAffiliateLink::factory()->create([
        'shop_product_id' => $product->id,
        'region_code' => ShopRegion::Global,
        'network' => AffiliateNetwork::Iherb,
        'merchant_name' => 'iHerb',
        'affiliate_url' => 'https://example.com/global-only',
        'is_primary' => false,
        'is_active' => true,
    ]);

    ProductAffiliateLink::factory()->create([
        'shop_product_id' => $product->id,
        'region_code' => ShopRegion::Us,
        'network' => AffiliateNetwork::AmazonOnelink,
        'merchant_name' => 'Amazon',
        'affiliate_url' => 'https://example.com/inactive-us',
        'is_primary' => true,
        'is_active' => false,
    ]);

    $resolved = $product->fresh(['affiliateLinks'])->resolveLinkForRegion('EU');

    expect($resolved?->id)->toBe($global->id);
});
