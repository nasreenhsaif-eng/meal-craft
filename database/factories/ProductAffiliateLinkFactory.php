<?php

namespace Database\Factories;

use App\Enums\AffiliateNetwork;
use App\Enums\ShopRegion;
use App\Models\ProductAffiliateLink;
use App\Models\ShopProduct;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProductAffiliateLink>
 */
class ProductAffiliateLinkFactory extends Factory
{
    protected $model = ProductAffiliateLink::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'shop_product_id' => ShopProduct::factory(),
            'network' => AffiliateNetwork::Iherb,
            'region_code' => ShopRegion::Global,
            'merchant_name' => 'iHerb',
            'affiliate_url' => 'https://example.com/shop/'.fake()->unique()->slug(),
            'tracking_id' => 'placeholder',
            'external_sku_or_asin' => null,
            'commission_rate_pct' => null,
            'cookie_window_days' => 7,
            'opens_external_browser' => true,
            'is_primary' => true,
            'is_active' => true,
        ];
    }
}
