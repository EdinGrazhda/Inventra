<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Categories;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Log;

class CategoriesApiController extends Controller
{
    public function index(): JsonResponse|AnonymousResourceCollection
    {
        try {
            $categories = Categories::withCount('products')->latest()->get();
        } catch (\Throwable $e) {
            Log::error('API: Failed to load categories', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not load categories. Please try again.'], 500);
        }

        return CategoryResource::collection($categories);
    }

    public function store(StoreCategoryRequest $request): JsonResponse|CategoryResource
    {
        try {
            $category = Categories::create($request->validated());
        } catch (\Throwable $e) {
            Log::error('API: Failed to create category', ['error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not create category. Please try again.'], 500);
        }

        return new CategoryResource($category->loadCount('products'));
    }

    public function show(Categories $category): JsonResponse|CategoryResource
    {
        try {
            $category->load(['products' => fn ($q) => $q->orderBy('name')]);
        } catch (\Throwable $e) {
            Log::error('API: Failed to load category', ['id' => $category->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not load category details. Please try again.'], 500);
        }

        return new CategoryResource($category);
    }

    public function update(UpdateCategoryRequest $request, Categories $category): JsonResponse|CategoryResource
    {
        try {
            $category->update($request->validated());
        } catch (\Throwable $e) {
            Log::error('API: Failed to update category', ['id' => $category->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not update category. Please try again.'], 500);
        }

        return new CategoryResource($category->loadCount('products'));
    }

    public function destroy(Categories $category): JsonResponse
    {
        try {
            $category->delete();
        } catch (\Throwable $e) {
            Log::error('API: Failed to delete category', ['id' => $category->id, 'error' => $e->getMessage()]);

            return response()->json(['message' => 'Could not delete category. It may have related records.'], 500);
        }

        return response()->json(['message' => 'Category deleted.']);
    }
}
