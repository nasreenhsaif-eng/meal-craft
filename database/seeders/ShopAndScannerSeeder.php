<?php

namespace Database\Seeders;

use App\Enums\AffiliateNetwork;
use App\Enums\ShopCategory;
use App\Enums\ShopRegion;
use App\Enums\ToxicityVerdict;
use App\Models\ProductAffiliateLink;
use App\Models\ShopGuide;
use App\Models\ShopProduct;
use App\Models\ToxicityRule;
use Illuminate\Database\Seeder;

class ShopAndScannerSeeder extends Seeder
{
    public function run(): void
    {
        $guides = $this->seedGuides();
        $this->seedProducts($guides);
        $this->seedRules();
    }

    /**
     * @return array<string, ShopGuide>
     */
    private function seedGuides(): array
    {
        $guides = [];

        foreach (ShopGuideCatalog::definitions() as $definition) {
            $guides[$definition['pillar']->value] = ShopGuide::query()->updateOrCreate(
                ['slug' => $definition['slug']],
                [
                    'title' => $definition['title'],
                    'pillar' => $definition['pillar'],
                    'summary' => $definition['summary'],
                    'content_markdown' => $definition['content_markdown'],
                    'hero_image_url' => $definition['hero_image_url'],
                    'reading_time_minutes' => $definition['reading_time_minutes'],
                    'comparison_matrix' => $definition['comparison_matrix'],
                    'is_published' => true,
                    'published_at' => now(),
                ],
            );
        }

        ShopGuide::query()
            ->whereIn('slug', [
                'non-toxic-kitchen-tools-guide',
                'synthetic-free-fabric-guide',
            ])
            ->delete();

        return $guides;
    }

    /**
     * @param  array<string, ShopGuide>  $guides
     */
    private function seedProducts(array $guides): void
    {
        $products = [
            [
                'guide' => 'ingredients',
                'name' => 'Olive Oil',
                'slug' => 'olive-oil',
                'brand_name' => 'Grove Press',
                'category_slug' => ShopCategory::Ingredients,
                'swap_key' => 'olive-oil',
                'description' => 'Cold-pressed extra virgin olive oil in dark glass.',
                'free_from_tags' => ['Seed oils', 'Hexane'],
                'made_with_tags' => ['100% extra virgin olive oil'],
                'ingredients_or_materials' => ['Extra virgin olive oil'],
                'sort_order' => 10,
            ],
            [
                'guide' => 'ingredients',
                'name' => 'Unrefined Sea Salt',
                'slug' => 'unrefined-sea-salt',
                'brand_name' => 'Mineral Coast',
                'category_slug' => ShopCategory::Ingredients,
                'swap_key' => 'sea-salt',
                'description' => 'Single-ingredient unrefined sea salt with no anti-caking agents.',
                'free_from_tags' => ['Anti-caking agents', 'Iodine additives'],
                'made_with_tags' => ['Unrefined sea salt'],
                'ingredients_or_materials' => ['Sea salt'],
                'sort_order' => 20,
            ],
            [
                'guide' => 'ingredients',
                'name' => 'Wild Sardines in Olive Oil',
                'slug' => 'wild-sardines-olive-oil',
                'brand_name' => 'Tide Pantry',
                'category_slug' => ShopCategory::Ingredients,
                'swap_key' => 'sardines',
                'description' => 'Wild-caught sardines packed in extra virgin olive oil.',
                'free_from_tags' => ['Seed oils', 'BPA lining'],
                'made_with_tags' => ['Wild sardines', 'Olive oil'],
                'ingredients_or_materials' => ['Sardines', 'Extra virgin olive oil', 'Sea salt'],
                'sort_order' => 30,
            ],
            [
                'guide' => 'supplements',
                'name' => 'Magnesium Glycinate',
                'slug' => 'magnesium-glycinate',
                'brand_name' => 'Clear Dose',
                'category_slug' => ShopCategory::Supplements,
                'swap_key' => 'magnesium',
                'description' => 'Magnesium glycinate with a fully disclosed dose and no flow agents.',
                'free_from_tags' => ['Magnesium oxide', 'Magnesium stearate'],
                'made_with_tags' => ['Magnesium glycinate'],
                'ingredients_or_materials' => ['Magnesium glycinate', 'Vegetable capsule'],
                'sort_order' => 40,
            ],
            [
                'guide' => 'supplements',
                'name' => 'Methylcobalamin B12',
                'slug' => 'methylcobalamin-b12',
                'brand_name' => 'Clear Dose',
                'category_slug' => ShopCategory::Supplements,
                'swap_key' => 'b12',
                'description' => 'Methylcobalamin B12 without cyanocobalamin or artificial flavors.',
                'free_from_tags' => ['Cyanocobalamin', 'Artificial flavors'],
                'made_with_tags' => ['Methylcobalamin'],
                'ingredients_or_materials' => ['Methylcobalamin', 'Vegetable capsule'],
                'sort_order' => 50,
            ],
            [
                'guide' => 'supplements',
                'name' => 'Creatine Monohydrate',
                'slug' => 'creatine-monohydrate',
                'brand_name' => 'Clear Dose',
                'category_slug' => ShopCategory::Supplements,
                'swap_key' => 'creatine',
                'description' => 'Unflavored single-ingredient creatine monohydrate.',
                'free_from_tags' => ['Artificial sweeteners', 'Proprietary blends'],
                'made_with_tags' => ['Creatine monohydrate'],
                'ingredients_or_materials' => ['Creatine monohydrate'],
                'sort_order' => 60,
            ],
            [
                'guide' => 'kitchenware',
                'name' => 'Cast Iron Skillet',
                'slug' => 'cast-iron-skillet',
                'brand_name' => 'Hearth & Pan',
                'category_slug' => ShopCategory::Kitchenware,
                'swap_key' => 'cookware',
                'description' => 'Raw cast iron skillet with no synthetic non-stick coating.',
                'free_from_tags' => ['PTFE', 'PFOA'],
                'made_with_tags' => ['100% Cast Iron'],
                'ingredients_or_materials' => ['Cast iron'],
                'sort_order' => 70,
            ],
            [
                'guide' => 'kitchenware',
                'name' => 'Wooden Utensil Set',
                'slug' => 'wooden-utensil-set',
                'brand_name' => 'Hearth & Pan',
                'category_slug' => ShopCategory::Kitchenware,
                'swap_key' => 'wooden-utensils',
                'description' => 'Heat-safe wooden utensils with no nylon or melamine.',
                'free_from_tags' => ['Nylon', 'Melamine'],
                'made_with_tags' => ['Wood'],
                'ingredients_or_materials' => ['Wood'],
                'sort_order' => 72,
            ],
            [
                'guide' => 'kitchenware',
                'name' => 'Wood Bamboo Cutting Board',
                'slug' => 'wood-bamboo-cutting-board',
                'brand_name' => 'Hearth & Pan',
                'category_slug' => ShopCategory::Kitchenware,
                'swap_key' => 'cutting-board',
                'description' => 'Untreated wood and bamboo board that does not shed plastic.',
                'free_from_tags' => ['Plastic', 'Melamine'],
                'made_with_tags' => ['Wood', 'Bamboo'],
                'ingredients_or_materials' => ['Wood', 'Bamboo'],
                'sort_order' => 74,
            ],
            [
                'guide' => 'kitchenware',
                'name' => 'Stainless Steel Saucepan',
                'slug' => 'stainless-steel-saucepan',
                'brand_name' => 'Hearth & Pan',
                'category_slug' => ShopCategory::Kitchenware,
                'swap_key' => 'stainless-cookware',
                'description' => 'Tri-ply 18/10 stainless saucepan for everyday cooking.',
                'free_from_tags' => ['Non-stick coating', 'Aluminum core exposure'],
                'made_with_tags' => ['18/10 stainless steel'],
                'ingredients_or_materials' => ['18/10 stainless steel'],
                'sort_order' => 80,
            ],
            [
                'guide' => 'kitchenware',
                'name' => 'Borosilicate Glass Storage',
                'slug' => 'borosilicate-glass-storage',
                'brand_name' => 'Clear Keep',
                'category_slug' => ShopCategory::Kitchenware,
                'swap_key' => 'food-storage',
                'description' => 'Borosilicate glass containers with untreated lids for leftovers.',
                'free_from_tags' => ['BPA', 'Plastic'],
                'made_with_tags' => ['Borosilicate glass'],
                'ingredients_or_materials' => ['Borosilicate glass'],
                'sort_order' => 90,
            ],
            [
                'guide' => 'textiles',
                'name' => 'Organic Cotton Sheets',
                'slug' => 'organic-cotton-sheets',
                'brand_name' => 'Field Loom',
                'category_slug' => ShopCategory::Textiles,
                'swap_key' => 'bedding',
                'description' => '100% organic cotton sheets with no wrinkle-free finish.',
                'free_from_tags' => ['0% Polyester', 'Formaldehyde'],
                'made_with_tags' => ['100% organic cotton'],
                'ingredients_or_materials' => ['Organic cotton'],
                'sort_order' => 100,
            ],
            [
                'guide' => 'textiles',
                'name' => 'Linen Kitchen Towels',
                'slug' => 'linen-kitchen-towels',
                'brand_name' => 'Field Loom',
                'category_slug' => ShopCategory::Textiles,
                'swap_key' => 'kitchen-textiles',
                'description' => 'Pure linen towels for a plastic-free kitchen.',
                'free_from_tags' => ['0% Polyester', 'Synthetic dyes'],
                'made_with_tags' => ['100% linen'],
                'ingredients_or_materials' => ['Linen'],
                'sort_order' => 110,
            ],
            [
                'guide' => 'textiles',
                'name' => 'Wool Dryer Balls',
                'slug' => 'wool-dryer-balls',
                'brand_name' => 'Field Loom',
                'category_slug' => ShopCategory::Textiles,
                'swap_key' => 'laundry',
                'description' => '100% wool dryer balls as a replacement for dryer sheets.',
                'free_from_tags' => ['Fragrance', 'Polyester sheets'],
                'made_with_tags' => ['100% wool'],
                'ingredients_or_materials' => ['Wool'],
                'sort_order' => 120,
            ],
            [
                'guide' => 'beauty_scents',
                'name' => 'Beeswax Pillar Candle',
                'slug' => 'beeswax-pillar-candle',
                'brand_name' => 'Quiet Wick',
                'category_slug' => ShopCategory::BeautyScents,
                'swap_key' => 'candle',
                'description' => '100% beeswax candle with an unbleached cotton wick.',
                'free_from_tags' => ['No Paraffin', 'No Parfum'],
                'made_with_tags' => ['Beeswax', 'Cotton wick'],
                'ingredients_or_materials' => ['Beeswax', 'Cotton wick'],
                'sort_order' => 130,
            ],
            [
                'guide' => 'beauty_scents',
                'name' => 'Mineral Face Oil',
                'slug' => 'mineral-face-oil',
                'brand_name' => 'Quiet Wick',
                'category_slug' => ShopCategory::BeautyScents,
                'swap_key' => 'face-oil',
                'description' => 'Cold-pressed botanical face oil with a transparent INCI list.',
                'free_from_tags' => ['Parfum', 'Silicones'],
                'made_with_tags' => ['Jojoba oil', 'Rosehip oil'],
                'ingredients_or_materials' => ['Simmondsia Chinensis Seed Oil', 'Rosa Canina Fruit Oil'],
                'sort_order' => 140,
            ],
            [
                'guide' => 'beauty_scents',
                'name' => 'Mineral Sunscreen',
                'slug' => 'mineral-sunscreen',
                'brand_name' => 'Quiet Wick',
                'category_slug' => ShopCategory::BeautyScents,
                'swap_key' => 'sunscreen',
                'description' => 'Non-nano zinc sunscreen without chemical UV filters or fragrance.',
                'free_from_tags' => ['Oxybenzone', 'Parfum'],
                'made_with_tags' => ['Zinc oxide'],
                'ingredients_or_materials' => ['Zinc oxide', 'Jojoba oil'],
                'sort_order' => 150,
            ],
        ];

        foreach ($products as $definition) {
            $guide = $guides[$definition['guide']];

            $product = ShopProduct::query()->updateOrCreate(
                ['slug' => $definition['slug']],
                [
                    'shop_guide_id' => $guide->id,
                    'name' => $definition['name'],
                    'brand_name' => $definition['brand_name'],
                    'category_slug' => $definition['category_slug'],
                    'swap_key' => $definition['swap_key'],
                    'description' => $definition['description'],
                    'image_url' => '/images/shop/products/'.$definition['slug'].'.jpg',
                    'free_from_tags' => $definition['free_from_tags'],
                    'made_with_tags' => $definition['made_with_tags'],
                    'ingredients_or_materials' => $definition['ingredients_or_materials'],
                    'is_clean_pick' => true,
                    'is_active' => true,
                    'sort_order' => $definition['sort_order'],
                ],
            );

            $this->seedLinks($product);
        }
    }

    private function seedLinks(ShopProduct $product): void
    {
        $slug = $product->slug;

        $links = [
            [
                'network' => AffiliateNetwork::Iherb,
                'region_code' => ShopRegion::Global,
                'merchant_name' => 'iHerb',
                'affiliate_url' => 'https://example.com/iherb/'.$slug,
                'is_primary' => true,
            ],
            [
                'network' => AffiliateNetwork::AmazonOnelink,
                'region_code' => ShopRegion::Us,
                'merchant_name' => 'Amazon',
                'affiliate_url' => 'https://example.com/amazon-us/'.$slug,
                'is_primary' => true,
            ],
            [
                'network' => AffiliateNetwork::AmazonOnelink,
                'region_code' => ShopRegion::Uk,
                'merchant_name' => 'Amazon',
                'affiliate_url' => 'https://example.com/amazon-uk/'.$slug,
                'is_primary' => true,
            ],
            [
                'network' => AffiliateNetwork::Direct,
                'region_code' => ShopRegion::Eu,
                'merchant_name' => 'Direct Brand',
                'affiliate_url' => 'https://example.com/direct-eu/'.$slug,
                'is_primary' => true,
            ],
            [
                'network' => AffiliateNetwork::AmazonOnelink,
                'region_code' => ShopRegion::Ae,
                'merchant_name' => 'Amazon',
                'affiliate_url' => 'https://example.com/amazon-ae/'.$slug,
                'is_primary' => true,
            ],
            [
                'network' => AffiliateNetwork::AmazonOnelink,
                'region_code' => ShopRegion::Sa,
                'merchant_name' => 'Amazon',
                'affiliate_url' => 'https://example.com/amazon-sa/'.$slug,
                'is_primary' => true,
            ],
            [
                'network' => AffiliateNetwork::Direct,
                'region_code' => ShopRegion::Tr,
                'merchant_name' => 'Direct Brand',
                'affiliate_url' => 'https://example.com/direct-tr/'.$slug,
                'is_primary' => true,
            ],
        ];

        foreach ($links as $link) {
            ProductAffiliateLink::query()->updateOrCreate(
                [
                    'shop_product_id' => $product->id,
                    'region_code' => $link['region_code']->value,
                    'network' => $link['network']->value,
                ],
                [
                    'merchant_name' => $link['merchant_name'],
                    'affiliate_url' => $link['affiliate_url'],
                    'tracking_id' => 'placeholder',
                    'opens_external_browser' => true,
                    'is_primary' => $link['is_primary'],
                    'is_active' => true,
                ],
            );
        }
    }

    private function seedRules(): void
    {
        $rules = ToxicityRuleCatalog::definitions();
        $namesByDomain = [];

        foreach ($rules as $rule) {
            $namesByDomain[$rule['domain']->value][] = $rule['canonical_name'];
        }

        foreach ($namesByDomain as $domain => $names) {
            ToxicityRule::query()
                ->where('domain', $domain)
                ->whereNotIn('canonical_name', $names)
                ->delete();
        }

        foreach ($rules as $rule) {
            ToxicityRule::query()->updateOrCreate(
                [
                    'domain' => $rule['domain']->value,
                    'canonical_name' => $rule['canonical_name'],
                ],
                [
                    'aliases' => $rule['aliases'],
                    'code_or_identifier' => $rule['code'],
                    'verdict' => ToxicityVerdict::Avoid,
                    'severity_score' => 8,
                    'health_or_material_reason' => $rule['reason'],
                    'swap_key' => $rule['swap'],
                    'recommended_category_slug' => $rule['category'],
                    'alternative_tip' => 'Swap to a Meal Craft vetted pick in the same category.',
                    'is_active' => true,
                ],
            );
        }
    }
}
