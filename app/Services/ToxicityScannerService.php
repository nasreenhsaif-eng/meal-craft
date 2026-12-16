<?php

namespace App\Services;

use App\Enums\ToxicityDomain;
use App\Enums\ToxicityVerdict;
use App\Models\ShopProduct;
use App\Models\ToxicityRule;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class ToxicityScannerService
{
    public function __construct(
        private ShopProductPresenter $presenter,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function analyzeBarcode(string $barcode, string $regionCode = 'GLOBAL'): array
    {
        $lookup = $this->lookupBarcode($barcode);

        if ($lookup === null) {
            throw new RuntimeException('No product was found for that barcode.');
        }

        return $this->evaluate(
            extractedText: $lookup['text'],
            domain: $lookup['domain'],
            regionCode: $regionCode,
            productName: $lookup['name'],
            source: $lookup['source'],
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function analyzeImage(UploadedFile $image, string $regionCode = 'GLOBAL'): array
    {
        $extraction = $this->extractFromImage($image);
        $lookup = $extraction['barcode'] !== ''
            ? $this->lookupBarcode($extraction['barcode'])
            : null;

        if ($extraction['text'] === '' && $lookup === null) {
            throw new RuntimeException(
                'No ingredient or material text was found on that photo. Snap a clearer photo of the full ingredients list, or type the barcode digits.',
            );
        }

        if ($lookup !== null) {
            $mergedText = trim(implode("\n", array_filter([
                $extraction['text'],
                $lookup['text'],
            ], fn (string $part): bool => trim($part) !== '')));

            return $this->evaluate(
                extractedText: $mergedText,
                domain: $extraction['text'] === '' ? $lookup['domain'] : $extraction['domain'],
                regionCode: $regionCode,
                productName: $lookup['name'] !== '' ? $lookup['name'] : $extraction['name'],
                source: $lookup['source'],
            );
        }

        return $this->evaluate(
            extractedText: $extraction['text'],
            domain: $extraction['domain'],
            regionCode: $regionCode,
            productName: $extraction['name'],
            source: 'vision',
        );
    }

    /**
     * @return array{name: string, text: string, domain: string, source: string}|null
     */
    private function lookupBarcode(string $barcode): ?array
    {
        $barcode = preg_replace('/\D+/', '', $barcode) ?? '';

        if ($barcode === '') {
            return null;
        }

        $food = $this->fetchFactsProduct(
            'https://world.openfoodfacts.org/api/v2/product/'.$barcode.'.json',
        );

        if ($food !== null) {
            return [
                'name' => $food['name'],
                'text' => $food['text'],
                'domain' => ToxicityDomain::FoodSupplements->value,
                'source' => 'open_food_facts',
            ];
        }

        $beauty = $this->fetchFactsProduct(
            'https://world.openbeautyfacts.org/api/v2/product/'.$barcode.'.json',
        );

        if ($beauty !== null) {
            return [
                'name' => $beauty['name'],
                'text' => $beauty['text'],
                'domain' => ToxicityDomain::BeautyScents->value,
                'source' => 'open_beauty_facts',
            ];
        }

        return null;
    }

    /**
     * @return array{name: string, text: string}|null
     */
    private function fetchFactsProduct(string $url): ?array
    {
        $response = Http::timeout(10)
            ->connectTimeout(5)
            ->retry([100, 400], throw: false)
            ->withHeaders([
                'User-Agent' => 'MealCraftShopScanner/1.0 (https://meal-craft.test)',
            ])
            ->acceptJson()
            ->get($url);

        if (! $response->successful()) {
            return null;
        }

        $payload = $response->json();

        if (! is_array($payload) || (int) ($payload['status'] ?? 0) !== 1) {
            return null;
        }

        $product = is_array($payload['product'] ?? null) ? $payload['product'] : [];
        $name = trim((string) ($product['product_name_en'] ?? $product['product_name'] ?? 'Scanned product'));
        $englishIngredients = trim((string) ($product['ingredients_text_en'] ?? ''));
        $ingredientsText = trim((string) ($product['ingredients_text'] ?? ''));
        $parts = [];

        if ($englishIngredients !== '') {
            $parts[] = $englishIngredients;
        } elseif ($ingredientsText !== '') {
            $parts[] = $ingredientsText;
        }

        $ingredients = $product['ingredients'] ?? [];
        if (is_array($ingredients)) {
            foreach ($ingredients as $ingredient) {
                if (! is_array($ingredient)) {
                    continue;
                }

                $id = (string) ($ingredient['id'] ?? '');
                if (preg_match('/(?:^|:)(e\d{3,4}[a-z]*)\b/i', $id, $matches) === 1) {
                    array_push($parts, ...$this->additiveTagForms($matches[1]));
                }
            }
        }

        $additives = $product['additives_tags'] ?? [];
        if (is_array($additives)) {
            foreach ($additives as $tag) {
                array_push($parts, ...$this->additiveTagForms((string) $tag));
            }
        }

        $uniqueParts = [];

        foreach ($parts as $part) {
            $trimmed = trim($part);

            if ($trimmed === '') {
                continue;
            }

            $uniqueParts[Str::lower($trimmed)] = $trimmed;
        }

        $text = trim(implode("\n", array_values($uniqueParts)));

        if ($text === '') {
            $text = $name;
        }

        return [
            'name' => $name !== '' ? $name : 'Scanned product',
            'text' => $text,
        ];
    }

    /**
     * @return array{name: string, text: string, domain: string, barcode: string}
     */
    private function extractFromImage(UploadedFile $image): array
    {
        $apiKey = trim((string) config('services.gemini.api_key', ''));

        if ($apiKey === '') {
            throw new RuntimeException('Vision scanning needs a configured Gemini API key.');
        }

        $model = (string) config('services.gemini.model', 'gemini-2.5-flash');
        $mime = (string) ($image->getMimeType() ?: 'image/jpeg');
        $encoded = base64_encode((string) file_get_contents($image->getRealPath()));

        $prompt = <<<'PROMPT'
Transcribe this package label into clean English for an additive check.
1) Transcribe every ingredient, additive, INCI name, E-number, material, plastic resin code (#1-#7), cookware material stamp, or clothing fiber percentage. If the label is not in English (for example Turkish, Arabic, or French), translate those items into English canonical ingredient or material names. Preserve every E-number exactly (for example E476, E322, E150d, E102) next to the English name.
2) Read any visible EAN or UPC barcode digits (digits only, for example 8684992008859).
Classify the item into one domain: food_supplements, packaging_cookware, clothing_textiles, or beauty_scents.
Return JSON only with keys: name (string), domain (string), text (string of clean English names with E-numbers preserved, or an empty string if none are readable), barcode (string of digits only, or an empty string if none are visible).
PROMPT;

        $response = Http::timeout(30)
            ->connectTimeout(5)
            ->acceptJson()
            ->post(
                'https://generativelanguage.googleapis.com/v1beta/models/'.$model.':generateContent?key='.$apiKey,
                [
                    'contents' => [[
                        'parts' => [
                            ['text' => $prompt],
                            [
                                'inline_data' => [
                                    'mime_type' => $mime,
                                    'data' => $encoded,
                                ],
                            ],
                        ],
                    ]],
                    'generationConfig' => [
                        'responseMimeType' => 'application/json',
                    ],
                ],
            );

        if (! $response->successful()) {
            throw new RuntimeException('The label photo could not be read. Try another image.');
        }

        $raw = (string) data_get($response->json(), 'candidates.0.content.parts.0.text', '');
        $decoded = $this->decodeVisionPayload($raw);

        if ($decoded === null) {
            throw new RuntimeException('The label photo could not be classified.');
        }

        $domain = (string) ($decoded['domain'] ?? ToxicityDomain::FoodSupplements->value);
        if (! in_array($domain, ToxicityDomain::values(), true)) {
            $domain = ToxicityDomain::FoodSupplements->value;
        }

        $text = trim((string) ($decoded['text'] ?? ''));
        $barcode = $this->normalizeBarcode((string) ($decoded['barcode'] ?? ''));

        if ($barcode === '') {
            $barcode = $this->barcodeFromText($text);
        }

        if ($this->textIsOnlyBarcode($text, $barcode)) {
            $text = '';
        }

        return [
            'name' => trim((string) ($decoded['name'] ?? 'Scanned label')) ?: 'Scanned label',
            'text' => $text,
            'domain' => $domain,
            'barcode' => $barcode,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function decodeVisionPayload(string $raw): ?array
    {
        $trimmed = trim($raw);

        if (str_starts_with($trimmed, '```')) {
            $trimmed = (string) preg_replace('/^```(?:json)?\s*/i', '', $trimmed);
            $trimmed = (string) preg_replace('/\s*```$/', '', $trimmed);
        }

        $decoded = json_decode($trimmed, true);

        return is_array($decoded) ? $decoded : null;
    }

    private function normalizeBarcode(string $value): string
    {
        $digits = preg_replace('/\D+/', '', $value) ?? '';

        if (! in_array(strlen($digits), [8, 12, 13, 14], true)) {
            return '';
        }

        return $digits;
    }

    private function barcodeFromText(string $text): string
    {
        if (preg_match('/(?<!\d)(\d{8}|\d{12,14})(?!\d)/', $text, $matches) !== 1) {
            return '';
        }

        return $this->normalizeBarcode($matches[1]);
    }

    private function textIsOnlyBarcode(string $text, string $barcode): bool
    {
        if ($text === '' || $barcode === '') {
            return false;
        }

        return $this->normalizeBarcode($text) === $barcode
            && preg_match('/[A-Za-z]/', $text) !== 1;
    }

    /**
     * @return array<string, mixed>
     */
    private function evaluate(
        string $extractedText,
        string $domain,
        string $regionCode,
        string $productName,
        string $source,
    ): array {
        $haystack = $this->normalizeHaystack($extractedText);
        $rules = ToxicityRule::query()
            ->active()
            ->where('domain', $domain)
            ->get();

        $flags = [];
        $swapKeys = [];
        $verdict = ToxicityVerdict::Clean;

        foreach ($rules as $rule) {
            $matchedTerm = $this->matchedTerm($rule, $haystack);

            if ($matchedTerm === null) {
                continue;
            }

            $flags[] = [
                'canonical_name' => $rule->canonical_name,
                'code_or_identifier' => $rule->code_or_identifier,
                'matched_term' => $matchedTerm,
                'verdict' => $rule->verdict->value,
                'severity_score' => $rule->severity_score,
                'reason' => $rule->health_or_material_reason,
                'alternative_tip' => $rule->alternative_tip,
                'swap_key' => $rule->swap_key,
            ];

            if (is_string($rule->swap_key) && $rule->swap_key !== '') {
                $swapKeys[] = $rule->swap_key;
            }

            $verdict = $this->worseVerdict($verdict, $rule->verdict);
        }

        $swaps = [];
        if ($swapKeys !== []) {
            $swaps = ShopProduct::query()
                ->active()
                ->with('affiliateLinks')
                ->whereIn('swap_key', array_values(array_unique($swapKeys)))
                ->orderBy('sort_order')
                ->limit(3)
                ->get()
                ->map(fn (ShopProduct $product): array => $this->presenter->product($product, $regionCode))
                ->values()
                ->all();
        }

        return [
            'product_name' => $productName,
            'source' => $source,
            'domain' => $domain,
            'extracted_text' => $extractedText,
            'verdict' => $verdict->value,
            'flags' => $flags,
            'swaps' => $swaps,
        ];
    }

    /**
     * Open Food Facts tags look like `en:e476` or `en:e322i`.
     * Roman-numeral subtypes collapse to the parent INS code (`e322i` -> `e322`).
     * Letter classes such as `e150d` and `e472e` stay intact.
     *
     * @return list<string>
     */
    private function additiveTagForms(string $tag): array
    {
        $normalized = Str::lower(trim($tag));
        $normalized = preg_replace('/^[a-z]{2}:/', '', $normalized) ?? $normalized;
        $normalized = preg_replace('/[^a-z0-9]/', '', $normalized) ?? $normalized;

        if ($normalized === '') {
            return [];
        }

        $forms = [$normalized];

        if (preg_match('/^(e\d{3,4})i{1,3}$/', $normalized, $matches) === 1) {
            $forms[] = $matches[1];
        }

        return array_values(array_unique($forms));
    }

    private function normalizeHaystack(string $text): string
    {
        $haystack = Str::lower($text);
        $haystack = preg_replace('/\bpalm sugar\b/u', ' sugar ', $haystack) ?? $haystack;
        $haystack = preg_replace('/\bhearts of palm\b/u', ' ', $haystack) ?? $haystack;
        $haystack = $this->stripAbsenceClaims($haystack);
        $haystack = preg_replace_callback(
            '/\b(?:e|ins)[\s.\-]*(\d{3,4})([a-z]*)\b/u',
            static fn (array $matches): string => ' e'.$matches[1].$matches[2].' ',
            $haystack,
        ) ?? $haystack;
        $haystack = str_replace(['–', '—', '‐', '/', '_', ',', ';', ':', '.', '(', ')', '[', ']', '{', '}', '+', '"', "'"], ' ', $haystack);
        $haystack = str_replace('-', ' ', $haystack);
        $haystack = $this->stripAbsenceClaims($haystack);

        if (preg_match_all('/\be(\d{3,4})i{1,3}\b/u', $haystack, $parents) > 0) {
            foreach ($parents[1] as $digits) {
                $haystack .= ' e'.$digits;
            }
        }

        $haystack = preg_replace('/\s+/u', ' ', $haystack) ?? $haystack;

        return ' '.$haystack.' ';
    }

    private function stripAbsenceClaims(string $haystack): string
    {
        $haystack = preg_replace('/\b(gluten|wheat|sugar|dairy|soy|soya)[\s\-]*free\b/u', ' ', $haystack) ?? $haystack;

        return preg_replace('/\b(no added sugar|without added sugar|without sugar|zero sugar|no sugar|sugar free)\b/u', ' ', $haystack) ?? $haystack;
    }

    private function normalizeNeedle(string $needle): string
    {
        $normalized = Str::lower(trim($needle));

        if ($normalized === '' || str_starts_with($normalized, '#')) {
            return $normalized;
        }

        $normalized = preg_replace('/\b(?:e|ins)[\s.\-]*(\d{3,4})([a-z]*)\b/u', 'e$1$2', $normalized) ?? $normalized;
        $normalized = str_replace(['–', '—', '‐', '/', '_', ',', ';', ':', '.', '(', ')', '[', ']', '{', '}', '+', '"', "'"], ' ', $normalized);
        $normalized = str_replace('-', ' ', $normalized);
        $normalized = preg_replace('/\s+/u', ' ', $normalized) ?? $normalized;

        return trim($normalized);
    }

    private function matchedTerm(ToxicityRule $rule, string $haystack): ?string
    {
        $matched = null;

        foreach ($this->needles($rule) as $needle) {
            $normalized = $this->normalizeNeedle($needle);

            if ($normalized === '' || ! $this->needleMatches($normalized, $haystack)) {
                continue;
            }

            if ($matched === null || strlen($normalized) > strlen($matched)) {
                $matched = $normalized;
            }
        }

        return $matched;
    }

    /**
     * @return list<string>
     */
    private function needles(ToxicityRule $rule): array
    {
        $needles = [$rule->canonical_name];

        foreach (is_array($rule->aliases) ? $rule->aliases : [] as $alias) {
            $needles[] = (string) $alias;
        }

        if (is_string($rule->code_or_identifier) && $rule->code_or_identifier !== '') {
            $needles[] = $rule->code_or_identifier;
        }

        return $needles;
    }

    private function needleMatches(string $normalized, string $haystack): bool
    {
        if (str_starts_with($normalized, '#')) {
            return str_contains($haystack, $normalized);
        }

        $pattern = '/(?<![a-z0-9])'.preg_quote($normalized, '/').'(?![a-z0-9])/u';

        return preg_match($pattern, $haystack) === 1;
    }

    private function worseVerdict(ToxicityVerdict $current, ToxicityVerdict $candidate): ToxicityVerdict
    {
        $rank = [
            ToxicityVerdict::Clean->value => 0,
            ToxicityVerdict::Caution->value => 1,
            ToxicityVerdict::Avoid->value => 2,
        ];

        return $rank[$candidate->value] > $rank[$current->value] ? $candidate : $current;
    }
}
