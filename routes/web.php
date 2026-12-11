<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\CustomerPriceController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PaymentController;
use Inertia\Inertia;

Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

Route::prefix('orders')->name('orders.')->group(function () {
    Route::get('/', [OrderController::class, 'index'])->name('index');
    Route::get('/create', [OrderController::class, 'create'])->name('create');
    Route::post('/', [OrderController::class, 'store'])->name('store');
    Route::get('/{order}', [OrderController::class, 'show'])->name('show');

    Route::patch('/{order}/deliver', [OrderController::class, 'deliver'])->name('deliver');
    Route::patch('/{order}/cancel', [OrderController::class, 'cancel'])->name('cancel');
});

Route::prefix('payments')->name('payments.')->group(function () {
    Route::get('/', [PaymentController::class, 'index'])->name('index');
    Route::get('/create', [PaymentController::class, 'create'])->name('create');
    Route::post('/', [PaymentController::class, 'store'])->name('store');

    Route::get('/{payment}', [PaymentController::class, 'show'])->name('show');
    Route::post('/{payment}/allocations', [PaymentController::class, 'storeAllocation'])->name('allocations.store');

    Route::patch('/{payment}/allocations/{allocation}/deactivate', [PaymentController::class, 'deactivateAllocation'])->name('allocations.deactivate');
    Route::patch('/{payment}/void', [PaymentController::class, 'voidPayment'])->name('void');
});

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