<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Models\Categories;
use Inertia\Inertia;
use Inertia\Response;

class CategoriesController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/categories/index', [
            'categories' => Categories::withCount('products')->latest()->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/categories/create');
    }

    public function store(StoreCategoryRequest $request)
    {
        Categories::create($request->validated());

        return redirect()->route('categories.index');
    }

    public function show(Categories $category): Response
    {
        return Inertia::render('Admin/categories/show', [
            'category' => $category->load(['products' => fn ($q) => $q->orderBy('name')]),
        ]);
    }

    public function edit(Categories $category): Response
    {
        return Inertia::render('Admin/categories/edit', [
            'category' => $category,
        ]);
    }

    public function update(UpdateCategoryRequest $request, Categories $category)
    {
        $category->update($request->validated());

        return redirect()->route('categories.index');
    }

    public function destroy(Categories $category)
    {
        $category->delete();

        return redirect()->route('categories.index');
    }
}

