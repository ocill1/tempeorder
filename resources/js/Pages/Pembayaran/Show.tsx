import AppLayout from '../../Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';

interface Customer {
    id: number;
    name: string;
    phone: string;
}

interface Order {
    id: number;
    order_number: string;
    delivery_date: string;
    total_amount: number;
    allocated_amount: number;
    remaining_amount: number;
}

interface OpeningBalance {
    id: number;
    amount: number;
    allocated_amount: number;
    remaining_amount: number;
}

interface Allocation {
    id: number;
    amount: number;
    status: 'active' | 'inactive';
    deactivated_at: string | null;
    deactivation_reason: string | null;
    order?: {
        id: number;
        order_number: string;
        delivery_date: string;
    } | null;
    opening_balance?: {
        id: number;
        amount: number;
    } | null;
}

interface Payment {
    id: number;
    payment_date: string;
    amount: number;
    method: string;
    notes: string | null;
    customer: Customer;
    allocations: Allocation[];
    recorded_by?: number | null;
}

interface Props {
    payment: Payment;
    allocatedAmount: number;
    remainingPayment: number;
    eligibleOrders: Order[];
    openingBalance: OpeningBalance | null;
}

const formatRupiah = (value: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);

export default function Show({
    payment,
    allocatedAmount,
    remainingPayment,
    eligibleOrders,
    openingBalance,
}: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        target_type: 'order',
        target_id: '',
        amount: '',
    });

    const selectedOrders = eligibleOrders.find(
        (order) => order.id === Number(data.target_id),
    );

    const selectedOpeningBalance =
        openingBalance?.id === Number(data.target_id)
            ? openingBalance
            : null;

    const availableTarget =
        data.target_type === 'order'
            ? selectedOrders?.remaining_amount ?? 0
            : selectedOpeningBalance?.remaining_amount ?? 0;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        post(`/payments/${payment.id}/allocations`, {
            onSuccess: () => reset('target_id', 'amount'),
        });
    };

    return (
        <AppLayout title="Detail Pembayaran">
            <Head title="Detail Pembayaran" />

            <div className="mx-auto max-w-4xl space-y-6 pb-10">
                <div>
                    <Link
                        href="/payments"
                        className="text-sm text-gray-500 hover:text-gray-800"
                    >
                        ← Kembali ke pembayaran
                    </Link>

                    <h1 className="mt-3 text-xl font-bold text-gray-900">
                        Detail Pembayaran
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Pembayaran dari {payment.customer.name}
                    </p>
                </div>

                {/* Informasi pembayaran */}
                <section className="rounded-xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">
                        Total pembayaran
                    </p>

                    <h2 className="mt-1 text-3xl font-bold text-gray-900">
                        {formatRupiah(Number(payment.amount))}
                    </h2>

                    <div className="mt-5 grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-gray-500">Tanggal</p>
                            <p className="mt-1 text-sm font-medium">
                                {payment.payment_date}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Metode</p>
                            <p className="mt-1 text-sm font-medium">
                                {payment.method === 'tunai'
                                    ? 'Tunai'
                                    : 'Transfer bank'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Pelanggan</p>
                            <p className="mt-1 text-sm font-medium">
                                {payment.customer.name}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">Telepon</p>
                            <p className="mt-1 text-sm font-medium">
                                {payment.customer.phone}
                            </p>
                        </div>
                    </div>

                    {payment.notes && (
                        <div className="mt-4 border-t pt-4">
                            <p className="text-xs text-gray-500">Catatan</p>
                            <p className="mt-1 text-sm">{payment.notes}</p>
                        </div>
                    )}
                </section>

                {/* Ringkasan alokasi */}
                <section className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border bg-white p-4">
                        <p className="text-xs text-gray-500">
                            Sudah dialokasikan
                        </p>
                        <p className="mt-2 text-lg font-bold text-gray-900">
                            {formatRupiah(allocatedAmount)}
                        </p>
                    </div>

                    <div className="rounded-xl border bg-white p-4">
                        <p className="text-xs text-gray-500">
                            Belum dialokasikan
                        </p>
                        <p className="mt-2 text-lg font-bold text-blue-700">
                            {formatRupiah(remainingPayment)}
                        </p>
                    </div>
                </section>

                {/* Form alokasi manual */}
                {remainingPayment > 0 && (
                    <section className="rounded-xl border border-gray-200 bg-white p-5">
                        <h2 className="font-semibold text-gray-900">
                            Alokasikan Pembayaran
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Pilih sendiri tujuan dan nominal alokasi.
                        </p>

                        <form onSubmit={submit} className="mt-5 space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Jenis piutang
                                </label>

                                <select
                                    value={data.target_type}
                                    onChange={(e) => {
                                        setData({
                                            ...data,
                                            target_type: e.target.value,
                                            target_id: '',
                                        });
                                    }}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
                                >
                                    <option value="order">Pesanan</option>
                                    <option
                                        value="opening_balance"
                                        disabled={!openingBalance || openingBalance.remaining_amount <= 0}
                                    >
                                        Saldo awal piutang
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Pilih tujuan alokasi
                                </label>

                                <select
                                    value={data.target_id}
                                    onChange={(e) =>
                                        setData('target_id', e.target.value)
                                    }
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
                                >
                                    <option value="">-- Pilih tujuan --</option>

                                    {data.target_type === 'order' &&
                                        eligibleOrders.map((order) => (
                                            <option
                                                key={order.id}
                                                value={order.id}
                                            >
                                                {order.order_number} — Sisa {formatRupiah(order.remaining_amount)}
                                            </option>
                                        ))}

                                    {data.target_type === 'opening_balance' &&
                                        openingBalance &&
                                        openingBalance.remaining_amount > 0 && (
                                            <option value={openingBalance.id}>
                                                Saldo awal — Sisa {formatRupiah(openingBalance.remaining_amount)}
                                            </option>
                                        )}
                                </select>

                                {errors.target_id && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.target_id}
                                    </p>
                                )}

                                {data.target_type === 'order' &&
                                    eligibleOrders.length === 0 && (
                                        <p className="mt-2 text-xs text-gray-500">
                                            Tidak ada pesanan yang memiliki sisa piutang.
                                        </p>
                                    )}
                            </div>

                            {data.target_id && (
                                <div className="rounded-lg bg-gray-50 p-3">
                                    <p className="text-xs text-gray-500">
                                        Sisa piutang pada tujuan ini
                                    </p>
                                    <p className="mt-1 font-semibold">
                                        {formatRupiah(availableTarget)}
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Nominal alokasi (Rp)
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    max={Math.min(remainingPayment, availableTarget)}
                                    step="1"
                                    value={data.amount}
                                    onChange={(e) =>
                                        setData('amount', e.target.value)
                                    }
                                    placeholder="Contoh: 500000"
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
                                />

                                {errors.amount && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    processing ||
                                    !data.target_id ||
                                    !data.amount ||
                                    Number(data.amount) <= 0 ||
                                    Number(data.amount) > remainingPayment ||
                                    Number(data.amount) > availableTarget
                                }
                                className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Alokasi'}
                            </button>
                        </form>
                    </section>
                )}

                
              {/* Riwayat alokasi */}
              <section className="rounded-xl border border-gray-200 bg-white p-5">
                  <h2 className="font-semibold text-gray-900">
                      Riwayat Alokasi
                  </h2>

                  {payment.allocations.length === 0 ? (
                      <p className="mt-4 text-sm text-gray-500">
                          Belum ada alokasi pembayaran.
                      </p>
                  ) : (
                      <div className="mt-4 divide-y">
                          {payment.allocations.map((allocation) => (
                              <div key={allocation.id} className="flex flex-col gap-3 py-4">
                                  <div className="flex items-start justify-between gap-3">
                                      <div>
                                          <p className="text-sm font-medium">
                                              {allocation.order
                                                  ? `Pesanan ${allocation.order.order_number}`
                                                  : 'Saldo awal piutang'}
                                          </p>

                                          <p className="mt-1 text-xs text-gray-500">
                                              {allocation.order?.delivery_date ?? 'Saldo awal'}
                                          </p>
                                      </div>

                                      <p className="text-sm font-semibold">
                                          {formatRupiah(Number(allocation.amount))}
                                      </p>
                                  </div>

                                  <div className="flex items-center justify-between gap-3">
                                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                          allocation.status === 'active'
                                              ? 'bg-emerald-100 text-emerald-700'
                                              : 'bg-gray-100 text-gray-600'
                                      }`}>
                                          {allocation.status === 'active'
                                              ? 'Aktif'
                                              : 'Dinonaktifkan'}
                                      </span>

                                      {allocation.status === 'active' && (
                                          <button
                                              type="button"
                                              onClick={() => {
                                                  if (window.confirm(
                                                      'Nonaktifkan alokasi ini? Dana akan kembali menjadi belum dialokasikan.'
                                                  )) {
                                                      router.patch(
                                                          `/payments/${payment.id}/allocations/${allocation.id}/deactivate`
                                                      );
                                                  }
                                              }}
                                              className="text-xs font-semibold text-red-600 hover:underline"
                                          >
                                              Batalkan alokasi
                                          </button>
                                      )}
                                  </div>

                                  {allocation.deactivation_reason && (
                                      <p className="text-xs text-gray-500">
                                          Alasan: {allocation.deactivation_reason}
                                      </p>
                                  )}
                              </div>
                          ))}
                      </div>
                  )}
              </section>
            </div>
        </AppLayout>
    );
}
