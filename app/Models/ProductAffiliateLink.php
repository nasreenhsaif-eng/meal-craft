<?php

namespace App\Models;

use App\Enums\AffiliateNetwork;
use App\Enums\ShopRegion;
use Database\Factories\ProductAffiliateLinkFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductAffiliateLink extends Model
{
    /** @use HasFactory<ProductAffiliateLinkFactory> */
    use HasFactory;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'region_code' => 'GLOBAL',
        'opens_external_browser' => true,
        'is_primary' => false,
        'is_active' => true,
    ];

    protected $fillable = [
        'shop_product_id',
        'network',
        'region_code',
        'merchant_name',
        'affiliate_url',
        'tracking_id',
        'external_sku_or_asin',
        'commission_rate_pct',
        'cookie_window_days',
        'opens_external_browser',
        'is_primary',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'network' => AffiliateNetwork::class,
            'region_code' => ShopRegion::class,
            'commission_rate_pct' => 'decimal:2',
            'cookie_window_days' => 'integer',
            'opens_external_browser' => 'boolean',
            'is_primary' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<ShopProduct, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(ShopProduct::class, 'shop_product_id');
    }
}
