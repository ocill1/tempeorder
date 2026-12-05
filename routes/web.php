<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\CustomerPriceController;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Dashboard');
})->name('dashboard');

Route::prefix('customers')->name('customers.')->group(function () {
    Route::get('/', [CustomerController::class, 'index'])->name('index');
    Route::get('/create', [CustomerController::class, 'create'])->name('create');
    Route::post('/', [CustomerController::class, 'store'])->name('store');

    Route::get('/{customer}/edit', [CustomerController::class, 'edit'])->name('edit');
    Route::get('/{customer}', [CustomerController::class, 'show'])->name('show');

    Route::put('/{customer}', [CustomerController::class, 'update'])->name('update');
    Route::patch('/{customer}/deactivate', [CustomerController::class, 'deactivate'])->name('deactivate');
    Route::patch('/{customer}/activate', [CustomerController::class, 'activate'])->name('activate');

    Route::put('/{customer}/prices/{product}', [CustomerPriceController::class, 'update'])->name('prices.update');
    Route::delete('/{customer}/prices/{product}', [CustomerPriceController::class, 'reset'])->name('prices.reset');
});

Route::prefix('products')->name('products.')->group(function () {
    Route::get('/', [ProductController::class, 'index'])->name('index');
    Route::get('/create', [ProductController::class, 'create'])->name('create');
    Route::post('/', [ProductController::class, 'store'])->name('store');

    Route::get('/{product}/edit', [ProductController::class, 'edit'])->name('edit');
    Route::put('/{product}', [ProductController::class, 'update'])->name('update');

    Route::patch('/{product}/deactivate', [ProductController::class, 'deactivate'])->name('deactivate');
    Route::patch('/{product}/activate', [ProductController::class, 'activate'])->name('activate');
});