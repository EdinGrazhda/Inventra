<?php

use App\Http\Controllers\Api\CategoriesApiController;
use App\Http\Controllers\Api\ProductsController as ProductsApiController;
use App\Http\Controllers\Api\PurchaseController as PurchaseApiController;
use App\Http\Controllers\Api\SupplierController as SupplierApiController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'auth:web'])->group(function () {
    Route::apiResource('categories', CategoriesApiController::class);
    Route::apiResource('products', ProductsApiController::class);
    Route::patch('products/{product}/quantity', [ProductsApiController::class, 'updateQuantity']);
    Route::apiResource('suppliers', SupplierApiController::class);
    Route::apiResource('purchases', PurchaseApiController::class);
});
