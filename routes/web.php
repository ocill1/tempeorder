<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CustomerController;
use Inertia\Inertia;

Route::get('/csrf-token', function () {
    return response()->json([
        'token' => csrf_token(),
    ]);
});


Route::prefix('customers')->group(function () {
    // Menampilkan daftar pelanggan
    Route::get('/', [CustomerController::class, 'index'])
        ->name('customers.index');

    // Menampilkan form tambah pelanggan
    Route::get('/create', [CustomerController::class, 'create'])
        ->name('customers.create');

    // Menyimpan pelanggan baru
    Route::post('/', [CustomerController::class, 'store'])
        ->name('customers.store');

    // Detail pelanggan
    Route::get('/{customer}', [CustomerController::class, 'show']);

    // Memperbarui pelanggan
    Route::put('/{customer}', [CustomerController::class, 'update']);

    // Menonaktifkan pelanggan
    Route::patch('/{customer}/deactivate', [CustomerController::class, 'deactivate']);
});

Route::get('/', function () {
    return Inertia::render('Dashboard');
});