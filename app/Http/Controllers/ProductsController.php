<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Categories;
use App\Models\Products;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class ProductsController extends Controller
{
    public function index(): Response
    {
        try {
            $products = Products::with('category')->latest()->get();
        } catch (\Throwable $e) {
            Log::error('Failed to load products', ['error' => $e->getMessage()]);

            return Inertia::render('Admin/poducts/index', ['products' => [], 'categories' => []]);
        }

        return Inertia::render('Admin/poducts/index', [
            'products' => $products,
        ]);
    }

    public function create(): Response
    {
        try {
            $categories = Categories::orderBy('name')->get(['id', 'name']);
        } catch (\Throwable $e) {
            Log::error('Failed to load categories for product create', ['error' => $e->getMessage()]);

            return redirect()->route('products.index')->withErrors(['general' => 'Could not load the create page.']);
        }

        return Inertia::render('Admin/poducts/create', [
            'categories' => $categories,
        ]);
    }

    public function store(StoreProductRequest $request)
    {
        try {
            Products::create($request->validated());
        } catch (\Throwable $e) {
            Log::error('Failed to create product', ['error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not create product. Please try again.']);
        }

        return redirect()->route('products.index');
    }

    public function show(Products $product): Response
    {
        try {
            $product->load('category');
        } catch (\Throwable $e) {
            Log::error('Failed to load product', ['id' => $product->id, 'error' => $e->getMessage()]);

            return redirect()->route('products.index')->withErrors(['general' => 'Could not load product details.']);
        }

        return Inertia::render('Admin/poducts/show', [
            'product' => $product,
        ]);
    }

    public function edit(Products $product): Response
    {
        try {
            $categories = Categories::orderBy('name')->get(['id', 'name']);
        } catch (\Throwable $e) {
            Log::error('Failed to load product for editing', ['id' => $product->id, 'error' => $e->getMessage()]);

            return redirect()->route('products.index')->withErrors(['general' => 'Could not load product for editing.']);
        }

        return Inertia::render('Admin/poducts/edit', [
            'product'    => $product,
            'categories' => $categories,
        ]);
    }

    public function update(UpdateProductRequest $request, Products $product)
    {
        try {
            $product->update($request->validated());
        } catch (\Throwable $e) {
            Log::error('Failed to update product', ['id' => $product->id, 'error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not update product. Please try again.']);
        }

        return redirect()->route('products.index');
    }

    public function destroy(Products $product)
    {
        try {
            $product->delete();
        } catch (\Throwable $e) {
            Log::error('Failed to delete product', ['id' => $product->id, 'error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not delete product.']);
        }

        return redirect()->route('products.index');
    }
}
