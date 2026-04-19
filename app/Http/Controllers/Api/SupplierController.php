<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSupplierRequest;
use App\Http\Requests\UpdateSupplierRequest;
use App\Http\Resources\SupplierResource;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Log;

class SupplierController extends Controller
{
    public function index(): JsonResponse|AnonymousResourceCollection
    {
        try {
            $suppliers = Supplier::latest()->get();
        } catch (\Throwable $e) {
            Log::error('API: Failed to load suppliers', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not load suppliers. Please try again.'], 500);
        }

        return SupplierResource::collection($suppliers);
    }

    public function store(StoreSupplierRequest $request): JsonResponse|SupplierResource
    {
        try {
            $supplier = Supplier::create($request->validated());
        } catch (\Throwable $e) {
            Log::error('API: Failed to create supplier', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not create supplier. Please try again.'], 500);
        }

        return new SupplierResource($supplier);
    }

    public function show(Supplier $supplier): JsonResponse|SupplierResource
    {
        return new SupplierResource($supplier);
    }

    public function update(UpdateSupplierRequest $request, Supplier $supplier): JsonResponse|SupplierResource
    {
        try {
            $supplier->update($request->validated());
        } catch (\Throwable $e) {
            Log::error('API: Failed to update supplier', ['id' => $supplier->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not update supplier. Please try again.'], 500);
        }

        return new SupplierResource($supplier);
    }

    public function destroy(Supplier $supplier): JsonResponse
    {
        try {
            $supplier->delete();
        } catch (\Throwable $e) {
            Log::error('API: Failed to delete supplier', ['id' => $supplier->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not delete supplier.'], 500);
        }

        return response()->json(['message' => 'Supplier deleted.']);
    }
}
