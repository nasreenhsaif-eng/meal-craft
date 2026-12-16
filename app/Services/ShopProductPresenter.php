<?php

namespace App\Services;

use App\Enums\ShopCategory;
use App\Enums\ShopRegion;
use App\Models\ProductAffiliateLink;
use App\Models\ShopGuide;
use App\Models\ShopProduct;
use Illuminate\Support\Str;

class ShopProductPresenter
{
    /**
     * @return list<array{code: string, label: string}>
     */
    public function regions(): array
    {
        return array_map(
            fn (ShopRegion $region): array => [
                'code' => $region->value,
                'label' => $region->label(),
            ],
            ShopRegion::cases(),
        );
    }

    /**
     * @return list<array{slug: string, label: string}>
     */
    public function categories(): array
    {
        return array_map(
            fn (ShopCategory $category): array => [
                'slug' => $category->value,
                'label' => $category->label(),
            ],
            ShopCategory::cases(),
        );
    }

    public function normalizeRegion(?string $regionCode): string
    {
        $normalized = strtoupper(trim((string) $regionCode));

        if ($normalized === '' || ! in_array($normalized, ShopRegion::values(), true)) {
            return ShopRegion::Global->value;
        }

        return $normalized;
    }

    /**
     * @return array<string, mixed>
     */
    public function guideCard(ShopGuide $guide): array
    {
        return [
            'id' => $guide->id,
            'title' => $guide->title,
            'slug' => $guide->slug,
            'pillar' => $guide->pillar->value,
            'summary' => $guide->summary,
            'hero_image_url' => $guide->hero_image_url,
            'href' => route('shop.guides.show', $guide->slug),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function guideDetail(ShopGuide $guide): array
    {
        return [
            ...$this->guideCard($guide),
            'content_html' => Str::markdown($guide->content_markdown, [
                'html_input' => 'strip',
                'allow_unsafe_links' => false,
            ]),
            'comparison_matrix' => $guide->comparison_matrix ?? [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function product(ShopProduct $product, string $regionCode = 'GLOBAL'): array
    {
        $product->loadMissing('affiliateLinks');

        $region = $this->normalizeRegion($regionCode);
        $primary = $product->resolveLinkForRegion($region);
        $activeLinks = $product->affiliateLinks
            ->where('is_active', true)
            ->values();

        return [
            'id' => $product->id,
            'slug' => $product->slug,
            'name' => $product->name,
            'brand_name' => $product->brand_name,
            'category_slug' => $product->category_slug->value,
            'swap_key' => $product->swap_key,
            'description' => $product->description,
            'image_url' => $product->image_url,
            'free_from_tags' => $product->free_from_tags ?? [],
            'made_with_tags' => $product->made_with_tags ?? [],
            'ingredients_or_materials' => $product->ingredients_or_materials ?? [],
            'is_clean_pick' => $product->is_clean_pick,
            'primary_link' => $primary instanceof ProductAffiliateLink
                ? $this->link($primary)
                : null,
            'links' => $activeLinks
                ->map(fn (ProductAffiliateLink $link): array => $this->link($link))
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function link(ProductAffiliateLink $link): array
    {
        $merchant = trim((string) $link->merchant_name);
        $region = $link->region_code instanceof ShopRegion
            ? $link->region_code->value
            : (string) $link->region_code;

        return [
            'id' => $link->id,
            'network' => $link->network->value,
            'region_code' => $region,
            'merchant_name' => $merchant !== '' ? $merchant : 'Shop',
            'affiliate_url' => $link->affiliate_url,
            'cta_label' => $this->ctaLabel($merchant),
            'is_primary' => $link->is_primary,
            'opens_external_browser' => $link->opens_external_browser,
        ];
    }

    public function ctaLabel(string $merchantName): string
    {
        $normalized = strtolower(trim($merchantName));

        if (str_contains($normalized, 'iherb')) {
            return 'Buy on iHerb';
        }

        if (str_contains($normalized, 'amazon')) {
            return 'View on Amazon';
        }

        if (str_contains($normalized, 'direct')) {
            return 'Shop Direct';
        }

        return $merchantName !== '' ? 'Shop on '.$merchantName : 'Shop now';
    }
}
