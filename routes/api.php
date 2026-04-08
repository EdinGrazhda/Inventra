<?php

use App\Http\Controllers\Api\CategoriesApiController;
use App\Http\Controllers\Api\ProductsController as ProductsApiController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth:web'])->group(function () {
    Route::apiResource('categories', CategoriesApiController::class);
    Route::apiResource('products', ProductsApiController::class);
});
