<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    /**
     * Daftar pesanan.
     */
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
            'status' => ['nullable', 'in:dibuat,diserahkan,dibatalkan'],
            'payment_status' => ['nullable', 'in:belum_bayar,sebagian,lunas'],
        ]);

        $query = Order::query()
            ->with('customer:id,name')
            ->withSum([
                'orderItems as total_amount' => function ($query) {
                    $query->where('is_bonus', false);
                },
            ], DB::raw('quantity * unit_price'))
            ->withSum([
                'orderItems as total_items' => function ($query) {
                    $query->where('is_bonus', false);
                },
            ], 'quantity')
            ->withSum([
                'paymentAllocations as paid_amount' => function ($query) {
                    $query->where('status', 'active')
                        ->whereHas('payment', function ($paymentQuery) {
                            $paymentQuery->whereNull('voided_at');
                        });
                },
            ], 'amount');

        // Cari berdasarkan nomor pesanan atau nama pelanggan.
        $query->when($filters['search'] ?? null, function ($query, $search) {
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                    ->orWhereHas('customer', function ($customerQuery) use ($search) {
                        $customerQuery->where('name', 'like', "%{$search}%");
                    });
            });
        });

        // Filter rentang tanggal pengiriman.
        $query->when($filters['date_from'] ?? null, function ($query, $date) {
            $query->whereDate('delivery_date', '>=', $date);
        });

        $query->when($filters['date_to'] ?? null, function ($query, $date) {
            $query->whereDate('delivery_date', '<=', $date);
        });

        // Filter status pesanan.
        $query->when($filters['status'] ?? null, function ($query, $status) {
            $query->where('status', $status);
        });

        // Filter status pembayaran berdasarkan nilai alokasi aktif.
        $query->when($filters['payment_status'] ?? null, function ($query, $status) {
            if ($status === 'belum_bayar') {
                $query->havingRaw('COALESCE(paid_amount, 0) <= 0');
            } elseif ($status === 'sebagian') {
                $query->havingRaw(
                    'COALESCE(paid_amount, 0) > 0
                    AND COALESCE(paid_amount, 0) < COALESCE(total_amount, 0)'
                );
            } elseif ($status === 'lunas') {
                $query->havingRaw(
                    'COALESCE(paid_amount, 0) > 0
                    AND COALESCE(paid_amount, 0) >= COALESCE(total_amount, 0)'
                );
            }
        });

        $orders = $query
            ->latest('delivery_date')
            ->latest('id')
            ->paginate(15)
            ->withQueryString();

        $orders->through(function ($order) {
            $total = (float) ($order->total_amount ?? 0);
            $paid = (float) ($order->paid_amount ?? 0);

            $order->setAttribute('paid_amount', $paid);
            $order->setAttribute('remaining_amount', max(0, $total - $paid));

            $order->setAttribute(
                'payment_status',
                $paid <= 0
                    ? 'Belum Bayar'
                    : ($paid >= $total ? 'Lunas' : 'Sebagian')
            );

            return $order;
        });

        return Inertia::render('Pesanan/Index', [
            'orders' => $orders,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'date_from' => $filters['date_from'] ?? '',
                'date_to' => $filters['date_to'] ?? '',
                'status' => $filters['status'] ?? '',
                'payment_status' => $filters['payment_status'] ?? '',
            ],
        ]);
    }



    /**
     * Form tambah pesanan.
     */
    public function create(): Response
    {
        $customers = Customer::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'phone', 'address']);

        $products = Product::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'default_price']);

        $customerPrices = \App\Models\CustomerPrice::query()
            ->get(['customer_id', 'product_id', 'price']);

        return Inertia::render('Pesanan/Create', [
            'customers' => $customers,
            'products' => $products,
            'customerPrices' => $customerPrices,
        ]);
    }

    /**
     * Simpan pesanan baru.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_id' => [
                'required',
                'exists:customers,id',
            ],
            'delivery_date' => [
                'required',
                'date',
            ],
            'delivery_method' => [
                'required',
                'in:diantar,diambil',
            ],
            'delivery_address' => [
                'required',
                'string',
            ],
            'notes' => [
                'nullable',
                'string',
            ],
            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'items.*.product_id' => [
                'required',
                'exists:products,id',
            ],
            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],
            'items.*.is_bonus' => [
                'required',
                'boolean',
            ],
        ]);

        $customer = Customer::query()
            ->where('is_active', true)
            ->findOrFail($validated['customer_id']);

        $order = DB::transaction(function () use ($validated, $customer) {
            // Nomor pesanan unik.
            do {
                $orderNumber = 'ORD-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6));
            } while (Order::where('order_number', $orderNumber)->exists());

            $order = Order::create([
                'order_number' => $orderNumber,
                'customer_id' => $customer->id,
                'delivery_date' => $validated['delivery_date'],
                'delivery_method' => $validated['delivery_method'],
                'delivery_address' => $validated['delivery_address'],
                'status' => 'dibuat',
                'notes' => $validated['notes'] ?? null,
                'created_by' => auth()->id(),
            ]);

            foreach ($validated['items'] as $item) {
                $product = Product::query()
                    ->where('is_active', true)
                    ->findOrFail($item['product_id']);

                $isBonus = (bool) $item['is_bonus'];

                $customerPrice = null;
                $unitPrice = 0;

                if (!$isBonus) {
                    $customerPrice = \App\Models\CustomerPrice::query()
                        ->where('customer_id', $customer->id)
                        ->where('product_id', $product->id)
                        ->first();

                    $unitPrice = $customerPrice
                        ? $customerPrice->price
                        : $product->default_price;
                }

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'customer_price_id' => $customerPrice?->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $unitPrice,
                    'is_bonus' => $isBonus,
                ]);
            }

            return $order;
        });

        return redirect()
            ->route('orders.index')
            ->with('success', 'Pesanan berhasil dibuat.');
    }

    /**
     * Detail pesanan.
     */
    public function show(Order $order): Response
    {
        $order->load([
            'customer',
            'orderItems.product',
            'createdBy:id,name',
        ]);

        $totalAmount = $order->orderItems
            ->where('is_bonus', false)
            ->sum(function ($item) {
                return (float) $item->quantity * (float) $item->unit_price;
            });

        $paidAmount = $order->paymentAllocations()
            ->where('status', 'active')
            ->whereHas('payment', function ($query) {
                $query->whereNull('voided_at');
            })
            ->sum('amount');

        $paidAmount = (float) $paidAmount;

        $order->setAttribute('total_amount', $totalAmount);
        $order->setAttribute('paid_amount', $paidAmount);
        $order->setAttribute('remaining_amount', max(0, $totalAmount - $paidAmount));

        $order->setAttribute(
            'payment_status',
            $paidAmount <= 0
                ? 'Belum Bayar'
                : ($paidAmount >= $totalAmount ? 'Lunas' : 'Sebagian')
        );


        $auditLogs = AuditLog::query()
            ->where('auditable_type', Order::class)
            ->where('auditable_id', $order->id)
            ->with('user:id,name')
            ->orderBy('created_at')
            ->get([
                'id',
                'user_id',
                'action',
                'old_values',
                'new_values',
                'reason',
                'created_at',
            ]);

        return Inertia::render('Pesanan/Show', [
            'order' => $order,
            'auditLogs' => $auditLogs,
        ]);
    }

    /**
     * Tandai pesanan sudah diserahkan.
     */
    public function deliver(Order $order): RedirectResponse
    {
        DB::transaction(function () use ($order) {
            $order = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);

            if ($order->status !== 'dibuat') {
                throw ValidationException::withMessages([
                    'status' => 'Hanya pesanan berstatus Dibuat yang bisa diserahkan.',
                ]);
            }

            $oldStatus = $order->status;

            $order->update([
                'status' => 'diserahkan',
            ]);

            AuditLog::create([
                'user_id' => auth()->id(),
                'auditable_type' => Order::class,
                'auditable_id' => $order->id,
                'action' => 'status_changed',
                'old_values' => [
                    'status' => $oldStatus,
                ],
                'new_values' => [
                    'status' => 'diserahkan',
                ],
            ]);
        });

        return redirect()
            ->back()
            ->with('success', 'Pesanan berhasil ditandai sudah diserahkan.');
    }

    /**
     * Batalkan pesanan.
     */
    public function cancel(Request $request, Order $order): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ]);

        DB::transaction(function () use ($order, $validated) {
            $order = Order::query()
                ->lockForUpdate()
                ->findOrFail($order->id);

            if ($order->status !== 'dibuat') {
                throw ValidationException::withMessages([
                    'status' => 'Hanya pesanan berstatus Dibuat yang bisa dibatalkan.',
                ]);
            }

            $oldStatus = $order->status;

            $order->update([
                'status' => 'dibatalkan',
            ]);

            AuditLog::create([
                'user_id' => auth()->id(),
                'auditable_type' => Order::class,
                'auditable_id' => $order->id,
                'action' => 'status_changed',
                'old_values' => [
                    'status' => $oldStatus,
                ],
                'new_values' => [
                    'status' => 'dibatalkan',
                ],
                'reason' => $validated['reason'] ?? null,
            ]);
        });

        return redirect()
            ->back()
            ->with('success', 'Pesanan berhasil dibatalkan.');
    }
}
