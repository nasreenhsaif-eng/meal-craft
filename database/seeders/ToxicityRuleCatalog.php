<?php

namespace Database\Seeders;

use App\Enums\ToxicityDomain;

class ToxicityRuleCatalog
{
    private const OIL_REASON = 'Hydrogenated and industrial seed oils are outside the Meal Craft pantry standard.';

    private const SUGAR_REASON = 'Refined sugars and syrups are excluded from Meal Craft ingredients.';

    private const SWEETENER_REASON = 'Artificial and intensive sweeteners are excluded from food and supplements.';

    private const DYE_REASON = 'Synthetic dyes and titanium dioxide are excluded from Meal Craft foods and supplements.';

    private const PRESERVATIVE_REASON = 'This preservative or synthetic antioxidant is excluded from the Meal Craft pantry.';

    private const EMULSIFIER_REASON = 'Emulsifiers are not allowed in Meal Craft pantry picks.';

    private const GUM_REASON = 'Gums, thickeners, and modified starches fail the whole-food ingredient standard.';

    private const FLAVOR_REASON = 'Flavor enhancers and unspecified flavorings are excluded from the Meal Craft pantry.';

    private const DOUGH_REASON = 'Dough conditioners, phosphates, and anti-caking agents are excluded from Meal Craft ingredients.';

    private const GLUTEN_REASON = 'Gluten and wheat-family grains are flagged for gluten-avoidant Meal Craft checks.';

    /**
     * English names, chemical synonyms, and INS/E-numbers for the scanner.
     * Ascorbic acid (E300–E304), tocopherols (E306–E309), citric acid (E330),
     * lactic acid (E270), acetic acid (E260), and carbon dioxide (E290) are
     * intentionally absent so whole-food acids and vitamin C are not flagged.
     *
     * @return list<array{
     *     domain: ToxicityDomain,
     *     group: string|null,
     *     canonical_name: string,
     *     aliases: list<string>,
     *     code: string|null,
     *     reason: string,
     *     swap: string,
     *     category: string
     * }>
     */
    public static function definitions(): array
    {
        return [
            ...self::industrialOils(),
            ...self::refinedSugars(),
            ...self::sweeteners(),
            ...self::syntheticDyes(),
            ...self::preservatives(),
            ...self::emulsifiers(),
            ...self::gumsAndStarches(),
            ...self::flavorings(),
            ...self::doughAndAnticaking(),
            ...self::gluten(),
            ...self::supplementFillers(),
            ...self::packagingCookware(),
            ...self::clothingTextiles(),
            ...self::beautyScents(),
        ];
    }

    /**
     * @param  list<string>  $aliases
     * @return array{
     *     domain: ToxicityDomain,
     *     group: string|null,
     *     canonical_name: string,
     *     aliases: list<string>,
     *     code: string|null,
     *     reason: string,
     *     swap: string,
     *     category: string
     * }
     */
    private static function food(
        string $group,
        string $name,
        array $aliases,
        ?string $code,
        string $reason,
        string $swap,
        string $category = 'ingredients',
    ): array {
        return [
            'domain' => ToxicityDomain::FoodSupplements,
            'group' => $group,
            'canonical_name' => $name,
            'aliases' => $aliases,
            'code' => $code,
            'reason' => $reason,
            'swap' => $swap,
            'category' => $category,
        ];
    }

    /**
     * @param  list<string>  $aliases
     * @return array{
     *     domain: ToxicityDomain,
     *     group: string|null,
     *     canonical_name: string,
     *     aliases: list<string>,
     *     code: string|null,
     *     reason: string,
     *     swap: string,
     *     category: string
     * }
     */
    private static function other(
        ToxicityDomain $domain,
        string $name,
        array $aliases,
        ?string $code,
        string $reason,
        string $swap,
        string $category,
    ): array {
        return [
            'domain' => $domain,
            'group' => null,
            'canonical_name' => $name,
            'aliases' => $aliases,
            'code' => $code,
            'reason' => $reason,
            'swap' => $swap,
            'category' => $category,
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function industrialOils(): array
    {
        return [
            self::food('industrial_oils', 'Hydrogenated oil', ['partially hydrogenated', 'fully hydrogenated', 'hydrogenated vegetable oil', 'hydrogenated fat', 'shortening', 'vegetable shortening', 'interesterified oil', 'interesterified fat'], null, self::OIL_REASON, 'olive-oil'),
            self::food('industrial_oils', 'Palm oil', ['palm', 'palm kernel oil', 'palm kernel', 'palm fat', 'palm olein', 'palmolein', 'hydrogenated palm'], null, self::OIL_REASON, 'olive-oil'),
            self::food('industrial_oils', 'Soybean oil', ['soy oil', 'soya oil', 'soya bean oil', 'soybean fat'], null, self::OIL_REASON, 'olive-oil'),
            self::food('industrial_oils', 'Canola oil', ['canola', 'rapeseed oil', 'rapeseed', 'low erucic acid rapeseed oil', 'lear oil'], null, self::OIL_REASON, 'olive-oil'),
            self::food('industrial_oils', 'Corn oil', ['maize oil'], null, self::OIL_REASON, 'olive-oil'),
            self::food('industrial_oils', 'Cottonseed oil', ['cottonseed', 'cotton seed oil'], null, self::OIL_REASON, 'olive-oil'),
            self::food('industrial_oils', 'Brominated vegetable oil', ['bvo', 'brominated oil'], 'E443', self::OIL_REASON, 'olive-oil'),
            self::food('industrial_oils', 'Vegetable oil', ['vegetable oils', 'vegetable fat', 'vegetable fats'], null, self::OIL_REASON, 'olive-oil'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function refinedSugars(): array
    {
        return [
            self::food('refined_sugars', 'Refined sugar', ['sugar', 'sucrose', 'cane sugar', 'beet sugar', 'brown sugar', 'powdered sugar', 'icing sugar', 'confectioners sugar', 'caster sugar', 'granulated sugar', 'raw sugar', 'turbinado sugar', 'evaporated cane juice', 'invert sugar', 'invert syrup', 'inverted sugar'], null, self::SUGAR_REASON, 'olive-oil'),
            self::food('refined_sugars', 'Refined sugar syrup', ['high fructose corn syrup', 'hfcs', 'glucose fructose syrup', 'glucose-fructose syrup', 'isoglucose', 'glucose syrup', 'corn syrup', 'maize syrup', 'fructose syrup', 'crystalline fructose'], null, self::SUGAR_REASON, 'olive-oil'),
            self::food('refined_sugars', 'Maltodextrin', ['maltodextrins', 'maltodextrine'], null, self::SUGAR_REASON, 'olive-oil'),
            self::food('refined_sugars', 'Dextrose', ['dextrose monohydrate', 'dextrose anhydrous'], null, self::SUGAR_REASON, 'olive-oil'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function sweeteners(): array
    {
        return [
            self::food('sweeteners', 'Acesulfame K', ['acesulfame potassium', 'acesulfame-k', 'ace-k', 'sunett'], 'E950', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Aspartame', ['nutrasweet'], 'E951', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Aspartame-acesulfame salt', ['aspartame acesulfame salt', 'twinsweet'], 'E962', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Cyclamate', ['sodium cyclamate', 'calcium cyclamate', 'cyclamic acid'], 'E952', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Isomalt', ['isomaltitol'], 'E953', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Saccharin', ['sodium saccharin', 'calcium saccharin', 'sweet n low'], 'E954', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Sucralose', ['splenda', 'trichlorogalactosucrose'], 'E955', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Alitame', [], 'E956', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Thaumatin', [], 'E957', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Neohesperidin dihydrochalcone', ['neohesperidin dc', 'nhdc'], 'E959', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Steviol glycosides', ['stevia', 'rebaudioside', 'rebaudioside a', 'steviol glycoside'], 'E960', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Neotame', [], 'E961', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Polyglycitol syrup', ['polyglycitol'], 'E964', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Maltitol', ['maltitol syrup', 'hydrogenated maltose'], 'E965', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Lactitol', [], 'E966', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Xylitol', [], 'E967', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Erythritol', [], 'E968', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Sorbitol', ['glucitol', 'd-sorbitol', 'sorbitol syrup'], 'E420', self::SWEETENER_REASON, 'creatine', 'supplements'),
            self::food('sweeteners', 'Mannitol', ['d-mannitol'], 'E421', self::SWEETENER_REASON, 'creatine', 'supplements'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function syntheticDyes(): array
    {
        return [
            self::food('synthetic_dyes', 'Tartrazine', ['yellow 5', 'fd&c yellow 5', 'fd&c yellow no. 5', 'fd&c yellow no 5'], 'E102', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Quinoline yellow', ['quinoline yellow ws'], 'E104', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Sunset yellow', ['yellow 6', 'fd&c yellow 6', 'fd&c yellow no. 6', 'fd&c yellow no 6', 'sunset yellow fcf'], 'E110', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Azorubine', ['carmoisine'], 'E122', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Amaranth', ['red 2', 'fd&c red 2'], 'E123', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Ponceau 4R', ['cochineal red a'], 'E124', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Erythrosine', ['red 3', 'fd&c red 3', 'fd&c red no. 3', 'fd&c red no 3'], 'E127', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Allura red', ['red 40', 'fd&c red 40', 'fd&c red no. 40', 'fd&c red no 40', 'allura red ac', 'red 40 lake'], 'E129', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Patent blue V', ['patent blue'], 'E131', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Indigo carmine', ['indigotine', 'blue 2', 'fd&c blue 2', 'fd&c blue no. 2'], 'E132', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Brilliant blue', ['blue 1', 'fd&c blue 1', 'fd&c blue no. 1', 'fd&c blue no 1', 'brilliant blue fcf'], 'E133', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Green S', ['green s', 'brilliant green bs'], 'E142', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Brilliant black', ['brilliant black bn', 'black pn'], 'E151', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Brown HT', ['brown ht', 'chocolate brown ht'], 'E155', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Caramel color', ['caramel colour', 'ammonia caramel', 'sulfite ammonia caramel', 'sulphite ammonia caramel', 'caramel color iii', 'caramel color iv', 'e150', 'e150a', 'e150b', 'e150c', 'e150d'], 'E150d', self::DYE_REASON, 'olive-oil'),
            self::food('synthetic_dyes', 'Titanium dioxide', ['tio2', 'ci 77891', 'ci77891'], 'E171', self::DYE_REASON, 'creatine', 'supplements'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function preservatives(): array
    {
        return [
            self::food('preservatives', 'Sorbates', ['potassium sorbate', 'calcium sorbate', 'sorbic acid', 'e200', 'e202', 'e203'], 'E202', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'Benzoates', ['sodium benzoate', 'potassium benzoate', 'calcium benzoate', 'benzoic acid', 'e210', 'e211', 'e212', 'e213'], 'E211', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'Parabens', ['methylparaben', 'ethylparaben', 'propylparaben', 'butylparaben', 'paraben', 'parabens', 'e214', 'e215', 'e216', 'e218', 'e219'], 'E218', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'Sulfites', ['sulphites', 'sulfite', 'sulphite', 'sulfur dioxide', 'sulphur dioxide', 'sodium sulfite', 'sodium sulphite', 'sodium bisulfite', 'sodium bisulphite', 'sodium metabisulfite', 'sodium metabisulphite', 'potassium metabisulfite', 'potassium metabisulphite', 'potassium bisulfite', 'e220', 'e221', 'e222', 'e223', 'e224', 'e226', 'e227', 'e228'], 'E223', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'Nitrites and nitrates', ['sodium nitrite', 'sodium nitrate', 'potassium nitrite', 'potassium nitrate', 'nitrite', 'nitrites', 'nitrate', 'nitrates', 'e249', 'e250', 'e251', 'e252'], 'E250', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'Propionates', ['calcium propionate', 'sodium propionate', 'potassium propionate', 'propionic acid', 'e280', 'e281', 'e282', 'e283'], 'E282', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'TBHQ', ['tertiary butylhydroquinone', 'tert-butylhydroquinone'], 'E319', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'BHA', ['butylated hydroxyanisole'], 'E320', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'BHT', ['butylated hydroxytoluene'], 'E321', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'Gallates', ['propyl gallate', 'octyl gallate', 'dodecyl gallate', 'e310', 'e311', 'e312'], 'E310', self::PRESERVATIVE_REASON, 'sardines'),
            self::food('preservatives', 'EDTA', ['calcium disodium edta', 'disodium edta', 'calcium disodium ethylene diamine tetra acetate', 'e385'], 'E385', self::PRESERVATIVE_REASON, 'sardines'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function emulsifiers(): array
    {
        return [
            self::food('emulsifiers', 'Lecithin', ['lecithins', 'soy lecithin', 'soya lecithin', 'soybean lecithin', 'sunflower lecithin', 'rapeseed lecithin', 'e322', 'e322i', 'e322ii'], 'E322', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Mono- and diglycerides', ['mono and diglycerides', 'monoglycerides', 'diglycerides', 'mono and diglycerides of fatty acids', 'e471'], 'E471', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'DATEM', ['datem', 'diacetyl tartaric acid esters', 'e472e'], 'E472e', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Mono- and diglyceride esters', ['e472a', 'e472b', 'e472c', 'e472d', 'e472f'], 'E472a', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'PGPR', ['pgpr', 'polyglycerol polyricinoleate', 'e476'], 'E476', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Polyglycerol esters', ['polyglycerol esters of fatty acids', 'e475'], 'E475', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Polysorbates', ['polysorbate 20', 'polysorbate 40', 'polysorbate 60', 'polysorbate 65', 'polysorbate 80', 'polyoxyethylene sorbitan', 'e432', 'e433', 'e434', 'e435', 'e436'], 'E433', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Ammonium phosphatides', ['ammonium phosphatide', 'e442'], 'E442', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Sucrose esters', ['sucrose esters of fatty acids', 'e473'], 'E473', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Propylene glycol esters', ['propylene glycol esters of fatty acids', 'e477'], 'E477', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Stearoyl lactylates', ['sodium stearoyl lactylate', 'calcium stearoyl lactylate', 'e481', 'e482'], 'E481', self::EMULSIFIER_REASON, 'olive-oil'),
            self::food('emulsifiers', 'Sorbitan esters', ['sorbitan monostearate', 'sorbitan tristearate', 'sorbitan monolaurate', 'e491', 'e492', 'e493', 'e494', 'e495'], 'E492', self::EMULSIFIER_REASON, 'olive-oil'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function gumsAndStarches(): array
    {
        return [
            self::food('gums_starches', 'Alginates', ['alginic acid', 'sodium alginate', 'potassium alginate', 'calcium alginate', 'propylene glycol alginate', 'e400', 'e401', 'e402', 'e403', 'e404', 'e405'], 'E401', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Agar', ['agar agar', 'e406'], 'E406', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Carrageenan', ['carrageenin', 'irish moss extract', 'processed eucheuma seaweed', 'e407', 'e407a'], 'E407', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Locust bean gum', ['carob gum', 'carob bean gum', 'e410'], 'E410', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Guar gum', ['guar', 'e412'], 'E412', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Gum arabic', ['acacia gum', 'e414'], 'E414', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Xanthan gum', ['xanthan', 'e415'], 'E415', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Gellan gum', ['gellan', 'e418'], 'E418', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Tara gum', ['e417'], 'E417', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Konjac', ['konjac gum', 'konjac glucomannan', 'e425'], 'E425', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Glycerol', ['glycerin', 'glycerine', 'e422'], 'E422', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Pectin', ['amidated pectin', 'e440', 'e440i', 'e440ii'], 'E440', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Cellulose gum', ['carboxymethylcellulose', 'carboxymethyl cellulose', 'sodium carboxymethylcellulose', 'sodium carboxymethyl cellulose', 'cmc', 'microcrystalline cellulose', 'methylcellulose', 'hydroxypropyl methylcellulose', 'e460', 'e461', 'e463', 'e464', 'e465', 'e466', 'e468', 'e469'], 'E466', self::GUM_REASON, 'sardines'),
            self::food('gums_starches', 'Modified food starch', ['modified starch', 'modified corn starch', 'modified tapioca starch', 'food starch modified', 'acetylated starch', 'distarch phosphate', 'hydroxypropyl distarch phosphate', 'starch sodium octenyl succinate', 'e1404', 'e1410', 'e1412', 'e1413', 'e1414', 'e1420', 'e1422', 'e1440', 'e1442', 'e1450', 'e1451'], 'E1450', self::GUM_REASON, 'sardines'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function flavorings(): array
    {
        return [
            self::food('flavorings', 'Monosodium glutamate', ['msg', 'glutamic acid', 'monopotassium glutamate', 'calcium diglutamate', 'monoammonium glutamate', 'magnesium diglutamate', 'e620', 'e621', 'e622', 'e623', 'e624', 'e625'], 'E621', self::FLAVOR_REASON, 'olive-oil'),
            self::food('flavorings', 'Ribonucleotides', ['disodium guanylate', 'disodium inosinate', 'disodium ribonucleotides', 'calcium guanylate', 'guanylic acid', 'inosinic acid', 'e626', 'e627', 'e628', 'e629', 'e630', 'e631', 'e632', 'e633', 'e634', 'e635'], 'E635', self::FLAVOR_REASON, 'olive-oil'),
            self::food('flavorings', 'Maltol', ['ethyl maltol', 'e636', 'e637'], 'E636', self::FLAVOR_REASON, 'olive-oil'),
            self::food('flavorings', 'Yeast extract', ['autolyzed yeast extract', 'autolysed yeast extract', 'autolyzed yeast', 'autolysed yeast'], null, self::FLAVOR_REASON, 'olive-oil'),
            self::food('flavorings', 'Hydrolyzed vegetable protein', ['hydrolysed vegetable protein', 'hydrolyzed soy protein', 'hydrolyzed corn protein', 'hydrolyzed wheat protein', 'hydrolyzed protein', 'hvp'], null, self::FLAVOR_REASON, 'olive-oil'),
            self::food('flavorings', 'Added flavors', ['natural flavor', 'natural flavors', 'natural flavour', 'natural flavours', 'artificial flavor', 'artificial flavors', 'artificial flavour', 'artificial flavours', 'natural and artificial flavor', 'natural and artificial flavors', 'natural and artificial flavour', 'natural and artificial flavours'], null, self::FLAVOR_REASON, 'olive-oil'),
            self::food('flavorings', 'Vanillin', ['ethyl vanillin', 'artificial vanilla'], null, self::FLAVOR_REASON, 'olive-oil'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function doughAndAnticaking(): array
    {
        return [
            self::food('dough_anticaking', 'Phosphates', ['sodium phosphate', 'disodium phosphate', 'trisodium phosphate', 'potassium phosphate', 'calcium phosphate', 'monocalcium phosphate', 'dicalcium phosphate', 'tricalcium phosphate', 'sodium aluminium phosphate', 'sodium aluminum phosphate', 'sodium acid pyrophosphate', 'pyrophosphate', 'polyphosphate', 'e339', 'e339i', 'e339ii', 'e339iii', 'e340', 'e341', 'e343', 'e450', 'e451', 'e452', 'e541'], 'E339', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'Silicon dioxide', ['silica', 'synthetic silicon dioxide', 'e551'], 'E551', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'Talc', ['magnesium silicate', 'e553a', 'e553b'], 'E553b', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'Aluminium silicates', ['aluminum silicate', 'aluminium silicate', 'sodium aluminium silicate', 'sodium aluminum silicate', 'potassium aluminium silicate', 'calcium aluminium silicate', 'e554', 'e555', 'e556', 'e559'], 'E554', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'Dimethylpolysiloxane', ['dimethyl polysiloxane', 'polydimethylsiloxane', 'pdms', 'e900'], 'E900', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'Potassium bromate', ['bromated flour', 'e924'], 'E924', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'Azodicarbonamide', ['azo dicarbonamide', 'e927a'], 'E927a', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'L-cysteine', ['l cysteine', 'e920'], 'E920', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'Benzoyl peroxide', ['e928'], 'E928', self::DOUGH_REASON, 'sea-salt'),
            self::food('dough_anticaking', 'Calcium peroxide', ['e930'], 'E930', self::DOUGH_REASON, 'sea-salt'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function gluten(): array
    {
        return [
            self::food('gluten', 'Wheat', ['wheat flour', 'wheat starch', 'wheat protein', 'semolina', 'durum', 'spelt', 'kamut', 'khorasan', 'bulgur', 'couscous', 'farro', 'farina', 'einkorn', 'emmer', 'triticale'], null, self::GLUTEN_REASON, 'olive-oil'),
            self::food('gluten', 'Barley', ['barley malt', 'malt extract', 'malt syrup', 'malted barley', 'malt flour', 'malt vinegar'], null, self::GLUTEN_REASON, 'olive-oil'),
            self::food('gluten', 'Rye', ['rye flour'], null, self::GLUTEN_REASON, 'olive-oil'),
            self::food('gluten', 'Gluten', ['vital wheat gluten', 'wheat gluten', 'seitan'], null, self::GLUTEN_REASON, 'olive-oil'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function supplementFillers(): array
    {
        return [
            self::food('supplement_fillers', 'Folic acid', ['pteroylmonoglutamic acid'], null, 'Synthetic folic acid is not the preferred folate form.', 'b12', 'supplements'),
            self::food('supplement_fillers', 'Cyanocobalamin', ['cyanocobalamin b12'], null, 'Cyanocobalamin is a synthetic B12 form.', 'b12', 'supplements'),
            self::food('supplement_fillers', 'Magnesium oxide', ['mag oxide'], null, 'Magnesium oxide is poorly absorbed compared with glycinate.', 'magnesium', 'supplements'),
            self::food('supplement_fillers', 'Magnesium stearate', ['stearic acid magnesium', 'e470b'], null, 'Flow agents are excluded from clean supplements.', 'magnesium', 'supplements'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function packagingCookware(): array
    {
        return [
            self::other(ToxicityDomain::PackagingCookware, 'PTFE', ['teflon', 'polytetrafluoroethylene'], 'PTFE', 'PTFE non-stick coatings can degrade under high heat.', 'cookware', 'kitchenware'),
            self::other(ToxicityDomain::PackagingCookware, 'PFOA', ['pfos', 'c8'], 'PFOA', 'PFOA and PFOS are persistent fluorinated chemicals.', 'cookware', 'kitchenware'),
            self::other(ToxicityDomain::PackagingCookware, 'PVC', ['polyvinyl chloride', 'vinyl'], '#3', 'PVC resin code #3 is not approved for food contact.', 'food-storage', 'kitchenware'),
            self::other(ToxicityDomain::PackagingCookware, 'Polystyrene', ['styrofoam'], '#6', 'Polystyrene resin code #6 is banned for food contact.', 'food-storage', 'kitchenware'),
            self::other(ToxicityDomain::PackagingCookware, 'Polycarbonate', ['bpa plastic'], '#7', 'Polycarbonate resin code #7 can leach BPA.', 'food-storage', 'kitchenware'),
            self::other(ToxicityDomain::PackagingCookware, 'Melamine', ['melamine resin'], null, 'Melamine can migrate into hot or acidic food.', 'stainless-cookware', 'kitchenware'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function clothingTextiles(): array
    {
        return [
            self::other(ToxicityDomain::ClothingTextiles, 'Polyester', ['pet fiber', 'polyethylene terephthalate'], null, 'Polyester is a plastic fiber that sheds microplastics.', 'bedding', 'textiles'),
            self::other(ToxicityDomain::ClothingTextiles, 'Nylon', ['polyamide', 'nylon 6'], null, 'Nylon and polyamide are synthetic plastic fibers.', 'kitchen-textiles', 'textiles'),
            self::other(ToxicityDomain::ClothingTextiles, 'Elastane', ['spandex', 'lycra'], null, 'Elastane blends fail the synthetic-free textile standard.', 'bedding', 'textiles'),
            self::other(ToxicityDomain::ClothingTextiles, 'Wrinkle-free finish', ['permanent press', 'formaldehyde finish'], null, 'Wrinkle-free finishes often use formaldehyde resins.', 'bedding', 'textiles'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function beautyScents(): array
    {
        return [
            self::other(ToxicityDomain::BeautyScents, 'Paraffin', ['paraffin wax', 'petroleum wax'], null, 'Paraffin is a petroleum wax excluded from clean candles.', 'candle', 'beauty_scents'),
            self::other(ToxicityDomain::BeautyScents, 'Parfum', ['fragrance', 'parfum/fragrance'], null, 'Unspecified Parfum can hide phthalates and synthetic scent chemicals.', 'face-oil', 'beauty_scents'),
            self::other(ToxicityDomain::BeautyScents, 'Methylparaben', ['propylparaben', 'paraben'], null, 'Parabens are banned preservatives in Meal Craft cosmetics.', 'sunscreen', 'beauty_scents'),
        ];
    }
}
