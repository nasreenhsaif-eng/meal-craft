<?php

namespace App\Http\Controllers;

use App\Enums\ShopCategory;
use App\Models\ShopGuide;
use App\Models\ShopProduct;
use App\Services\ShopProductPresenter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    public function index(Request $request, ShopProductPresenter $presenter): Response
    {
        $region = $presenter->normalizeRegion($request->query('region'));
        $category = $presenter->normalizeCategory((string) $request->query('category', 'all'));

        $guidesQuery = ShopGuide::query()
            ->published()
            ->orderBy('id');

        $productsQuery = ShopProduct::query()
            ->active()
            ->with('affiliateLinks')
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($category !== 'all') {
            $guidesQuery->where('pillar', $category);
            $productsQuery->where('category_slug', $category);
        }

        $guides = $guidesQuery
            ->get()
            ->map(fn (ShopGuide $guide): array => $presenter->guideCard($guide))
            ->values()
            ->all();

        $products = $productsQuery
            ->get()
            ->map(fn (ShopProduct $product): array => $presenter->product($product, $region))
            ->values()
            ->all();

        return Inertia::render('Shop/Index', [
            'guides' => $guides,
            'editorial' => $presenter->editorial($category, $guides),
            'products' => $products,
            'categories' => $presenter->categories(),
            'regions' => $presenter->regions(),
            'selectedRegion' => $region,
            'selectedCategory' => $category,
            'scannerUrl' => route('shop.scanner'),
            'analyzeUrl' => route('api.scanner.analyze'),
        ]);
    }

    public function kitchenGuide(Request $request, ShopProductPresenter $presenter): Response
    {
        $region = $presenter->normalizeRegion($request->query('region'));

        return Inertia::render('Shop/KitchenGuide', [
            'products' => $presenter->productsForCategory(ShopCategory::Kitchenware, $region),
            'regions' => $presenter->regions(),
            'selectedRegion' => $region,
            'shopUrl' => route('shop.index', ['category' => 'non-toxic-kitchenware']),
        ]);
    }

    public function showGuide(string $slug, Request $request, ShopProductPresenter $presenter): Response|RedirectResponse
    {
        $canonicalSlug = match ($slug) {
            'non-toxic-kitchen-tools-guide' => 'non-plastic-kitchenware-guide',
            'synthetic-free-fabric-guide' => 'synthetic-free-textiles-guide',
            default => null,
        };

        if ($canonicalSlug !== null) {
            return redirect()->route('shop.guides.show', $canonicalSlug);
        }

        $guide = ShopGuide::query()
            ->published()
            ->where('slug', $slug)
            ->firstOrFail();

        $region = $presenter->normalizeRegion($request->query('region'));

        $products = $guide->products()
            ->active()
            ->with('affiliateLinks')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (ShopProduct $product): array => $presenter->product($product, $region))
            ->values()
            ->all();

        return Inertia::render('Shop/Guide', [
            'guide' => $presenter->guideDetail($guide),
            'products' => $products,
            'regions' => $presenter->regions(),
            'selectedRegion' => $region,
            'shopUrl' => route('shop.index'),
            'scannerUrl' => route('shop.scanner'),
        ]);
    }

    public function scanner(Request $request, ShopProductPresenter $presenter): Response
    {
        $user = $request->user();
        $authenticated = $user !== null;

        return Inertia::render('Shop/Scanner', [
            'regions' => $presenter->regions(),
            'selectedRegion' => $presenter->normalizeRegion($request->query('region')),
            'shopUrl' => route('shop.index'),
            'analyzeUrl' => route('api.scanner.analyze'),
            'authenticated' => $authenticated,
            'customerName' => $user?->name ?? '',
            'homeUrl' => $authenticated ? route('app.home') : route('home'),
            'cartUrl' => $authenticated ? route('app.cart') : route('login'),
            'profileUrl' => route('app.profile'),
            'appShopUrl' => route('app.shop'),
            'favouritesUrl' => route('app.favourites'),
            'toolsUrl' => route('app.tools'),
        ]);
    }
}
