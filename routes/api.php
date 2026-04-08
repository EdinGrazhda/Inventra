<?php

use App\Http\Controllers\Api\CategoriesApiController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::apiResource('categories', CategoriesApiController::class);
});
