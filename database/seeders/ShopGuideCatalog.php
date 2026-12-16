<?php

namespace Database\Seeders;

use App\Enums\ShopPillar;

class ShopGuideCatalog
{
    /**
     * @return list<array{
     *     pillar: ShopPillar,
     *     slug: string,
     *     title: string,
     *     summary: string,
     *     hero_image_url: string,
     *     reading_time_minutes: int,
     *     content_markdown: string,
     *     comparison_matrix: list<array{toxic: string, safe: string, reason: string}>,
     *     label_reading: array{avoid: string, look_for: string, scanner_tip: string}
     * }>
     */
    public static function definitions(): array
    {
        return [
            self::pantry(),
            self::supplements(),
            self::kitchenware(),
            self::textiles(),
            self::beautyScents(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function pantry(): array
    {
        $matrix = [
            ['toxic' => 'Canola, soybean, corn, cottonseed, or generic vegetable oil', 'safe' => 'Cold-pressed extra virgin olive oil in dark glass', 'reason' => 'Refined seed oils are industrially extracted and sit outside the whole-food pantry.'],
            ['toxic' => 'Hydrogenated fat, shortening, or palm and palm-kernel oil', 'safe' => 'Unrefined olive oil for everyday cooking', 'reason' => 'Hydrogenated and palm fats are processed shelf-stable oils rather than whole-food fats.'],
            ['toxic' => 'Refined sugar, high-fructose corn syrup, or invert syrup', 'safe' => 'Unsweetened pantry staples and whole fruit', 'reason' => 'Refined sugars and syrups are excluded from Meal Craft ingredients.'],
            ['toxic' => 'Maltodextrin or dextrose', 'safe' => 'Single-ingredient foods with no filler sugars', 'reason' => 'These refined carbohydrate fillers hide sweetness and bulk in packaged foods.'],
            ['toxic' => 'Aspartame, sucralose, stevia extracts, or sugar alcohols', 'safe' => 'Unsweetened foods with no intensive sweeteners', 'reason' => 'Artificial and intensive sweeteners, including steviol glycosides, are excluded.'],
            ['toxic' => 'Tartrazine, Red 40, caramel color, or titanium dioxide', 'safe' => 'Naturally colored whole foods', 'reason' => 'Synthetic dyes, caramel color, and titanium dioxide fail the food standard.'],
            ['toxic' => 'Sorbates, benzoates, sulfites, nitrates, BHA, BHT, or TBHQ', 'safe' => 'Wild fish packed in olive oil or water, with salt only', 'reason' => 'Chemical preservatives and synthetic antioxidants are excluded from the pantry.'],
            ['toxic' => 'Soy lecithin, mono- and diglycerides, polysorbates, or PGPR', 'safe' => 'Whole foods that do not need industrial emulsifiers', 'reason' => 'Emulsifiers are not allowed in Meal Craft pantry picks.'],
            ['toxic' => 'Carrageenan, xanthan, guar, cellulose gum, or modified starch', 'safe' => 'Naturally thick whole foods with no gums or fillers', 'reason' => 'Gums, thickeners, and modified starches fail the whole-food ingredient standard.'],
            ['toxic' => 'MSG, unspecified natural flavors, anti-caking agents, or wheat-family grains', 'safe' => 'Named spices, unrefined sea salt, and gluten-free whole foods', 'reason' => 'Flavor enhancers, flow agents, dough conditioners, and gluten grains are flagged by the scanner.'],
        ];

        return [
            'pillar' => ShopPillar::Ingredients,
            'slug' => 'whole-food-pantry-guide',
            'title' => 'Whole-Food Pantry Guide',
            'summary' => 'How Meal Craft chooses oils, salts, vinegars, spices, and pantry staples without industrial additives.',
            'hero_image_url' => '/images/shop/guides/whole-food-pantry-guide.jpg',
            'reading_time_minutes' => 8,
            'comparison_matrix' => $matrix,
            'label_reading' => [
                'avoid' => 'Refined seed oils, hydrogenated fats, refined sugars, synthetic dyes, gums, emulsifiers, chemical preservatives, and unspecified flavors.',
                'look_for' => 'A short ingredient list: named oils in dark glass, unrefined salt, raw vinegar, wild fish in olive oil, and spices you can pronounce.',
                'scanner_tip' => 'Photograph the full ingredient panel or type the barcode. The scanner flags E-numbers, aliases, and non-English additive names against The Meal Craft Standard.',
            ],
            'content_markdown' => self::content(
                [
                    'A Meal Craft pantry stays close to the original plant, mineral, or animal food. The oils, salts, vinegars, spices, and tinned fish we recommend should still look like the harvest: extra virgin olive oil pressed from olives, unrefined sea salt with no flow agents, raw vinegar that has not been stripped for shelf life, and wild-caught sardines packed in water or extra virgin olive oil.',
                    'Industrial processing is where the pantry drifts. Refined seed oils, hydrogenated fats, palm fractions, maltodextrin, caramel color, emulsifiers, gums, and chemical preservatives exist to keep a factory product cheap, pale, and shelf-stable. They do not belong in a whole-food kitchen, even when the front of the pack says natural or heart-healthy.',
                    'Read the ingredient list before the marketing copy. If a staple needs a paragraph of additives to stay pourable, colored, or sweet, it is not a Meal Craft pantry pick. Prefer single-ingredient foods, then use The Meal Craft Standard table below for the swaps that cover every pantry rule the scanner flags.',
                ],
                [
                    'Skip any oil that is refined, bleached, deodorized, hydrogenated, or listed only as vegetable oil, canola, soybean, corn, cottonseed, or palm.',
                    'Reject refined sugars, syrups, maltodextrin, intensive sweeteners, synthetic dyes, caramel color, titanium dioxide, gums, emulsifiers, and chemical preservatives.',
                    'Choose named whole foods: extra virgin olive oil, unrefined sea salt, raw vinegar, wild fish in olive oil or water, and spices without anti-caking agents or unspecified flavors.',
                ],
                $matrix,
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function supplements(): array
    {
        $matrix = [
            ['toxic' => 'Folic acid', 'safe' => 'Methylfolate', 'reason' => 'Synthetic folic acid is not the preferred, body-ready folate form.'],
            ['toxic' => 'Cyanocobalamin', 'safe' => 'Methylcobalamin', 'reason' => 'Cyanocobalamin is a synthetic B12 form; Meal Craft prefers methylcobalamin.'],
            ['toxic' => 'Magnesium oxide', 'safe' => 'Magnesium glycinate', 'reason' => 'Oxide is poorly absorbed compared with glycinate.'],
            ['toxic' => 'Magnesium stearate or unspecified flow agents', 'safe' => 'A vegetable capsule with a fully disclosed dose', 'reason' => 'Flow agents and hidden excipients are excluded from clean supplements.'],
            ['toxic' => 'Titanium dioxide in tablets, powders, or gummies', 'safe' => 'Uncoated or naturally colored capsules', 'reason' => 'Titanium dioxide is a synthetic whitener excluded from foods and supplements.'],
            ['toxic' => 'Proprietary blends with no milligram amounts', 'safe' => 'Exact dosages listed for every active ingredient', 'reason' => 'A clean label names the form and the dose, not a marketing blend.'],
            ['toxic' => 'Sucralose, aspartame, or sugar alcohols in powders', 'safe' => 'Unflavored single-ingredient creatine or minerals', 'reason' => 'Artificial and intensive sweeteners are excluded from food and supplements.'],
            ['toxic' => 'FD&C dyes in gummies or chewables', 'safe' => 'Capsules or unflavored powders', 'reason' => 'Synthetic dyes are excluded from Meal Craft foods and supplements.'],
            ['toxic' => 'Soy lecithin or vegetable oil fillers', 'safe' => 'The active nutrient with as few excipients as possible', 'reason' => 'Emulsifiers and refined seed-oil fillers fail the clean-supplement standard.'],
            ['toxic' => 'Artificial flavors or unspecified natural flavors', 'safe' => 'Unflavored formulas, or a named whole-food flavor', 'reason' => 'Unspecified flavorings are excluded even when the bottle is sold as a supplement.'],
        ];

        return [
            'pillar' => ShopPillar::Supplements,
            'slug' => 'clean-supplements-guide',
            'title' => 'Clean Supplements Guide',
            'summary' => 'Bioavailable vitamins and minerals without synthetic fillers, dyes, or proprietary blends.',
            'hero_image_url' => '/images/shop/guides/clean-supplements-guide.jpg',
            'reading_time_minutes' => 7,
            'comparison_matrix' => $matrix,
            'label_reading' => [
                'avoid' => 'Folic acid, cyanocobalamin, magnesium oxide, magnesium stearate, titanium dioxide, proprietary blends, dyes, and sweetened powders.',
                'look_for' => 'Methylated B vitamins, magnesium glycinate, oil-suspended D3 with K2, and a Supplement Facts panel that lists every milligram.',
                'scanner_tip' => 'Scan the Supplement Facts and Other Ingredients lines together. Hidden fillers often sit in the small print under the dose table.',
            ],
            'content_markdown' => self::content(
                [
                    'A clean supplement is defined by form and disclosure, not by a pretty bottle. Meal Craft looks for methylated B vitamins, magnesium glycinate, and oil-suspended vitamin D3 with K2, with every active ingredient named and dosed. The capsule or powder should exist to deliver the nutrient, not a list of flow agents, dyes, and sweeteners.',
                    'The most common compromises sit in the Other Ingredients line. Folic acid and cyanocobalamin are cheaper synthetic forms. Magnesium oxide is poorly absorbed. Magnesium stearate, silicon dioxide, titanium dioxide, soy lecithin, and proprietary blends make a formula easier to manufacture while making the label harder to trust.',
                    'If a powder needs sucralose, a gummy needs Red 40, or a blend hides the dose, it fails the standard. Use the table below as the full Avoid versus Choose map for every supplement rule in The Meal Craft Standard, then shop the disclosed picks at the bottom of this guide.',
                ],
                [
                    'Turn the bottle over and read Other Ingredients before Supplement Facts marketing claims.',
                    'Reject folic acid, cyanocobalamin, magnesium oxide, magnesium stearate, titanium dioxide, dyes, sweeteners, and proprietary blends.',
                    'Choose methylfolate, methylcobalamin, magnesium glycinate, and formulas that print exact milligram amounts.',
                ],
                $matrix,
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function kitchenware(): array
    {
        $matrix = [
            ['toxic' => 'PTFE or Teflon non-stick pans', 'safe' => 'Raw or enameled cast iron', 'reason' => 'PTFE coatings can degrade under high heat and have no place on a Meal Craft stove.'],
            ['toxic' => 'PFOA, PFOS, or other PFAS non-stick claims', 'safe' => 'Carbon steel or cast iron that seasons with use', 'reason' => 'Persistent fluorinated chemicals are excluded even when a pan is sold as newer-generation non-stick.'],
            ['toxic' => 'Unspecified ceramic or stone non-stick coatings', 'safe' => '18/10 stainless steel for everyday saucepans', 'reason' => 'If the coating chemistry is unnamed, Meal Craft treats the pan as unapproved food-contact material.'],
            ['toxic' => 'Plastic cutting boards', 'safe' => 'Untreated hardwood or bamboo boards', 'reason' => 'Plastic boards shed microplastics into food as the surface is scored.'],
            ['toxic' => 'PVC, resin code #3, plastic wrap in direct heat', 'safe' => 'Borosilicate glass storage', 'reason' => 'PVC is not approved for Meal Craft food contact.'],
            ['toxic' => 'Polystyrene, resin code #6, foam takeaway trays', 'safe' => 'Glass containers for leftovers and packing', 'reason' => 'Polystyrene is banned for food contact in the Meal Craft standard.'],
            ['toxic' => 'Polycarbonate, resin code #7, cloudy plastic bottles', 'safe' => 'Glass bottles and jars', 'reason' => 'Polycarbonate can leach BPA into food and drink.'],
            ['toxic' => 'Melamine plates, bowls, or utensils', 'safe' => 'Stainless steel, glass, or wood serving pieces', 'reason' => 'Melamine can migrate into hot or acidic food.'],
            ['toxic' => 'Nylon or plastic spatulas that scar and melt', 'safe' => 'Heat-safe wooden utensil sets', 'reason' => 'Wood tools do not shed plastic into a hot pan.'],
            ['toxic' => 'Black plastic takeaway or scratched non-stick bakeware', 'safe' => 'Glass, stainless, or cast iron for baking and storage', 'reason' => 'Damaged plastics and mystery coatings are not inert under heat, fat, and acid.'],
        ];

        return [
            'pillar' => ShopPillar::Kitchenware,
            'slug' => 'non-plastic-kitchenware-guide',
            'title' => 'Non-Toxic Kitchen Tools Guide',
            'summary' => 'PFAS-free cookware and food-contact materials that stay inert under heat, acid, and daily washing, including stainless steel, cast iron, carbon steel, glass, and wood.',
            'hero_image_url' => '/images/shop/guides/non-plastic-kitchenware-guide.jpg',
            'reading_time_minutes' => 8,
            'comparison_matrix' => $matrix,
            'label_reading' => [
                'avoid' => 'PTFE, PFOA and other PFAS, unnamed non-stick coatings, plastic boards, PVC, polystyrene, polycarbonate, melamine, and nylon utensils.',
                'look_for' => 'Named inert materials: cast iron, carbon steel, 18/10 stainless steel, borosilicate glass, and untreated hardwood or bamboo.',
                'scanner_tip' => 'Scan packaging resin codes and cookware boxes. #3, #6, and #7 plastics, plus PTFE or Teflon, should fail immediately.',
            ],
            'content_markdown' => self::content(
                [
                    'Non-toxic kitchenware is defined by what touches heat, fat, and acid. Meal Craft approves surfaces that stay inert: raw or enameled cast iron, 18/10 stainless steel, carbon steel, borosilicate glass, and untreated hardwood. These materials can be seasoned, scrubbed, and used for years without a fluoropolymer film wearing into dinner.',
                    'The failures are equally specific. PTFE and other PFAS non-stick coatings can degrade under high heat. Plastic boards, PVC, polystyrene, polycarbonate, and melamine can shed or leach into food. Nylon utensils scar, melt, and leave residue in a hot pan. A coating sold only as ceramic, granite, or diamond still fails if the chemistry is unnamed.',
                    'Read the material, not the lifestyle photograph on the box. If the piece is plastic, coated with an unspecified film, or marked with resin codes #3, #6, or #7, leave it. The table below covers every cookware and food-contact rule in The Meal Craft Standard.',
                ],
                [
                    'Find the material statement: cast iron, stainless, glass, wood, or a named coating chemistry.',
                    'Reject PTFE, Teflon, PFAS, PFOA, PVC, polystyrene, polycarbonate, melamine, plastic boards, and nylon tools.',
                    'Choose pieces you can identify by touch and weight: iron, steel, glass, and untreated wood.',
                ],
                $matrix,
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function textiles(): array
    {
        $matrix = [
            ['toxic' => 'Polyester bedding or clothing', 'safe' => '100% organic cotton sheets', 'reason' => 'Polyester is a plastic fiber that sheds microplastics in the wash and against skin overnight.'],
            ['toxic' => 'Nylon or polyamide kitchen cloths', 'safe' => 'Pure linen kitchen towels', 'reason' => 'Nylon and polyamide are synthetic plastic fibers.'],
            ['toxic' => 'Elastane, spandex, or Lycra blends', 'safe' => 'Unstretched natural-fiber bedding and towels', 'reason' => 'Elastane blends fail the synthetic-free textile standard even at a few percent.'],
            ['toxic' => 'Acrylic throws and fleece', 'safe' => 'Wool, cotton, or linen layers', 'reason' => 'Acrylic is a petroleum fiber that sheds heavily in laundry.'],
            ['toxic' => 'Wrinkle-free, permanent-press, or formaldehyde finishes', 'safe' => 'Unfinished organic cotton that softens with washing', 'reason' => 'Wrinkle-free finishes often use formaldehyde resins.'],
            ['toxic' => 'Stain-resistant or waterproof PFAS finishes', 'safe' => 'Untreated natural fibers you can wash clean', 'reason' => 'PFAS textile finishes add persistent chemistry to fabric that sits on skin and food surfaces.'],
            ['toxic' => 'Scented laundry pods or unspecified fragrance detergent', 'safe' => 'Fragrance-free, enzyme-conscious laundry soap', 'reason' => 'Unspecified fragrance can hide phthalates and leave scent on bedding.'],
            ['toxic' => 'Polyester dryer sheets', 'safe' => '100% wool dryer balls', 'reason' => 'Dryer sheets coat fabric with fragrance and a synthetic film.'],
            ['toxic' => 'Cotton-rich blends that hide polyester', 'safe' => 'Fiber content that reads 100% cotton, linen, hemp, or wool', 'reason' => 'A blend is still a synthetic textile if plastic fiber is present.'],
            ['toxic' => 'Optical brighteners and heavy synthetic dyes', 'safe' => 'Undyed or naturally finished linen and cotton', 'reason' => 'Meal Craft prefers fibers that do not need fluorescent whiteners to look clean.'],
        ];

        return [
            'pillar' => ShopPillar::Textiles,
            'slug' => 'synthetic-free-textiles-guide',
            'title' => 'Synthetic-Free Fabric Guide',
            'summary' => 'Natural fibers and fragrance-free laundry care without polyester blends or PFAS finishes.',
            'hero_image_url' => '/images/shop/guides/synthetic-free-textiles-guide.jpg',
            'reading_time_minutes' => 7,
            'comparison_matrix' => $matrix,
            'label_reading' => [
                'avoid' => 'Polyester, nylon, acrylic, elastane, wrinkle-free finishes, PFAS stain treatments, scented pods, and dryer sheets.',
                'look_for' => 'A fiber label that reads 100% organic cotton, linen, hemp, merino, or closed-loop Tencel, plus fragrance-free laundry care.',
                'scanner_tip' => 'Photograph the fiber-content tag inside the garment or sheet set. Blends and finish claims matter as much as the fabric name on the package.',
            ],
            'content_markdown' => self::content(
                [
                    'Synthetic-free textiles start with the fiber label, not the color story. Meal Craft looks for 100% organic cotton, linen, hemp, merino, or closed-loop Tencel in bedding, towels, and the cloths that touch food. Those fibers breathe, wash clean, and do not shed plastic microfiber into water or onto skin.',
                    'Polyester, nylon, acrylic, and elastane are petroleum fibers. They appear in “cotton-rich” blends, stretch sheets, fleece, and cheap kitchen cloths. Wrinkle-free and stain-resistant finishes add formaldehyde resins or PFAS chemistry. Laundry then coats the cloth again: scented pods and polyester dryer sheets leave fragrance and film on the same fabric you sleep in.',
                    'Turn the product inside out and read the sewn-in tag. If the fiber is not 100% natural, or the finish promises wrinkle-free, stain-proof, or lasting scent, it fails the standard. The table below covers every textile rule in The Meal Craft Standard.',
                ],
                [
                    'Read the fiber-content tag, including small percentages of elastane or polyester.',
                    'Reject wrinkle-free, permanent-press, stain-resistant, waterproof, and scented finishes.',
                    'Choose 100% natural fibers and fragrance-free laundry, with wool dryer balls instead of dryer sheets.',
                ],
                $matrix,
            ),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function beautyScents(): array
    {
        $matrix = [
            ['toxic' => 'Paraffin or petroleum wax candles', 'safe' => '100% beeswax or plant-wax candles', 'reason' => 'Paraffin is a petroleum wax excluded from clean candles.'],
            ['toxic' => 'Parfum or Fragrance on a cosmetic or candle label', 'safe' => 'A named essential oil, or an unscented formula', 'reason' => 'Unspecified Parfum can hide phthalates and synthetic scent chemicals.'],
            ['toxic' => 'Phthalates listed as solvents or hidden inside fragrance', 'safe' => 'Phthalate-free formulas with a full INCI list', 'reason' => 'Phthalates are used to make scent last and are excluded from Meal Craft beauty and home scent.'],
            ['toxic' => 'Methylparaben, propylparaben, or other parabens', 'safe' => 'Preservative systems named in full, or anhydrous oils', 'reason' => 'Parabens are banned preservatives in Meal Craft cosmetics.'],
            ['toxic' => 'PEG compounds and ethoxylated emulsifiers', 'safe' => 'Simple oil, wax, and mineral formulas', 'reason' => 'PEGs are synthetic processing aids excluded from clean beauty.'],
            ['toxic' => 'Talc in powders or cosmetics', 'safe' => 'Mineral pigments without talc', 'reason' => 'Talc is excluded from Meal Craft cosmetics and body powders.'],
            ['toxic' => 'Dimethicone and other silicones', 'safe' => 'Cold-pressed botanical face oils', 'reason' => 'Silicones create a synthetic film instead of a transparent botanical formula.'],
            ['toxic' => 'Oxybenzone and other chemical UV filters', 'safe' => 'Non-nano zinc oxide sunscreen', 'reason' => 'Chemical UV filters fail the clean sunscreen standard.'],
            ['toxic' => 'PFAS waterproof makeup or long-wear coatings', 'safe' => 'Mineral pigments with no forever-chemical film', 'reason' => 'PFAS waterproof claims add persistent fluorinated chemistry to cosmetics.'],
            ['toxic' => 'Metal-core wicks or synthetic fragrance oils in candles', 'safe' => 'Cotton or wood wicks with steam-distilled essential oils', 'reason' => 'A clean burn needs a simple wick and a scent source you can name.'],
        ];

        return [
            'pillar' => ShopPillar::BeautyScents,
            'slug' => 'clean-candles-inci-decoder',
            'title' => 'Clean Candles & INCI Decoder',
            'summary' => 'How to read cosmetic INCI lists and choose candles made with plant or beeswax and cotton wicks.',
            'hero_image_url' => '/images/shop/guides/clean-candles-inci-decoder.jpg',
            'reading_time_minutes' => 8,
            'comparison_matrix' => $matrix,
            'label_reading' => [
                'avoid' => 'Paraffin, Parfum, phthalates, parabens, PEGs, talc, silicones, chemical UV filters, PFAS makeup, and metal-core wicks.',
                'look_for' => 'Beeswax or coconut wax, cotton or wood wicks, cold-pressed oils, mineral pigments, non-nano zinc, and every INCI name spelled out.',
                'scanner_tip' => 'Scan the INCI list or candle ingredients. If the only scent word is Parfum or Fragrance, the formula is not transparent enough to approve.',
            ],
            'content_markdown' => self::content(
                [
                    'INCI decoding is a language skill. Cosmetic labels list ingredients by their International Nomenclature of Cosmetic Ingredients names, usually from highest to lowest concentration. Meal Craft looks for a transparent list: cold-pressed botanical oils, mineral pigments, non-nano zinc oxide, and candles poured from beeswax or plant wax with a cotton or wood wick.',
                    'The words to distrust are the ones that hide a blend. Parfum or Fragrance can stand in for dozens of synthetic aroma chemicals and phthalate solvents. Paraffin is petroleum wax. Parabens, PEGs, talc, silicones, chemical UV filters, and PFAS waterproof films are common in conventional beauty and still fail this standard even when the jar looks botanical.',
                    'Read candles with the same discipline as face oil. The wax, wick, and scent source should all be named. If a candle lists paraffin, fragrance oil, or a metal-core wick, leave it. The table below is the full Avoid versus Choose map for every beauty and home-scent rule in The Meal Craft Standard.',
                ],
                [
                    'Read the INCI or candle ingredient list from top to bottom and look up any word that is not a plant, mineral, or wax you recognize.',
                    'Reject paraffin, Parfum, phthalates, parabens, PEGs, talc, silicones, chemical sunscreens, PFAS makeup, and metal-core wicks.',
                    'Choose beeswax or plant wax, cotton or wood wicks, named essential oils, and mineral formulas with zinc oxide.',
                ],
                $matrix,
            ),
        ];
    }

    /**
     * @param  list<string>  $paragraphs
     * @param  list<string>  $checklist
     * @param  list<array{toxic: string, safe: string, reason: string}>  $matrix
     */
    private static function content(array $paragraphs, array $checklist, array $matrix): string
    {
        $overview = implode("\n\n", $paragraphs);
        $bullets = implode("\n", array_map(
            fn (string $item): string => '- '.$item,
            $checklist,
        ));
        $rows = implode("\n", array_map(
            fn (array $row): string => '| '.$row['toxic'].' | '.$row['safe'].' | '.$row['reason'].' |',
            $matrix,
        ));

        return <<<MARKDOWN
## Editorial overview

{$overview}

## Label-Reading Checklist

{$bullets}

| Avoid | Choose | Why |
| --- | --- | --- |
{$rows}
MARKDOWN;
    }
}
