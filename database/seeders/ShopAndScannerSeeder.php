<?php

namespace Database\Seeders;

use App\Enums\AffiliateNetwork;
use App\Enums\ShopCategory;
use App\Enums\ShopPillar;
use App\Enums\ShopRegion;
use App\Enums\ToxicityDomain;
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
        $definitions = [
            [
                'pillar' => ShopPillar::Ingredients,
                'slug' => 'whole-food-pantry-guide',
                'title' => 'Whole-Food Pantry Guide',
                'summary' => 'How Meal Craft chooses oils, salts, vinegars, spices, and pantry staples without industrial additives.',
                'content_markdown' => "## Whole-food pantry standard\n\nMeal Craft pantry picks stay close to the original plant or animal food. We look for single-ingredient oils in dark glass, unrefined salts, raw vinegars, and wild-caught fish packed in water or extra virgin olive oil.\n\nWe leave out hydrogenated fats, refined seed oils, refined sugar, gums, and commercial nut milks.\n",
                'comparison_matrix' => [
                    ['toxic' => 'Refined canola oil', 'safe' => 'Cold-pressed extra virgin olive oil', 'reason' => 'Unrefined oils keep their original fatty-acid profile.'],
                    ['toxic' => 'Table salt with anti-caking agents', 'safe' => 'Unrefined sea salt', 'reason' => 'A single-ingredient mineral salt needs no flow agents.'],
                ],
            ],
            [
                'pillar' => ShopPillar::Supplements,
                'slug' => 'clean-supplements-guide',
                'title' => 'Clean Supplements Guide',
                'summary' => 'Bioavailable vitamins and minerals without synthetic fillers, dyes, or proprietary blends.',
                'content_markdown' => "## Clean supplement standard\n\nWe prefer methylated B vitamins, magnesium glycinate, and oil-suspended D3 with K2. Labels should list exact dosages.\n\nWe leave out folic acid, cyanocobalamin, magnesium oxide, magnesium stearate, titanium dioxide, and proprietary blends.\n",
                'comparison_matrix' => [
                    ['toxic' => 'Folic acid', 'safe' => 'Methylfolate', 'reason' => 'The methylated form is the body-ready folate.'],
                    ['toxic' => 'Magnesium oxide', 'safe' => 'Magnesium glycinate', 'reason' => 'Glycinate is gentler and more absorbable.'],
                ],
            ],
            [
                'pillar' => ShopPillar::Kitchenware,
                'slug' => 'non-toxic-kitchen-tools-guide',
                'title' => 'Non-Toxic Kitchen Tools Guide',
                'summary' => 'Cookware and food-contact materials that stay inert under heat, acid, and daily washing.',
                'content_markdown' => "## Kitchenware standard\n\nApproved surfaces include raw or enameled cast iron, 18/10 stainless steel, carbon steel, borosilicate glass, and untreated hardwood.\n\nWe leave out PTFE non-stick, unspecified coatings, plastic boards, PVC, polystyrene, and melamine.\n",
                'comparison_matrix' => [
                    ['toxic' => 'PTFE non-stick pan', 'safe' => 'Cast iron skillet', 'reason' => 'Cast iron has no fluoropolymer coating to degrade.'],
                    ['toxic' => 'Plastic cutting board', 'safe' => 'Untreated hardwood board', 'reason' => 'Wood does not shed microplastics into food.'],
                ],
            ],
            [
                'pillar' => ShopPillar::Textiles,
                'slug' => 'synthetic-free-fabric-guide',
                'title' => 'Synthetic-Free Fabric Guide',
                'summary' => 'Natural fibers and fragrance-free laundry care without polyester blends or PFAS finishes.',
                'content_markdown' => "## Textile standard\n\nChoose 100% organic cotton, linen, hemp, merino, or closed-loop Tencel. Laundry products should be enzyme-free and fragrance-free.\n\nWe leave out polyester, nylon, acrylic, elastane blends, wrinkle-free finishes, and scented pods.\n",
                'comparison_matrix' => [
                    ['toxic' => 'Polyester bedding', 'safe' => 'Organic cotton sheets', 'reason' => 'Natural fibers avoid plastic microfiber shedding.'],
                    ['toxic' => 'Scented laundry pods', 'safe' => 'Fragrance-free detergent', 'reason' => 'Unspecified fragrance can hide phthalates.'],
                ],
            ],
            [
                'pillar' => ShopPillar::BeautyScents,
                'slug' => 'clean-candles-inci-decoder',
                'title' => 'Clean Candles & INCI Decoder',
                'summary' => 'How to read cosmetic INCI lists and choose candles made with plant or beeswax and cotton wicks.',
                'content_markdown' => "## Beauty and scent standard\n\nLook for transparent INCI lists, cold-pressed botanical oils, mineral pigments, and beeswax or coconut-wax candles with cotton or wood wicks.\n\nWe leave out paraffin, unspecified Parfum, phthalates, parabens, PEGs, talc, silicones, and PFAS waterproof makeup.\n",
                'comparison_matrix' => [
                    ['toxic' => 'Paraffin candle with Parfum', 'safe' => 'Beeswax candle with essential oils', 'reason' => 'Beeswax and steam-distilled oils keep the burn simple.'],
                    ['toxic' => 'Parfum on a cosmetic label', 'safe' => 'Named essential oil on the INCI list', 'reason' => 'Named botanicals can be evaluated; Parfum cannot.'],
                ],
            ],
        ];

        $guides = [];

        foreach ($definitions as $definition) {
            $guides[$definition['pillar']->value] = ShopGuide::query()->updateOrCreate(
                ['slug' => $definition['slug']],
                [
                    'title' => $definition['title'],
                    'pillar' => $definition['pillar'],
                    'summary' => $definition['summary'],
                    'content_markdown' => $definition['content_markdown'],
                    'hero_image_url' => null,
                    'comparison_matrix' => $definition['comparison_matrix'],
                    'is_published' => true,
                    'published_at' => now(),
                ],
            );
        }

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
                    'image_url' => null,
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
        $rules = [
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Canola oil', 'aliases' => ['rapeseed oil', 'vegetable oil'], 'code' => null, 'reason' => 'Refined industrial seed oils are outside the Meal Craft pantry standard.', 'swap' => 'olive-oil', 'category' => 'ingredients'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Hydrogenated oil', 'aliases' => ['partially hydrogenated oil', 'shortening'], 'code' => null, 'reason' => 'Hydrogenated fats are banned from the whole-food pantry.', 'swap' => 'olive-oil', 'category' => 'ingredients'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'High fructose corn syrup', 'aliases' => ['hfcs', 'corn syrup'], 'code' => null, 'reason' => 'Refined sugars are excluded from Meal Craft ingredients.', 'swap' => 'olive-oil', 'category' => 'ingredients'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Sunflower lecithin', 'aliases' => ['soy lecithin', 'lecithin'], 'code' => 'E322', 'reason' => 'Emulsifiers such as lecithin are not allowed in pantry picks.', 'swap' => 'olive-oil', 'category' => 'ingredients'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Carrageenan', 'aliases' => ['irish moss extract'], 'code' => 'E407', 'reason' => 'Gums and thickeners fail the whole-food ingredient standard.', 'swap' => 'sardines', 'category' => 'ingredients'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Folic acid', 'aliases' => ['pteroylmonoglutamic acid'], 'code' => null, 'reason' => 'Synthetic folic acid is not the preferred folate form.', 'swap' => 'b12', 'category' => 'supplements'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Cyanocobalamin', 'aliases' => ['cyanocobalamin b12'], 'code' => null, 'reason' => 'Cyanocobalamin is a synthetic B12 form.', 'swap' => 'b12', 'category' => 'supplements'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Magnesium oxide', 'aliases' => ['mag oxide'], 'code' => null, 'reason' => 'Magnesium oxide is poorly absorbed compared with glycinate.', 'swap' => 'magnesium', 'category' => 'supplements'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Magnesium stearate', 'aliases' => ['stearic acid magnesium'], 'code' => null, 'reason' => 'Flow agents are excluded from clean supplements.', 'swap' => 'magnesium', 'category' => 'supplements'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Titanium dioxide', 'aliases' => ['ci 77891'], 'code' => 'E171', 'reason' => 'Titanium dioxide is a banned colorant in Meal Craft supplements.', 'swap' => 'creatine', 'category' => 'supplements'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Silicon dioxide', 'aliases' => ['silica', 'synthetic silicon dioxide'], 'code' => 'E551', 'reason' => 'Synthetic silicon dioxide is a banned anti-caking additive.', 'swap' => 'sea-salt', 'category' => 'ingredients'],
            ['domain' => ToxicityDomain::FoodSupplements, 'canonical_name' => 'Aspartame', 'aliases' => ['nutrasweet'], 'code' => 'E951', 'reason' => 'Artificial sweeteners are excluded from food and supplements.', 'swap' => 'creatine', 'category' => 'supplements'],
            ['domain' => ToxicityDomain::PackagingCookware, 'canonical_name' => 'PTFE', 'aliases' => ['teflon', 'polytetrafluoroethylene'], 'code' => 'PTFE', 'reason' => 'PTFE non-stick coatings can degrade under high heat.', 'swap' => 'cookware', 'category' => 'kitchenware'],
            ['domain' => ToxicityDomain::PackagingCookware, 'canonical_name' => 'PFOA', 'aliases' => ['pfos', 'c8'], 'code' => 'PFOA', 'reason' => 'PFOA and PFOS are persistent fluorinated chemicals.', 'swap' => 'cookware', 'category' => 'kitchenware'],
            ['domain' => ToxicityDomain::PackagingCookware, 'canonical_name' => 'PVC', 'aliases' => ['polyvinyl chloride', 'vinyl'], 'code' => '#3', 'reason' => 'PVC resin code #3 is not approved for food contact.', 'swap' => 'food-storage', 'category' => 'kitchenware'],
            ['domain' => ToxicityDomain::PackagingCookware, 'canonical_name' => 'Polystyrene', 'aliases' => ['styrofoam'], 'code' => '#6', 'reason' => 'Polystyrene resin code #6 is banned for food contact.', 'swap' => 'food-storage', 'category' => 'kitchenware'],
            ['domain' => ToxicityDomain::PackagingCookware, 'canonical_name' => 'Polycarbonate', 'aliases' => ['bpa plastic'], 'code' => '#7', 'reason' => 'Polycarbonate resin code #7 can leach BPA.', 'swap' => 'food-storage', 'category' => 'kitchenware'],
            ['domain' => ToxicityDomain::PackagingCookware, 'canonical_name' => 'Melamine', 'aliases' => ['melamine resin'], 'code' => null, 'reason' => 'Melamine can migrate into hot or acidic food.', 'swap' => 'stainless-cookware', 'category' => 'kitchenware'],
            ['domain' => ToxicityDomain::ClothingTextiles, 'canonical_name' => 'Polyester', 'aliases' => ['pet fiber', 'polyethylene terephthalate'], 'code' => null, 'reason' => 'Polyester is a plastic fiber that sheds microplastics.', 'swap' => 'bedding', 'category' => 'textiles'],
            ['domain' => ToxicityDomain::ClothingTextiles, 'canonical_name' => 'Nylon', 'aliases' => ['polyamide', 'nylon 6'], 'code' => null, 'reason' => 'Nylon and polyamide are synthetic plastic fibers.', 'swap' => 'kitchen-textiles', 'category' => 'textiles'],
            ['domain' => ToxicityDomain::ClothingTextiles, 'canonical_name' => 'Elastane', 'aliases' => ['spandex', 'lycra'], 'code' => null, 'reason' => 'Elastane blends fail the synthetic-free textile standard.', 'swap' => 'bedding', 'category' => 'textiles'],
            ['domain' => ToxicityDomain::ClothingTextiles, 'canonical_name' => 'Wrinkle-free finish', 'aliases' => ['permanent press', 'formaldehyde finish'], 'code' => null, 'reason' => 'Wrinkle-free finishes often use formaldehyde resins.', 'swap' => 'bedding', 'category' => 'textiles'],
            ['domain' => ToxicityDomain::BeautyScents, 'canonical_name' => 'Paraffin', 'aliases' => ['paraffin wax', 'petroleum wax'], 'code' => null, 'reason' => 'Paraffin is a petroleum wax excluded from clean candles.', 'swap' => 'candle', 'category' => 'beauty_scents'],
            ['domain' => ToxicityDomain::BeautyScents, 'canonical_name' => 'Parfum', 'aliases' => ['fragrance', 'parfum/fragrance'], 'code' => null, 'reason' => 'Unspecified Parfum can hide phthalates and synthetic scent chemicals.', 'swap' => 'face-oil', 'category' => 'beauty_scents'],
            ['domain' => ToxicityDomain::BeautyScents, 'canonical_name' => 'Methylparaben', 'aliases' => ['propylparaben', 'paraben'], 'code' => null, 'reason' => 'Parabens are banned preservatives in Meal Craft cosmetics.', 'swap' => 'sunscreen', 'category' => 'beauty_scents'],
        ];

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
