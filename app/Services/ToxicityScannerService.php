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
        $name = trim((string) ($product['product_name'] ?? $product['product_name_en'] ?? 'Scanned product'));
        $parts = [
            (string) ($product['ingredients_text'] ?? ''),
            (string) ($product['ingredients_text_en'] ?? ''),
        ];

        $ingredients = $product['ingredients'] ?? [];
        if (is_array($ingredients)) {
            foreach ($ingredients as $ingredient) {
                if (is_array($ingredient)) {
                    $parts[] = (string) ($ingredient['text'] ?? $ingredient['id'] ?? '');
                }
            }
        }

        $additives = $product['additives_tags'] ?? [];
        if (is_array($additives)) {
            foreach ($additives as $tag) {
                $parts[] = str_replace('en:', '', (string) $tag);
            }
        }

        $text = trim(implode("\n", array_filter($parts, fn (string $part): bool => trim($part) !== '')));

        if ($text === '') {
            $text = $name;
        }

        return [
            'name' => $name !== '' ? $name : 'Scanned product',
            'text' => $text,
        ];
    }

    /**
     * @return array{name: string, text: string, domain: string}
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
Extract the visible ingredient list, INCI names, E-numbers, plastic resin codes (#1-#7), cookware material stamps, or clothing fiber percentages from this label photo.
Classify the item into one domain: food_supplements, packaging_cookware, clothing_textiles, or beauty_scents.
Return JSON only with keys: name (string), domain (string), text (string of extracted tokens).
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
        $decoded = json_decode($raw, true);

        if (! is_array($decoded)) {
            throw new RuntimeException('The label photo could not be classified.');
        }

        $domain = (string) ($decoded['domain'] ?? ToxicityDomain::FoodSupplements->value);
        if (! in_array($domain, ToxicityDomain::values(), true)) {
            $domain = ToxicityDomain::FoodSupplements->value;
        }

        $text = trim((string) ($decoded['text'] ?? ''));
        if ($text === '') {
            throw new RuntimeException('No ingredient or material text was found on that photo.');
        }

        return [
            'name' => trim((string) ($decoded['name'] ?? 'Scanned label')) ?: 'Scanned label',
            'text' => $text,
            'domain' => $domain,
        ];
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
        $haystack = Str::lower($extractedText);
        $rules = ToxicityRule::query()
            ->active()
            ->where('domain', $domain)
            ->get();

        $flags = [];
        $swapKeys = [];
        $verdict = ToxicityVerdict::Clean;

        foreach ($rules as $rule) {
            if (! $this->ruleMatches($rule, $haystack)) {
                continue;
            }

            $flags[] = [
                'canonical_name' => $rule->canonical_name,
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

    private function ruleMatches(ToxicityRule $rule, string $haystack): bool
    {
        $needles = [$rule->canonical_name];

        foreach (is_array($rule->aliases) ? $rule->aliases : [] as $alias) {
            $needles[] = (string) $alias;
        }

        if (is_string($rule->code_or_identifier) && $rule->code_or_identifier !== '') {
            $needles[] = $rule->code_or_identifier;
        }

        foreach ($needles as $needle) {
            $normalized = Str::lower(trim($needle));

            if ($normalized === '') {
                continue;
            }

            if (str_starts_with($normalized, '#')) {
                if (str_contains($haystack, $normalized)) {
                    return true;
                }

                continue;
            }

            $pattern = '/(?<![a-z0-9])'.preg_quote($normalized, '/').'(?![a-z0-9])/u';

            if (preg_match($pattern, $haystack) === 1) {
                return true;
            }
        }

        return false;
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
