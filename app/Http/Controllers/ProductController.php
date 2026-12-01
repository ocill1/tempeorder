<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    
public function index(Request $request): Response
    {
        $query = Product::query();

        $query->when($request->filled('search'), function ($query) use ($request) {
            $search = $request->input('search');

            $query->where('name', 'like', "%{$search}%");
        });

        $products = $query
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Produk/Index', [
            'products' => $products,
            'filters' => [
                'search' => $request->input('search'),
            ],
        ]);
    }


    public function create(): Response
    {
        return Inertia::render('Produk/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:products,name'],
            'default_price' => ['required', 'numeric', 'min:0'],
        ]);

        Product::create([
            ...$validated,
            'is_active' => true,
        ]);

        return redirect()
            ->route('products.index')
            ->with('success', 'Produk berhasil ditambahkan.');
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('Produk/Edit', [
            'product' => $product,
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                'unique:products,name,' . $product->id,
            ],
            'default_price' => ['required', 'numeric', 'min:0'],
        ]);

        $product->update($validated);

        return redirect()
            ->route('products.index')
            ->with('success', 'Produk berhasil diperbarui.');
    }

    public function deactivate(Product $product): RedirectResponse
    {
        $product->update(['is_active' => false]);

        return redirect()
            ->route('products.index')
            ->with('success', 'Produk berhasil dinonaktifkan.');
    }

    public function activate(Product $product): RedirectResponse
    {
        $product->update(['is_active' => true]);

        return redirect()
            ->route('products.index')
            ->with('success', 'Produk berhasil diaktifkan kembali.');
    }
}
