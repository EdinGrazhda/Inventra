<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Models\Categories;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class CategoriesController extends Controller
{
    public function index(): Response
    {
        try {
            $categories = Categories::withCount('products')->latest()->get();
        } catch (\Throwable $e) {
            Log::error('Failed to load categories', ['error' => $e->getMessage()]);

            return Inertia::render('Admin/categories/index', ['categories' => []]);
        }

        return Inertia::render('Admin/categories/index', [
            'categories' => $categories,
        ]);
    }

    public function create(): Response
    {
        try {
            return Inertia::render('Admin/categories/create');
        } catch (\Throwable $e) {
            Log::error('Failed to render create category page', ['error' => $e->getMessage()]);

            return redirect()->route('categories.index')->withErrors(['general' => 'Could not load the create page.']);
        }
    }

    public function store(StoreCategoryRequest $request)
    {
        try {
            Categories::create($request->validated());
        } catch (\Throwable $e) {
            Log::error('Failed to create category', ['error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not create category. Please try again.']);
        }

        return redirect()->route('categories.index');
    }

    public function show(Categories $category): Response
    {
        try {
            $category->load(['products' => fn ($q) => $q->orderBy('name')]);
        } catch (\Throwable $e) {
            Log::error('Failed to load category', ['id' => $category->id, 'error' => $e->getMessage()]);

            return redirect()->route('categories.index')->withErrors(['general' => 'Could not load category details.']);
        }

        return Inertia::render('Admin/categories/show', [
            'category' => $category,
        ]);
    }

    public function edit(Categories $category): Response
    {
        try {
            $category->loadCount('products');
        } catch (\Throwable $e) {
            Log::error('Failed to load category for editing', ['id' => $category->id, 'error' => $e->getMessage()]);

            return redirect()->route('categories.index')->withErrors(['general' => 'Could not load category for editing.']);
        }

        return Inertia::render('Admin/categories/edit', [
            'category' => $category,
        ]);
    }

    public function update(UpdateCategoryRequest $request, Categories $category)
    {
        try {
            $category->update($request->validated());
        } catch (\Throwable $e) {
            Log::error('Failed to update category', ['id' => $category->id, 'error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not update category. Please try again.']);
        }

        return redirect()->route('categories.index');
    }

    public function destroy(Categories $category)
    {
        try {
            $category->delete();
        } catch (\Throwable $e) {
            Log::error('Failed to delete category', ['id' => $category->id, 'error' => $e->getMessage()]);

            return redirect()->back()->withErrors(['general' => 'Could not delete category. It may have related records.']);
        }

        return redirect()->route('categories.index');
    }
}
