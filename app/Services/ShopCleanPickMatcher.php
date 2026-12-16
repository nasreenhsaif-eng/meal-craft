<?php

namespace App\Services;

use App\Models\ShopProduct;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class ShopCleanPickMatcher
{
    public function __construct(
        private ShopProductPresenter $presenter,
    ) {}

    /**
     * @param  array<string, mixed>  $detailView
     * @return array<string, mixed>
     */
    public function attachToDetailView(array $detailView, string $regionCode = 'GLOBAL'): array
    {
        $products = $this->cleanPickProducts();

        if (isset($detailView['ingredientSections']) && is_array($detailView['ingredientSections'])) {
            $detailView['ingredientSections'] = array_map(
                function (mixed $section) use ($products, $regionCode): mixed {
                    if (! is_array($section)) {
                        return $section;
                    }

                    $items = is_array($section['items'] ?? null) ? $section['items'] : [];
                    $section['items'] = array_map(
                        fn (mixed $item): array => $this->enrichItem($item, $products, $regionCode),
                        $items,
                    );

                    return $section;
                },
                $detailView['ingredientSections'],
            );
        }

        $lines = [];

        if (isset($detailView['ingredients']) && is_array($detailView['ingredients'])) {
            foreach ($detailView['ingredients'] as $line) {
                if (is_string($line) || is_array($line)) {
                    $lines[] = $line;
                }
            }
        }

        $detailView['ingredientItems'] = array_map(
            fn (mixed $item): array => $this->enrichItem($item, $products, $regionCode),
            $lines,
        );

        return $detailView;
    }

    /**
     * @param  array<string, mixed>  $mealRow
     * @return array<string, mixed>
     */
    public function attachToMealRow(array $mealRow, string $regionCode = 'GLOBAL'): array
    {
        if (isset($mealRow['detailView']) && is_array($mealRow['detailView'])) {
            $mealRow['detailView'] = $this->attachToDetailView($mealRow['detailView'], $regionCode);
        }

        return $mealRow;
    }

    /**
     * @return Collection<int, ShopProduct>
     */
    private function cleanPickProducts(): Collection
    {
        return ShopProduct::query()
            ->active()
            ->where('is_clean_pick', true)
            ->with('affiliateLinks')
            ->orderBy('sort_order')
            ->get();
    }

    /**
     * @param  Collection<int, ShopProduct>  $products
     * @return array<string, mixed>
     */
    private function enrichItem(mixed $item, Collection $products, string $regionCode): array
    {
        if (is_string($item)) {
            $normalized = ['line' => $item];
        } elseif (is_array($item)) {
            $normalized = $item;
            $normalized['line'] = (string) ($item['line'] ?? '');
        } else {
            $normalized = ['line' => ''];
        }

        $match = $this->matchLine((string) $normalized['line'], $products);

        if ($match instanceof ShopProduct) {
            $normalized['cleanPick'] = $this->presenter->product($match, $regionCode);
        }

        return $normalized;
    }

    /**
     * @param  Collection<int, ShopProduct>  $products
     */
    private function matchLine(string $line, Collection $products): ?ShopProduct
    {
        $haystack = Str::lower($line);
        $best = null;
        $bestLength = 0;

        foreach ($products as $product) {
            $needles = [
                Str::lower($product->name),
                str_replace('-', ' ', Str::lower((string) $product->swap_key)),
            ];

            foreach ($needles as $needle) {
                $needle = trim($needle);

                if ($needle === '' || strlen($needle) < 4) {
                    continue;
                }

                if (str_contains($haystack, $needle) && strlen($needle) > $bestLength) {
                    $best = $product;
                    $bestLength = strlen($needle);
                }
            }
        }

        return $best;
    }
}
