<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Payment;
use App\Models\Order;
use App\Models\OpeningBalance;
use App\Models\PaymentAllocation;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;


class PaymentController extends Controller
{
    /**
     * Daftar pembayaran.
     */
    public function index(): Response
    {
        $payments = Payment::query()
            ->with('customer:id,name')
            ->withSum([
                'allocations as allocated_amount' => function ($query) {
                    $query->where('status', 'active')
                        ->whereHas('payment', function ($paymentQuery) {
                            $paymentQuery->whereNull('voided_at');
                        });
                },
            ], 'amount')
            ->latest('payment_date')
            ->latest('id')
            ->paginate(15);

        return Inertia::render('Pembayaran/Index', [
            'payments' => $payments,
        ]);
    }

    /**
     * Form tambah pembayaran.
     */
    public function create(): Response
    {
        $customers = Customer::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'phone']);

        return Inertia::render('Pembayaran/Create', [
            'customers' => $customers,
        ]);
    }

  /**
   * Detail pembayaran dan informasi alokasi.
   */
  public function show(Payment $payment): Response
    {
        $payment->load([
            'customer:id,name,phone',
            'recordedBy:id,name',
            'allocations' => function ($query) {
              $query->with([
                  'order:id,order_number,delivery_date',
                  'openingBalance:id,customer_id,amount',
              ]);
            },
        ]);

        $allocatedAmount = $payment->voided_at
        ? 0
        : $payment->allocations
            ->where('status', 'active')
            ->sum('amount');

        $orders = Order::query()
            ->where('customer_id', $payment->customer_id)
            ->where('status', 'diserahkan')
            ->with('orderItems')
            ->orderByDesc('delivery_date')
            ->get();

        $allocatedByOrder = PaymentAllocation::query()
            ->selectRaw('order_id, SUM(amount) as allocated_amount')
            ->whereNotNull('order_id')
            ->where('status', 'active')
            ->whereHas('payment', function ($query) {
                $query->whereNull('voided_at');
            })
            ->groupBy('order_id')
            ->pluck('allocated_amount', 'order_id');

        $eligibleOrders = $orders->map(function ($order) use ($allocatedByOrder) {
            $total = $order->orderItems
                ->where('is_bonus', false)
                ->sum(fn ($item) => (float) $item->quantity * (float) $item->unit_price);

            $allocated = (float) ($allocatedByOrder[$order->id] ?? 0);

            return [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'delivery_date' => $order->delivery_date,
                'total_amount' => $total,
                'allocated_amount' => $allocated,
                'remaining_amount' => max(0, $total - $allocated),
            ];
        })->filter(fn ($order) => $order['remaining_amount'] > 0)->values();

        $openingBalance = OpeningBalance::query()
            ->where('customer_id', $payment->customer_id)
            ->first();

        $openingBalanceData = null;

        if ($openingBalance) {
            $allocatedOpeningBalance = PaymentAllocation::query()
                ->where('opening_balance_id', $openingBalance->id)
                ->where('status', 'active')
                ->whereHas('payment', fn ($query) => $query->whereNull('voided_at'))
                ->sum('amount');

            $openingBalanceData = [
                'id' => $openingBalance->id,
                'amount' => (float) $openingBalance->amount,
                'allocated_amount' => (float) $allocatedOpeningBalance,
                'remaining_amount' => max(
                    0,
                    (float) $openingBalance->amount - (float) $allocatedOpeningBalance
                ),
            ];
        }

        return Inertia::render('Pembayaran/Show', [
            'payment' => $payment,
            'allocatedAmount' => (float) $allocatedAmount,
            'remainingPayment' => $payment->voided_at
                ? 0
                : max(0, (float) $payment->amount - (float) $allocatedAmount),
            'eligibleOrders' => $eligibleOrders,
            'openingBalance' => $openingBalanceData,
        ]);
    }

    /**
     * Menyimpan alokasi pembayaran secara manual.
     */
    public function storeAllocation(Request $request, Payment $payment): RedirectResponse
    {
        $validated = $request->validate([
            'target_type' => ['required', 'in:order,opening_balance'],
            'target_id' => ['required', 'integer'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:999999999999.99'],
        ]);

        DB::transaction(function () use ($validated, $payment) {
            $payment = Payment::query()
                ->lockForUpdate()
                ->findOrFail($payment->id);

            if ($payment->voided_at !== null) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'amount' => 'Pembayaran yang dibatalkan tidak dapat dialokasikan.',
                ]);
            }

            $alreadyAllocated = PaymentAllocation::query()
                ->where('payment_id', $payment->id)
                ->where('status', 'active')
                ->sum('amount');

            $remainingPayment = (float) $payment->amount - (float) $alreadyAllocated;
            $amount = (float) $validated['amount'];

            if ($amount > $remainingPayment) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'amount' => 'Nominal alokasi melebihi sisa pembayaran.',
                ]);
            }

            if ($validated['target_type'] === 'order') {
                $order = Order::query()
                    ->lockForUpdate()
                    ->findOrFail($validated['target_id']);

                if (
                    $order->customer_id !== $payment->customer_id ||
                    $order->status !== 'diserahkan'
                ) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'target_id' => 'Pesanan tidak valid untuk pembayaran pelanggan ini.',
                    ]);
                }

                $orderTotal = $order->orderItems()
                    ->where('is_bonus', false)
                    ->get()
                    ->sum(fn ($item) => (float) $item->quantity * (float) $item->unit_price);

                $orderAllocated = PaymentAllocation::query()
                    ->where('order_id', $order->id)
                    ->where('status', 'active')
                    ->whereHas('payment', fn ($query) => $query->whereNull('voided_at'))
                    ->sum('amount');

                $remainingOrder = (float) $orderTotal - (float) $orderAllocated;

                if ($amount > $remainingOrder) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'amount' => 'Nominal alokasi melebihi sisa piutang pesanan.',
                    ]);
                }

                $existing = PaymentAllocation::query()
                    ->where('payment_id', $payment->id)
                    ->where('order_id', $order->id)
                    ->first();

                if ($existing && $existing->status === 'active') {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'target_id' => 'Pesanan ini sudah dialokasikan dari pembayaran tersebut.',
                    ]);
                }

                if ($existing) {
                    $existing->update([
                        'amount' => $amount,
                        'status' => 'active',
                        'deactivated_at' => null,
                        'deactivation_reason' => null,
                    ]);
                } else {
                    PaymentAllocation::create([
                        'payment_id' => $payment->id,
                        'order_id' => $order->id,
                        'amount' => $amount,
                        'status' => 'active',
                    ]);
                }

                return;
            }

            $openingBalance = OpeningBalance::query()
                ->where('customer_id', $payment->customer_id)
                ->lockForUpdate()
                ->findOrFail($validated['target_id']);

            $openingAllocated = PaymentAllocation::query()
                ->where('opening_balance_id', $openingBalance->id)
                ->where('status', 'active')
                ->whereHas('payment', fn ($query) => $query->whereNull('voided_at'))
                ->sum('amount');

            $remainingOpeningBalance =
                (float) $openingBalance->amount - (float) $openingAllocated;

            if ($amount > $remainingOpeningBalance) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'amount' => 'Nominal alokasi melebihi sisa saldo awal piutang.',
                ]);
            }

            $existing = PaymentAllocation::query()
                ->where('payment_id', $payment->id)
                ->where('opening_balance_id', $openingBalance->id)
                ->first();

            if ($existing && $existing->status === 'active') {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'target_id' => 'Saldo awal sudah dialokasikan dari pembayaran tersebut.',
                ]);
            }

            if ($existing) {
                $existing->update([
                    'amount' => $amount,
                    'status' => 'active',
                    'deactivated_at' => null,
                    'deactivation_reason' => null,
                ]);
            } else {
                PaymentAllocation::create([
                    'payment_id' => $payment->id,
                    'opening_balance_id' => $openingBalance->id,
                    'amount' => $amount,
                    'status' => 'active',
                ]);
            }
        });

        return redirect()
            ->route('payments.show', $payment)
            ->with('success', 'Alokasi pembayaran berhasil disimpan.');
    }

    /**
     * Menonaktifkan alokasi tanpa menghapus riwayatnya.
     */
    public function deactivateAllocation(
        Request $request,
        Payment $payment,
        PaymentAllocation $allocation
    ): RedirectResponse {
        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($payment, $allocation, $validated) {
            $payment = Payment::query()
                ->lockForUpdate()
                ->findOrFail($payment->id);

            $allocation = PaymentAllocation::query()
                ->where('payment_id', $payment->id)
                ->lockForUpdate()
                ->findOrFail($allocation->id);

            if ($payment->voided_at !== null) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'reason' => 'Pembayaran yang dibatalkan tidak dapat diubah.',
                ]);
            }

            if ($allocation->status !== 'active') {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'reason' => 'Alokasi ini sudah tidak aktif.',
                ]);
            }

            $allocation->update([
                'status' => 'inactive',
                'deactivated_at' => now(),
                'deactivation_reason' => $validated['reason'] ?? null,
            ]);
        });

        return redirect()
            ->route('payments.show', $payment)
            ->with('success', 'Alokasi berhasil dinonaktifkan. Dana kembali tersedia.');
    }

    /**
     * Membatalkan pembayaran tanpa menghapus riwayat.
     */
    public function voidPayment(Request $request, Payment $payment): RedirectResponse
    {
        $validated = $request->validate([
            'void_reason' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($payment, $validated) {
            $payment = Payment::query()
                ->lockForUpdate()
                ->findOrFail($payment->id);

            if ($payment->voided_at !== null) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'void_reason' => 'Pembayaran ini sudah dibatalkan.',
                ]);
            }

            $payment->update([
                'voided_at' => now(),
                'voided_by' => auth()->id(),
                'void_reason' => $validated['void_reason'] ?? null,
            ]);
        });

        return redirect()
            ->route('payments.show', $payment)
            ->with('success', 'Pembayaran berhasil dibatalkan.');
    }

    /**
     * Simpan pembayaran baru.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_id' => [
                'required',
                'exists:customers,id',
            ],
            'payment_date' => [
                'required',
                'date',
            ],
            'amount' => [
                'required',
                'numeric',
                'gt:0',
                'max:999999999999.99',
            ],
            'method' => [
            'required',
            'in:tunai,transfer',
            ],
            'notes' => [
                'nullable',
                'string',
                'max:5000',
            ],
        ]);

        $customer = Customer::query()
            ->where('is_active', true)
            ->findOrFail($validated['customer_id']);

        DB::transaction(function () use ($validated, $customer) {
            Payment::create([
                'customer_id' => $customer->id,
                'payment_date' => $validated['payment_date'],
                'amount' => $validated['amount'],
                'method' => $validated['method'],
                'notes' => $validated['notes'] ?? null,
                'recorded_by' => auth()->id(),
            ]);
        });

        return redirect()
            ->route('payments.index')
            ->with('success', 'Pembayaran berhasil dicatat.');
    }
}