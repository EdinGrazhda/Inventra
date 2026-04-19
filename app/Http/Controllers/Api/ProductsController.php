<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Products;
use App\Models\Sale;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Log;

class ProductsController extends Controller
{
    public function index(): JsonResponse|AnonymousResourceCollection
    {
        try {
            $products = Products::with('category')->latest()->get();
        } catch (\Throwable $e) {
            Log::error('API: Failed to load products', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not load products. Please try again.'], 500);
        }

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request): JsonResponse|ProductResource
    {
        try {
            $product = Products::create($request->validated());
        } catch (\Throwable $e) {
            Log::error('API: Failed to create product', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not create product. Please try again.'], 500);
        }

        return new ProductResource($product->load('category'));
    }

    public function show(Products $product): JsonResponse|ProductResource
    {
        try {
            $product->load('category');
        } catch (\Throwable $e) {
            Log::error('API: Failed to load product', ['id' => $product->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not load product details. Please try again.'], 500);
        }

        return new ProductResource($product);
    }

    public function update(UpdateProductRequest $request, Products $product): JsonResponse|ProductResource
    {
        try {
            $product->update($request->validated());
        } catch (\Throwable $e) {
            Log::error('API: Failed to update product', ['id' => $product->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not update product. Please try again.'], 500);
        }

        return new ProductResource($product->load('category'));
    }

    public function destroy(Products $product): JsonResponse
    {
        try {
            $product->delete();
        } catch (\Throwable $e) {
            Log::error('API: Failed to delete product', ['id' => $product->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not delete product.'], 500);
        }

        return response()->json(['message' => 'Product deleted.']);
    }

    public function updateQuantity(\Illuminate\Http\Request $request, Products $product): JsonResponse|ProductResource
    {
        $data = $request->validate([
            'delta' => ['required', 'integer'],
        ]);

        $newQty = $product->quantity + $data['delta'];

        if ($newQty < 0) {
            return response()->json(['message' => 'Quantity cannot be negative.'], 422);
        }

        try {
            $product->update(['quantity' => $newQty]);

            // Record a sale when quantity decreases
            if ($data['delta'] < 0) {
                $soldQty = abs($data['delta']);
                Sale::create([
                    'product_id'  => $product->id,
                    'quantity'    => $soldQty,
                    'unit_price'  => $product->price,
                    'total_price' => $product->price * $soldQty,
                ]);
            }
        } catch (\Throwable $e) {
            Log::error('API: Failed to update product quantity', ['id' => $product->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not update quantity.'], 500);
        }

        return new ProductResource($product->load('category'));
    }
}
