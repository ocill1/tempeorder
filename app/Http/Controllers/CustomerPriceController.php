<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Product;
use App\Models\CustomerPrice;
use App\Models\CustomerPriceHistory;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class CustomerPriceController extends Controller
{
    /**
     * Membuat atau memperbarui harga khusus pelanggan.
     */
    public function update(
        Request $request,
        Customer $customer,
        Product $product
    ): RedirectResponse {
        $validated = $request->validate([
            'price' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($customer, $product, $validated) {
            $customerPrice = CustomerPrice::query()
                ->where('customer_id', $customer->id)
                ->where('product_id', $product->id)
                ->first();

            $oldPrice = $customerPrice
                ? $customerPrice->price
                : $product->default_price;

            $newPrice = $validated['price'];

            // Simpan harga khusus.
            CustomerPrice::updateOrCreate(
                [
                    'customer_id' => $customer->id,
                    'product_id' => $product->id,
                ],
                [
                    'price' => $newPrice,
                ]
            );

            // Catat riwayat jika harga benar-benar berubah.
            if ((float) $oldPrice !== (float) $newPrice) {
                CustomerPriceHistory::create([
                    'customer_id' => $customer->id,
                    'product_id' => $product->id,
                    'old_price' => $oldPrice,
                    'new_price' => $newPrice,
                    'changed_by' => auth()->id(),
                ]);
            }
        });

        return redirect()
            ->route('customers.show', $customer)
            ->with('success', 'Harga khusus berhasil disimpan.');
    }

    /**
     * Menghapus harga khusus dan kembali ke harga standar.
     */
    public function reset(
        Customer $customer,
        Product $product
    ): RedirectResponse {
        DB::transaction(function () use ($customer, $product) {
            $customerPrice = CustomerPrice::query()
                ->where('customer_id', $customer->id)
                ->where('product_id', $product->id)
                ->first();

            if (!$customerPrice) {
                return;
            }

            $oldPrice = $customerPrice->price;
            $newPrice = $product->default_price;

            // Catat perubahan kembali ke harga standar.
            if ((float) $oldPrice !== (float) $newPrice) {
                CustomerPriceHistory::create([
                    'customer_id' => $customer->id,
                    'product_id' => $product->id,
                    'old_price' => $oldPrice,
                    'new_price' => $newPrice,
                    'changed_by' => auth()->id(),
                ]);
            }

            $customerPrice->delete();
        });

        return redirect()
            ->route('customers.show', $customer)
            ->with('success', 'Harga pelanggan dikembalikan ke harga standar.');
    }
}
