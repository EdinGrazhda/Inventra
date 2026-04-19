<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePurchaseRequest;
use App\Http\Requests\UpdatePurchaseRequest;
use App\Models\Products;
use App\Models\Purchase;
use App\Models\Supplier;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseController extends Controller
{
    public function index(): Response
    {
        try {
            $purchases = Purchase::with(['supplier', 'product'])->latest()->get();
        } catch (\Throwable $e) {
            Log::error('Failed to load purchases', ['error' => $e->getMessage()]);

            return Inertia::render('Admin/purchases/index', ['purchases' => []]);
        }

        return Inertia::render('Admin/purchases/index', [
            'purchases' => $purchases,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/purchases/create', [
            'suppliers' => Supplier::orderBy('name')->get(['id', 'name']),
            'products'  => Products::orderBy('name')->get(['id', 'name', 'sku']),
        ]);
    }

    public function store(StorePurchaseRequest $request)
    {
        try {
            Purchase::create($request->validated());
        } catch (\Throwable $e) {
            Log::error('Failed to create purchase', ['error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not create purchase. Please try again.']);
        }

        return redirect()->route('purchases.index');
    }

    public function show(Purchase $purchase): Response
    {
        return Inertia::render('Admin/purchases/show', [
            'purchase' => $purchase->load(['supplier', 'product']),
        ]);
    }

    public function edit(Purchase $purchase): Response
    {
        return Inertia::render('Admin/purchases/edit', [
            'purchase'  => $purchase->load(['supplier', 'product']),
            'suppliers' => Supplier::orderBy('name')->get(['id', 'name']),
            'products'  => Products::orderBy('name')->get(['id', 'name', 'sku']),
        ]);
    }

    public function update(UpdatePurchaseRequest $request, Purchase $purchase)
    {
        try {
            $purchase->update($request->validated());
        } catch (\Throwable $e) {
            Log::error('Failed to update purchase', ['id' => $purchase->id, 'error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not update purchase. Please try again.']);
        }

        return redirect()->route('purchases.index');
    }

    public function destroy(Purchase $purchase)
    {
        try {
            $purchase->delete();
        } catch (\Throwable $e) {
            Log::error('Failed to delete purchase', ['id' => $purchase->id, 'error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not delete purchase.']);
        }

        return redirect()->route('purchases.index');
    }
}
