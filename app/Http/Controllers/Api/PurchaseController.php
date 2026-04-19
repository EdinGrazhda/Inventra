<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePurchaseRequest;
use App\Http\Requests\UpdatePurchaseRequest;
use App\Http\Resources\PurchaseResource;
use App\Models\Purchase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Log;

class PurchaseController extends Controller
{
    public function index(): JsonResponse|AnonymousResourceCollection
    {
        try {
            $purchases = Purchase::with(['supplier', 'product'])->latest()->get();
        } catch (\Throwable $e) {
            Log::error('API: Failed to load purchases', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not load purchases. Please try again.'], 500);
        }

        return PurchaseResource::collection($purchases);
    }

    public function store(StorePurchaseRequest $request): JsonResponse|PurchaseResource
    {
        try {
            $purchase = Purchase::create($request->validated());
        } catch (\Throwable $e) {
            Log::error('API: Failed to create purchase', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not create purchase. Please try again.'], 500);
        }

        return new PurchaseResource($purchase->load(['supplier', 'product']));
    }

    public function show(Purchase $purchase): JsonResponse|PurchaseResource
    {
        try {
            $purchase->load(['supplier', 'product']);
        } catch (\Throwable $e) {
            Log::error('API: Failed to load purchase', ['id' => $purchase->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not load purchase details. Please try again.'], 500);
        }

        return new PurchaseResource($purchase);
    }

    public function update(UpdatePurchaseRequest $request, Purchase $purchase): JsonResponse|PurchaseResource
    {
        try {
            $purchase->update($request->validated());
        } catch (\Throwable $e) {
            Log::error('API: Failed to update purchase', ['id' => $purchase->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not update purchase. Please try again.'], 500);
        }

        return new PurchaseResource($purchase->load(['supplier', 'product']));
    }

    public function destroy(Purchase $purchase): JsonResponse
    {
        try {
            $purchase->delete();
        } catch (\Throwable $e) {
            Log::error('API: Failed to delete purchase', ['id' => $purchase->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not delete purchase.'], 500);
        }

        return response()->json(['message' => 'Purchase deleted.']);
    }
}
