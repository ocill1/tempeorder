<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    /**
     * Menampilkan daftar pelanggan.
     */
    /**
 * Menampilkan form tambah pelanggan.
 */

/**
 * Menampilkan daftar pelanggan melalui Inertia.
 */
public function index(Request $request): Response
    {
        $customers = Customer::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->search;

                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when($request->has('is_active'), function ($query) use ($request) {
                $query->where(
                    'is_active',
                    $request->boolean('is_active')
                );
            })
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Pelanggan/Index', [
            'customers' => $customers,
            'filters' => [
                'search' => $request->search,
                'is_active' => $request->input('is_active'),
            ],
        ]);
    }

    public function create(): Response
        {
            return Inertia::render('Pelanggan/Create');
        }
    /**
     * Menyimpan pelanggan baru.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'contact_person' => ['nullable', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $customer = Customer::create($validated);

        return response()->json([
            'message' => 'Pelanggan berhasil ditambahkan.',
            'data' => $customer,
        ], 201);
    }

    /**
     * Menampilkan detail pelanggan.
     */
    public function show(Customer $customer): JsonResponse
    {
        return response()->json([
            'data' => $customer,
        ]);
    }

    /**
     * Memperbarui data pelanggan.
     */
    public function update(Request $request, Customer $customer): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'contact_person' => ['nullable', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $customer->update($validated);

        return response()->json([
            'message' => 'Data pelanggan berhasil diperbarui.',
            'data' => $customer->fresh(),
        ]);
    }

    /**
     * Menonaktifkan pelanggan.
     */
    public function deactivate(Customer $customer): JsonResponse
    {
        if (! $customer->is_active) {
            return response()->json([
                'message' => 'Pelanggan sudah tidak aktif.',
            ], 422);
        }

        $customer->update([
            'is_active' => false,
        ]);

        return response()->json([
            'message' => 'Pelanggan berhasil dinonaktifkan.',
        ]);
    }
}
