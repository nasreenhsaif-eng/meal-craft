<?php

namespace App\Http\Controllers;

use App\Http\Requests\AnalyzeScannerRequest;
use App\Services\ShopProductPresenter;
use App\Services\ToxicityScannerService;
use Illuminate\Http\JsonResponse;
use RuntimeException;

class ScannerController extends Controller
{
    public function analyze(
        AnalyzeScannerRequest $request,
        ToxicityScannerService $scanner,
        ShopProductPresenter $presenter,
    ): JsonResponse {
        $validated = $request->validated();
        $region = $presenter->normalizeRegion($validated['region'] ?? null);

        try {
            if ($request->hasFile('image')) {
                $result = $scanner->analyzeImage($request->file('image'), $region);
            } else {
                $result = $scanner->analyzeBarcode((string) $validated['barcode'], $region);
            }
        } catch (RuntimeException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 422);
        }

        return response()->json($result);
    }
}
