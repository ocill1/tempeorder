import AppLayout from '../../Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowLeft,
    CalendarDays,
    Wallet,
    UserRound,
    Phone,
    FileText,
    CheckCircle2,
    AlertCircle,
    XCircle,
    Ban,
    Plus,
    RotateCcw,
} from 'lucide-react';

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
    voided_at: string | null;
    void_reason: string | null;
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

const formatTanggal = (value: string) => {
    const datePart = value.substring(0, 10);
    const [year, month, day] = datePart.split('-').map(Number);

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(year, month - 1, day));
};

export default function Show({
    payment,
    allocatedAmount,
    remainingPayment,
    eligibleOrders,
    openingBalance,
}: Props) {
    const [showVoidModal, setShowVoidModal] = useState(false);
    const [allocationToDeactivate, setAllocationToDeactivate] =
        useState<Allocation | null>(null);

    const allocationForm = useForm({
        target_type: 'order',
        target_id: '',
        amount: '',
    });

    const voidForm = useForm({
        void_reason: '',
    });

    const selectedOrder = eligibleOrders.find(
        (order) => order.id === Number(allocationForm.data.target_id),
    );

    const selectedOpeningBalance =
        openingBalance?.id === Number(allocationForm.data.target_id)
            ? openingBalance
            : null;

    const availableTarget =
        allocationForm.data.target_type === 'order'
            ? selectedOrder?.remaining_amount ?? 0
            : selectedOpeningBalance?.remaining_amount ?? 0;

    const submitAllocation = (e: React.FormEvent) => {
        e.preventDefault();

        allocationForm.post(`/payments/${payment.id}/allocations`, {
            onSuccess: () => allocationForm.reset('target_id', 'amount'),
        });
    };

    const submitVoid = (e: React.FormEvent) => {
        e.preventDefault();

        voidForm.patch(`/payments/${payment.id}/void`, {
            onSuccess: () => {
                setShowVoidModal(false);
                voidForm.reset();
            },
        });
    };

    const confirmDeactivate = () => {
        if (!allocationToDeactivate) return;

        router.patch(
            `/payments/${payment.id}/allocations/${allocationToDeactivate.id}/deactivate`,
            {},
            {
                onSuccess: () => setAllocationToDeactivate(null),
            },
        );
    };

    const isVoided = Boolean(payment.voided_at);

    const activeAllocations = payment.allocations.filter(
        (allocation) => allocation.status === 'active',
    );

    const inactiveAllocations = payment.allocations.filter(
        (allocation) => allocation.status === 'inactive',
    );

    return (
        <AppLayout title="Detail Pembayaran">
            <Head title="Detail Pembayaran" />

            <div className="mx-auto max-w-4xl space-y-5 pb-10">

                {/* Header */}
                <div>
                    <Link
                        href="/payments"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-emerald-700"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke pembayaran
                    </Link>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900">
                                Detail Pembayaran
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Informasi dan alokasi pembayaran pelanggan
                            </p>
                        </div>

                        <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                                isVoided
                                    ? 'bg-red-100 text-red-700'
                                    : remainingPayment <= 0
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : allocatedAmount > 0
                                        ? 'bg-amber-100 text-amber-700'
                                        : 'bg-slate-100 text-slate-600'
                            }`}
                        >
                            {isVoided
                                ? 'Dibatalkan'
                                : remainingPayment <= 0
                                  ? 'Dialokasikan'
                                  : allocatedAmount > 0
                                    ? 'Dialokasikan sebagian'
                                    : 'Belum dialokasikan'}
                        </span>
                    </div>
                </div>

                {/* Informasi pembayaran */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="bg-gradient-to-br from-emerald-700 to-emerald-600 p-5 text-white sm:p-6">
                        <div className="flex items-center gap-2 text-sm text-emerald-100">
                            <Wallet className="h-4 w-4" />
                            Total pembayaran
                        </div>

                        <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                            {formatRupiah(Number(payment.amount))}
                        </h2>

                        <p className="mt-2 text-sm text-emerald-100">
                            Pembayaran #{payment.id}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-slate-100 p-2.5">
                                <CalendarDays className="h-5 w-5 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">
                                    Tanggal pembayaran
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {formatTanggal(payment.payment_date)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-slate-100 p-2.5">
                                <Wallet className="h-5 w-5 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">
                                    Metode pembayaran
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {payment.method === 'tunai'
                                        ? 'Tunai'
                                        : 'Transfer bank'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-slate-100 p-2.5">
                                <UserRound className="h-5 w-5 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">
                                    Pelanggan
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {payment.customer.name}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-slate-100 p-2.5">
                                <Phone className="h-5 w-5 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">
                                    Nomor telepon
                                </p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {payment.customer.phone}
                                </p>
                            </div>
                        </div>

                        {payment.notes && (
                            <div className="flex items-start gap-3 border-t border-slate-100 pt-4 sm:col-span-2">
                                <FileText className="mt-0.5 h-5 w-5 text-slate-500" />
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Catatan
                                    </p>
                                    <p className="mt-1 whitespace-pre-line text-sm text-slate-800">
                                        {payment.notes}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Informasi void */}
                {isVoided && (
                    <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
                        <div className="flex items-center gap-2 font-semibold text-red-800">
                            <XCircle className="h-5 w-5" />
                            Pembayaran dibatalkan
                        </div>

                        <p className="mt-2 text-sm text-red-700">
                            {payment.void_reason || 'Tidak ada alasan yang dicatat.'}
                        </p>

                        {payment.voided_at && (
                            <p className="mt-2 text-xs text-red-600">
                                Waktu pembatalan: {formatTanggal(payment.voided_at)}
                            </p>
                        )}
                    </section>
                )}

                {/* Ringkasan alokasi */}
                {!isVoided && (
                    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                Sudah dialokasikan
                            </div>
                            <p className="mt-2 text-xl font-bold text-slate-900">
                                {formatRupiah(allocatedAmount)}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <Wallet className="h-4 w-4 text-blue-600" />
                                Belum dialokasikan
                            </div>
                            <p className="mt-2 text-xl font-bold text-blue-700">
                                {formatRupiah(remainingPayment)}
                            </p>
                        </div>
                    </section>
                )}

                {/* Form alokasi */}
                {!isVoided && remainingPayment > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-emerald-50 p-2.5">
                                <Plus className="h-5 w-5 text-emerald-700" />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">
                                    Alokasikan Pembayaran
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Tentukan sendiri pesanan atau saldo piutang yang akan dibayar.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitAllocation} className="mt-5 space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Jenis piutang
                                </label>

                                <select
                                    value={allocationForm.data.target_type}
                                    onChange={(e) => {
                                        allocationForm.setData({
                                            ...allocationForm.data,
                                            target_type: e.target.value,
                                            target_id: '',
                                        });
                                    }}
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                                >
                                    <option value="order">Pesanan</option>
                                    <option
                                        value="opening_balance"
                                        disabled={
                                            !openingBalance ||
                                            openingBalance.remaining_amount <= 0
                                        }
                                    >
                                        Saldo awal piutang
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Pilih tujuan alokasi
                                </label>

                                <select
                                    value={allocationForm.data.target_id}
                                    onChange={(e) =>
                                        allocationForm.setData(
                                            'target_id',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                                >
                                    <option value="">Pilih tujuan alokasi</option>

                                    {allocationForm.data.target_type === 'order' &&
                                        eligibleOrders.map((order) => (
                                            <option
                                                key={order.id}
                                                value={order.id}
                                            >
                                                {order.order_number} — Sisa {formatRupiah(order.remaining_amount)}
                                            </option>
                                        ))}

                                    {allocationForm.data.target_type === 'opening_balance' &&
                                        openingBalance &&
                                        openingBalance.remaining_amount > 0 && (
                                            <option value={openingBalance.id}>
                                                Saldo awal — Sisa {formatRupiah(openingBalance.remaining_amount)}
                                            </option>
                                        )}
                                </select>

                                {allocationForm.errors.target_id && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {allocationForm.errors.target_id}
                                    </p>
                                )}

                                {allocationForm.data.target_type === 'order' &&
                                    eligibleOrders.length === 0 && (
                                        <p className="mt-2 text-xs text-slate-500">
                                            Tidak ada pesanan dengan sisa piutang.
                                        </p>
                                    )}
                            </div>

                            {allocationForm.data.target_id && (
                                <div className="rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">
                                        Sisa piutang pada tujuan ini
                                    </p>
                                    <p className="mt-1 text-lg font-bold text-slate-900">
                                        {formatRupiah(availableTarget)}
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Nominal alokasi (Rp)
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    max={Math.min(remainingPayment, availableTarget)}
                                    step="1"
                                    value={allocationForm.data.amount}
                                    onChange={(e) =>
                                        allocationForm.setData('amount', e.target.value)
                                    }
                                    placeholder="Contoh: 300000"
                                    required
                                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                                />

                                {allocationForm.errors.amount && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {allocationForm.errors.amount}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    allocationForm.processing ||
                                    !allocationForm.data.target_id ||
                                    !allocationForm.data.amount ||
                                    Number(allocationForm.data.amount) <= 0 ||
                                    Number(allocationForm.data.amount) > remainingPayment ||
                                    Number(allocationForm.data.amount) > availableTarget
                                }
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {allocationForm.processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Alokasi'}
                            </button>
                        </form>
                    </section>
                )}

                {/* Riwayat alokasi */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Riwayat Alokasi
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                {activeAllocations.length} aktif · {inactiveAllocations.length} dinonaktifkan
                            </p>
                        </div>

                        <Wallet className="h-5 w-5 text-slate-400" />
                    </div>

                    {payment.allocations.length === 0 ? (
                        <div className="mt-5 rounded-xl bg-slate-50 p-6 text-center">
                            <Wallet className="mx-auto h-8 w-8 text-slate-300" />
                            <p className="mt-2 text-sm font-medium text-slate-700">
                                Belum ada alokasi
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Alokasi pembayaran akan muncul di sini.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-4 divide-y divide-slate-100">
                            {payment.allocations.map((allocation) => {
                                const allocationActive =
                                    allocation.status === 'active' && !isVoided;

                                return (
                                    <div
                                        key={allocation.id}
                                        className="py-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="break-words text-sm font-semibold text-slate-900">
                                                    {allocation.order
                                                        ? `Pesanan ${allocation.order.order_number}`
                                                        : 'Saldo awal piutang'}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    {allocation.order
                                                        ? formatTanggal(allocation.order.delivery_date)
                                                        : 'Saldo awal'}
                                                </p>
                                            </div>

                                            <p className="shrink-0 text-sm font-bold text-slate-900">
                                                {formatRupiah(Number(allocation.amount))}
                                            </p>
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                    isVoided
                                                        ? 'bg-red-100 text-red-700'
                                                        : allocation.status === 'active'
                                                          ? 'bg-emerald-100 text-emerald-700'
                                                          : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                {isVoided
                                                    ? 'Tidak berlaku'
                                                    : allocation.status === 'active'
                                                      ? 'Aktif'
                                                      : 'Dinonaktifkan'}
                                            </span>

                                            {allocationActive && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setAllocationToDeactivate(allocation)
                                                    }
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-800"
                                                >
                                                    <RotateCcw className="h-3.5 w-3.5" />
                                                    Batalkan alokasi
                                                </button>
                                            )}
                                        </div>

                                        {allocation.deactivation_reason && (
                                            <p className="mt-2 text-xs text-slate-500">
                                                Alasan: {allocation.deactivation_reason}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Void pembayaran */}
                {!isVoided && (
                    <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-red-50 p-2.5">
                                <Ban className="h-5 w-5 text-red-600" />
                            </div>

                            <div className="flex-1">
                                <h2 className="font-bold text-slate-900">
                                    Pembatalan Pembayaran
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Batalkan pencatatan pembayaran jika terdapat kesalahan transaksi.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => setShowVoidModal(true)}
                                    className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                                >
                                    Batalkan Pembayaran
                                </button>
                            </div>
                        </div>
                    </section>
                )}
            </div>

            {/* Modal konfirmasi void */}
            {showVoidModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-red-100 p-2.5">
                                    <AlertCircle className="h-6 w-6 text-red-600" />
                                </div>
                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Batalkan pembayaran?
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Pembayaran #{payment.id}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowVoidModal(false);
                                    voidForm.reset();
                                    voidForm.clearErrors();
                                }}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <XCircle className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-5 rounded-xl bg-slate-50 p-4">
                            <p className="text-xs text-slate-500">
                                Total pembayaran
                            </p>
                            <p className="mt-1 text-xl font-bold text-slate-900">
                                {formatRupiah(Number(payment.amount))}
                            </p>
                            <p className="mt-1 text-sm text-slate-600">
                                {payment.customer.name}
                            </p>
                        </div>

                        <form onSubmit={submitVoid} className="mt-5 space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Alasan pembatalan
                                    <span className="ml-1 font-normal text-slate-400">
                                        (opsional)
                                    </span>
                                </label>

                                <textarea
                                    value={voidForm.data.void_reason}
                                    onChange={(e) =>
                                        voidForm.setData('void_reason', e.target.value)
                                    }
                                    rows={3}
                                    placeholder="Contoh: Salah pencatatan nominal..."
                                    className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                                />

                                {voidForm.errors.void_reason && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {voidForm.errors.void_reason}
                                    </p>
                                )}
                            </div>

                            <div className="rounded-xl bg-amber-50 p-3">
                                <p className="text-xs leading-relaxed text-amber-800">
                                    Seluruh alokasi pembayaran ini tidak akan lagi dihitung sebagai pembayaran aktif. Riwayat tetap tersimpan.
                                </p>
                            </div>

                            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowVoidModal(false);
                                        voidForm.reset();
                                        voidForm.clearErrors();
                                    }}
                                    className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Kembali
                                </button>

                                <button
                                    type="submit"
                                    disabled={voidForm.processing}
                                    className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    {voidForm.processing
                                        ? 'Memproses...'
                                        : 'Ya, Batalkan Pembayaran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal konfirmasi pembatalan alokasi */}
            {allocationToDeactivate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-amber-100 p-2.5">
                                <RotateCcw className="h-5 w-5 text-amber-700" />
                            </div>
                            <h2 className="font-bold text-slate-900">
                                Batalkan alokasi?
                            </h2>
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-slate-600">
                            Dana sebesar{' '}
                            <strong className="text-slate-900">
                                {formatRupiah(Number(allocationToDeactivate.amount))}
                            </strong>{' '}
                            akan kembali menjadi pembayaran yang belum dialokasikan.
                        </p>

                        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setAllocationToDeactivate(null)}
                                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Kembali
                            </button>

                            <button
                                type="button"
                                onClick={confirmDeactivate}
                                className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700"
                            >
                                Ya, Batalkan
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
