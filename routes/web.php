<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CustomerController;
use Inertia\Inertia;

Route::get('/csrf-token', function () {
    return response()->json([
        'token' => csrf_token(),
    ]);
});


Route::prefix('customers')->name('customers.')->group(function () {
    Route::get('/', [CustomerController::class, 'index'])->name('index');
    Route::get('/create', [CustomerController::class, 'create'])->name('create');
    Route::post('/', [CustomerController::class, 'store'])->name('store');

    Route::get('/{customer}/edit', [CustomerController::class, 'edit'])->name('edit');
    Route::get('/{customer}', [CustomerController::class, 'show'])->name('show');

    Route::put('/{customer}', [CustomerController::class, 'update'])->name('update');
    Route::patch('/{customer}/deactivate', [CustomerController::class, 'deactivate'])->name('deactivate');
});