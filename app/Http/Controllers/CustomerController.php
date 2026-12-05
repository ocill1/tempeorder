<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    /**
     * Menampilkan daftar pelanggan.
     */
    public function index(Request $request): Response
    {
        // Default halaman: hanya pelanggan aktif.
        $status = $request->query('is_active', '1');

        $query = Customer::query();

        // Pencarian berdasarkan nama atau nomor telepon.
        $query->when($request->filled('search'), function ($query) use ($request) {
            $search = $request->input('search');

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        });

        // Filter status pelanggan.
        if ($status !== 'all') {
            $query->where('is_active', $status === '1');
        }

        $customers = $query
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Pelanggan/Index', [
            'customers' => $customers,
            'filters' => [
                'search' => $request->input('search'),
                'is_active' => $status === 'all'
                    ? null
                    : $status === '1',
            ],
        ]);
    }

    /**
     * Menampilkan form tambah pelanggan.
     */
    public function create(): Response
    {
        return Inertia::render('Pelanggan/Create');
    }

    /**
     * Menyimpan pelanggan baru.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20'],
            'address' => ['required', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        Customer::create($validated);

        return redirect()
            ->route('customers.index')
            ->with('success', 'Pelanggan berhasil ditambahkan.');
    }

    /**
     * Menampilkan detail pelanggan.
     */
    
public function show(Customer $customer): Response
    {
        $products = \App\Models\Product::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get()
            ->map(function ($product) use ($customer) {
                $customerPrice = \App\Models\CustomerPrice::query()
                    ->where('customer_id', $customer->id)
                    ->where('product_id', $product->id)
                    ->first();

                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'default_price' => $product->default_price,
                    'customer_price' => $customerPrice?->price,
                    'has_special_price' => $customerPrice !== null,
                ];
            });

        return Inertia::render('Pelanggan/Show', [
            'customer' => $customer,
            'products' => $products,
        ]);
    }


    /**
     * Menampilkan form edit pelanggan.
     */
    public function edit(Customer $customer): Response
    {
        return Inertia::render('Pelanggan/Edit', [
            'customer' => $customer,
        ]);
    }

    /**
     * Memperbarui data pelanggan.
     */
    public function update(
        Request $request,
        Customer $customer
    ): RedirectResponse {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'contact_person' => ['nullable', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $customer->update($validated);

        return redirect()
            ->route('customers.show', $customer)
            ->with('success', 'Data pelanggan berhasil diperbarui.');
    }

    /**
     * Menonaktifkan pelanggan.
     */
    public function deactivate(Customer $customer): RedirectResponse
    {
        $customer->update([
            'is_active' => false,
        ]);

        return redirect()
            ->route('customers.show', $customer)
            ->with('success', 'Pelanggan berhasil dinonaktifkan.');
    }

    /**
     * Mengaktifkan kembali pelanggan.
     */
    public function activate(Customer $customer): RedirectResponse
    {
        $customer->update([
            'is_active' => true,
        ]);

        return redirect()
            ->route('customers.show', $customer)
            ->with('success', 'Pelanggan berhasil diaktifkan kembali.');
    }
}
