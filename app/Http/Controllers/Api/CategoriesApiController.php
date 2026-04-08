<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Categories;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoriesApiController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $categories = Categories::withCount('products')->latest()->get();

        return CategoryResource::collection($categories);
    }

    public function store(StoreCategoryRequest $request): CategoryResource
    {
        $category = Categories::create($request->validated());

        return new CategoryResource($category->loadCount('products'));
    }

    public function show(Categories $category): CategoryResource
    {
        $category->load(['products' => fn ($q) => $q->orderBy('name')]);

        return new CategoryResource($category);
    }

    public function update(UpdateCategoryRequest $request, Categories $category): CategoryResource
    {
        $category->update($request->validated());

        return new CategoryResource($category->loadCount('products'));
    }

    public function destroy(Categories $category): JsonResponse
    {
        $category->delete();

        return response()->json(['message' => 'Category deleted.'], 200);
    }
}
