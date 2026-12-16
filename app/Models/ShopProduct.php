<?php

namespace App\Models;

use App\Enums\ShopCategory;
use App\Enums\ShopRegion;
use Database\Factories\ShopProductFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Collection;

class ShopProduct extends Model
{
    /** @use HasFactory<ShopProductFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'is_clean_pick' => true,
        'is_active' => true,
        'sort_order' => 0,
    ];

    protected $fillable = [
        'shop_guide_id',
        'name',
        'slug',
        'brand_name',
        'category_slug',
        'swap_key',
        'description',
        'image_url',
        'free_from_tags',
        'made_with_tags',
        'ingredients_or_materials',
        'is_clean_pick',
        'is_active',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category_slug' => ShopCategory::class,
            'free_from_tags' => 'array',
            'made_with_tags' => 'array',
            'ingredients_or_materials' => 'array',
            'is_clean_pick' => 'boolean',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<ShopGuide, $this>
     */
    public function guide(): BelongsTo
    {
        return $this->belongsTo(ShopGuide::class, 'shop_guide_id');
    }

    /**
     * @return HasMany<ProductAffiliateLink, $this>
     */
    public function affiliateLinks(): HasMany
    {
        return $this->hasMany(ProductAffiliateLink::class);
    }

    /**
     * @param  Builder<ShopProduct>  $query
     * @return Builder<ShopProduct>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Resolve the outbound merchant link for a shopper region.
     *
     * Priority: exact region match (primary first), then any active primary link,
     * then an active GLOBAL link.
     */
    public function resolveLinkForRegion(string $regionCode = 'GLOBAL'): ?ProductAffiliateLink
    {
        $normalizedRegion = strtoupper(trim($regionCode));
        if ($normalizedRegion === '' || ! in_array($normalizedRegion, ShopRegion::values(), true)) {
            $normalizedRegion = ShopRegion::Global->value;
        }

        /** @var Collection<int, ProductAffiliateLink> $activeLinks */
        $activeLinks = $this->relationLoaded('affiliateLinks')
            ? $this->affiliateLinks->where('is_active', true)->values()
            : $this->affiliateLinks()->where('is_active', true)->get();

        $exactRegionLinks = $activeLinks
            ->filter(fn (ProductAffiliateLink $link): bool => $this->regionValue($link) === $normalizedRegion)
            ->values();

        $exactPrimary = $exactRegionLinks->first(
            fn (ProductAffiliateLink $link): bool => $link->is_primary,
        );

        if ($exactPrimary instanceof ProductAffiliateLink) {
            return $exactPrimary;
        }

        if ($exactRegionLinks->isNotEmpty()) {
            return $exactRegionLinks->first();
        }

        $anyPrimary = $activeLinks->first(
            fn (ProductAffiliateLink $link): bool => $link->is_primary,
        );

        if ($anyPrimary instanceof ProductAffiliateLink) {
            return $anyPrimary;
        }

        return $activeLinks->first(
            fn (ProductAffiliateLink $link): bool => $this->regionValue($link) === ShopRegion::Global->value,
        );
    }

    private function regionValue(ProductAffiliateLink $link): string
    {
        $region = $link->region_code;

        return $region instanceof ShopRegion ? $region->value : strtoupper((string) $region);
    }
}
