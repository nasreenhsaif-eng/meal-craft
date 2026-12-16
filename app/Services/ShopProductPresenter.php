<?php

namespace App\Services;

use App\Enums\ShopCategory;
use App\Enums\ShopRegion;
use App\Models\ProductAffiliateLink;
use App\Models\ShopGuide;
use App\Models\ShopProduct;
use Database\Seeders\ShopGuideCatalog;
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
        return [
            ['slug' => 'all', 'label' => 'Shop All'],
            ...array_map(
                fn (ShopCategory $category): array => [
                    'slug' => $category->value,
                    'label' => $category->label(),
                ],
                ShopCategory::cases(),
            ),
        ];
    }

    public function normalizeCategory(string $category): string
    {
        if ($category === 'non-toxic-kitchenware') {
            return ShopCategory::Kitchenware->value;
        }

        if ($category !== 'all' && ! in_array($category, ShopCategory::values(), true)) {
            return 'all';
        }

        return $category;
    }

    /**
     * @param  list<array<string, mixed>>  $guides
     * @return array{
     *     eyebrow: string,
     *     title: string,
     *     summary: string,
     *     href: string,
     *     cta_label: string,
     *     secondary_href: string|null,
     *     secondary_cta_label: string|null
     * }
     */
    public function editorial(string $category, array $guides): array
    {
        if ($category === ShopCategory::Kitchenware->value) {
            return [
                'eyebrow' => 'Kitchen audit quiz',
                'title' => 'Is your cookware leaching into your food?',
                'summary' => 'Take our 60-second, 4-question audit to spot hidden PFAS, phthalates, and microplastics in your pans, boards, utensils, and storage.',
                'href' => route('kitchen-guide'),
                'cta_label' => 'Take the Kitchen Quiz →',
                'secondary_href' => null,
                'secondary_cta_label' => null,
            ];
        }

        $guide = $guides[0] ?? null;
        $guideHref = is_array($guide) && is_string($guide['href'] ?? null)
            ? $guide['href']
            : route('shop.index');

        return [
            'eyebrow' => 'Editorial lifestyle guide',
            'title' => 'Clean swaps for a toxin-free life',
            'summary' => 'Affiliate-backed picks across whole-food pantry staples, clean supplements, non-toxic cookware, natural textiles, and synthetic-free self-care.',
            'href' => $guideHref,
            'cta_label' => 'Read a guide',
            'secondary_href' => '#shop-categories',
            'secondary_cta_label' => 'Explore Categories',
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function productsForCategory(ShopCategory $category, string $regionCode): array
    {
        return ShopProduct::query()
            ->active()
            ->where('category_slug', $category->value)
            ->with('affiliateLinks')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (ShopProduct $product): array => $this->product($product, $regionCode))
            ->values()
            ->all();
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
            'pillar_label' => $guide->pillar->label(),
            'summary' => $guide->summary,
            'hero_image_url' => $guide->hero_image_url,
            'reading_time_minutes' => $guide->reading_time_minutes ?? 4,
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
            'content_html' => $this->guideBodyHtml($guide->content_markdown),
            'comparison_matrix' => $guide->comparison_matrix ?? [],
            'label_reading' => $this->labelReading($guide),
        ];
    }

    /**
     * @return array{avoid: string, look_for: string, scanner_tip: string}
     */
    private function labelReading(ShopGuide $guide): array
    {
        foreach (ShopGuideCatalog::definitions() as $definition) {
            if ($definition['slug'] === $guide->slug) {
                return $definition['label_reading'];
            }
        }

        $matrix = $guide->comparison_matrix ?? [];
        $avoid = collect($matrix)->pluck('toxic')->filter()->take(3)->implode('; ');
        $lookFor = collect($matrix)->pluck('safe')->filter()->take(3)->implode('; ');

        return [
            'avoid' => $avoid !== '' ? $avoid : 'Skip vague additive names, synthetic finishes, and materials that are not fully disclosed.',
            'look_for' => $lookFor !== '' ? $lookFor : 'Choose named whole ingredients and inert materials that match The Meal Craft Standard.',
            'scanner_tip' => 'Photograph the full label or type the barcode so the scanner can check every alias against The Meal Craft Standard.',
        ];
    }

    private function guideBodyHtml(string $markdown): string
    {
        $html = Str::markdown($markdown, [
            'html_input' => 'strip',
            'allow_unsafe_links' => false,
        ]);

        $withoutTables = preg_replace('/<table\b[^>]*>.*?<\/table>/is', '', $html);

        return is_string($withoutTables) ? $withoutTables : $html;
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
