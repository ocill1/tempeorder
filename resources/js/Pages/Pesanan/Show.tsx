import AppLayout from '../../Layouts/AppLayout';
import { Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    Package,
    Phone,
    User,
    Truck,
    StickyNote,
    Receipt,
    Wallet,
} from 'lucide-react';

interface Customer {
    id: number;
    name: string;
    phone: string;
}

interface Product {
    id: number;
    name: string;
}

interface OrderItem {
    id: number;
    quantity: number;
    unit_price: string | number;
    is_bonus: boolean;
    product: Product;
}

interface ActivityUser {
    id: number;
    name: string;
}

interface AuditLog {
    id: number;
    action: string;
    old_values: {
        status?: string;
    } | null;
    new_values: {
        status?: string;
    } | null;
    reason: string | null;
    created_at: string;
    user: ActivityUser | null;
}

interface Order {
    id: number;
    order_number: string;
    delivery_date: string;
    delivery_method: string;
    delivery_address: string;
    status: string;
    notes: string | null;
    customer: Customer;
    order_items: OrderItem[];
    created_at: string;
    created_by: number | null;
    createdBy: ActivityUser | null;

    // Informasi pembayaran
    total_amount: number | string;
    paid_amount: number | string;
    remaining_amount: number | string;
    payment_status: 'Belum Bayar' | 'Sebagian' | 'Lunas';
}
interface Props {
    order: Order;
    auditLogs: AuditLog[];
}

const formatRupiah = (value: number | string) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));
};

const formatTanggal = (value: string) => {
    const tanggal = value.split('T')[0];

    const [tahun, bulan, hari] = tanggal.split('-').map(Number);

    return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(tahun, bulan - 1, hari));
};

const formatTanggalWaktu = (value: string) => {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
};

const statusStyle: Record<string, string> = {
    dibuat: 'bg-amber-100 text-amber-800',
    diserahkan: 'bg-emerald-100 text-emerald-800',
    dibatalkan: 'bg-red-100 text-red-800',
};

const statusLabel: Record<string, string> = {
    dibuat: 'Dibuat',
    diserahkan: 'Diserahkan',
    dibatalkan: 'Dibatalkan',
};

const paymentStatusStyle: Record<string, string> = {
    'Belum Bayar': 'bg-red-100 text-red-700',
    Sebagian: 'bg-amber-100 text-amber-700',
    Lunas: 'bg-emerald-100 text-emerald-700',
};

export default function Show({ order, auditLogs }: Props) {
    const items = order.order_items ?? [];
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showDeliverModal, setShowDeliverModal] = useState(false);
    const [delivering, setDelivering] = useState(false);

    const {
    data,
    setData,
    patch,
    processing,
    errors,
    reset,
} = useForm<{
    reason: string;
    status: string;
}>({
    reason: '',
    status: '',
});

    const handleDeliver = () => {
        setDelivering(true);

        router.patch(`/orders/${order.id}/deliver`, {}, {
            preserveScroll: true,
            onSuccess: () => {
                setShowDeliverModal(false);
            },
            onFinish: () => {
                setDelivering(false);
            },
        });
    };

    const handleCancel = (e: React.FormEvent) => {
        e.preventDefault();

    patch(`/orders/${order.id}/cancel`, {
        onSuccess: () => {
            setShowCancelModal(false);
            reset();
        },
    });
};

    const totalBungkus = items.reduce(
        (total, item) => total + Number(item.quantity),
        0,
    );

    const totalProduk = items
        .filter((item) => !item.is_bonus)
        .reduce(
            (total, item) =>
                total + Number(item.quantity) * Number(item.unit_price),
            0,
        );

    const totalBonus = items
        .filter((item) => item.is_bonus)
        .reduce((total, item) => total + Number(item.quantity), 0);

    return (
        <AppLayout title="Detail Pesanan">
            {/* Header */}
            <div className="mb-6 flex items-center gap-3">
                <Link
                    href="/orders"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>

                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-slate-900">
                        Detail Pesanan
                    </h1>
                    <p className="mt-1 truncate text-sm text-slate-500">
                        {order.order_number}
                    </p>
                </div>
            </div>

            {/* Status pesanan */}
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-sm text-slate-500">
                            Status pesanan
                        </p>

                        <span
                            className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${
                                statusStyle[order.status] ??
                                'bg-slate-100 text-slate-700'
                            }`}
                        >
                            {statusLabel[order.status] ?? order.status}
                        </span>
                    </div>

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <Receipt className="h-6 w-6" />
                    </div>
                </div>
            </section>

            {/* Status pembayaran */}
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-sm text-slate-500">
                            Status pembayaran
                        </p>

                        <span
                            className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${
                                paymentStatusStyle[order.payment_status] ??
                                'bg-slate-100 text-slate-700'
                            }`}
                        >
                            {order.payment_status}
                        </span>
                    </div>

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <Wallet className="h-6 w-6" />
                    </div>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex justify-between gap-3 text-sm">
                        <span className="text-slate-500">
                            Total pesanan
                        </span>
                        <span className="font-semibold text-slate-800">
                            {formatRupiah(order.total_amount)}
                        </span>
                    </div>

                    <div className="flex justify-between gap-3 text-sm">
                        <span className="text-slate-500">
                            Sudah dibayar
                        </span>
                        <span className="font-semibold text-emerald-700">
                            {formatRupiah(order.paid_amount)}
                        </span>
                    </div>

                    <div className="flex justify-between gap-3 border-t border-slate-100 pt-3">
                        <span className="font-semibold text-slate-700">
                            Sisa tagihan
                        </span>
                        <span className={`font-bold ${
                            Number(order.remaining_amount) > 0
                                ? 'text-red-600'
                                : 'text-emerald-700'
                        }`}>
                            {formatRupiah(order.remaining_amount)}
                        </span>
                    </div>
                </div>
            </section>


            {order.status === 'dibuat' && (
                <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => setShowDeliverModal(true)}
                        className="flex min-h-12 items-center justify-center rounded-xl bg-emerald-600 px-4 font-semibold text-white hover:bg-emerald-700"
                    >
                        Tandai Diserahkan
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowCancelModal(true)}
                        className="flex min-h-12 items-center justify-center rounded-xl border border-red-200 bg-white px-4 font-semibold text-red-600 hover:bg-red-50"
                    >
                        Batalkan Pesanan
                    </button>
                </section>
            )}

            {/* Informasi pelanggan */}
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                    <User className="h-5 w-5 text-emerald-700" />
                    <h2 className="font-bold text-slate-900">
                        Informasi Pelanggan
                    </h2>
                </div>

                <h3 className="font-semibold text-slate-900">
                    {order.customer.name}
                </h3>

                <a
                    href={`tel:${order.customer.phone}`}
                    className="mt-2 inline-flex items-center gap-2 text-sm text-emerald-700"
                >
                    <Phone className="h-4 w-4" />
                    {order.customer.phone}
                </a>
            </section>

            {/* Informasi pengiriman */}
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-4 flex items-center gap-2">
                    <Truck className="h-5 w-5 text-emerald-700" />
                    <h2 className="font-bold text-slate-900">
                        Informasi Pengiriman
                    </h2>
                </div>

                <div className="space-y-4">
                    <div className="flex gap-3">
                        <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />

                        <div>
                            <p className="text-xs text-slate-500">
                                Tanggal pengiriman
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                {formatTanggal(order.delivery_date)}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Truck className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />

                        <div>
                            <p className="text-xs text-slate-500">
                                Metode penyerahan
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                {order.delivery_method === 'diantar'
                                    ? 'Diantar'
                                    : order.delivery_method === 'diambil'
                                      ? 'Diambil pelanggan'
                                      : order.delivery_method}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />

                        <div>
                            <p className="text-xs text-slate-500">
                                Alamat pengiriman
                            </p>
                            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                                {order.delivery_address}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Rincian produk */}
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-emerald-700" />
                        <h2 className="font-bold text-slate-900">
                            Rincian Produk
                        </h2>
                    </div>

                    <span className="text-xs text-slate-500">
                        {items.length} jenis produk
                    </span>
                </div>

                <div className="space-y-4">
                    {items.map((item) => {
                        const subtotal = item.is_bonus
                            ? 0
                            : Number(item.quantity) *
                              Number(item.unit_price);

                        return (
                            <div
                                key={item.id}
                                className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="font-semibold text-slate-900">
                                                {item.product.name}
                                            </p>

                                            {item.is_bonus && (
                                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                                                    Bonus
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {item.quantity} bungkus ×{' '}
                                            {formatRupiah(item.unit_price)}
                                        </p>
                                    </div>

                                    <p className="shrink-0 font-semibold text-slate-900">
                                        {formatRupiah(subtotal)}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Ringkasan */}
                <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">
                            Total seluruh bungkus
                        </span>
                        <span className="font-semibold text-slate-800">
                            {totalBungkus} bungkus
                        </span>
                    </div>

                    {totalBonus > 0 && (
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-500">
                                Jumlah bungkus bonus
                            </span>
                            <span className="font-semibold text-amber-700">
                                {totalBonus} bungkus
                            </span>
                        </div>
                    )}

                    <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                        <span className="font-bold text-slate-900">
                            Total pembayaran
                        </span>

                        <span className="text-xl font-bold text-emerald-700">
                            {formatRupiah(totalProduk)}
                        </span>
                    </div>
                </div>
            </section>

            {/* Riwayat aktivitas */}
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-5 flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-emerald-700" />
                    <h2 className="font-bold text-slate-900">
                        Riwayat Aktivitas
                    </h2>
                </div>

                <div className="relative space-y-5">
                    {/* Pesanan dibuat */}
                    <div className="flex gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                            <Package className="h-4 w-4" />
                        </div>

                        <div className="min-w-0">
                            <p className="font-semibold text-slate-900">
                                Pesanan dibuat
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {formatTanggalWaktu(order.created_at)}
                            </p>

                            <p className="mt-1 text-sm text-slate-600">
                                Oleh: {order.createdBy?.name ?? 'Tidak diketahui'}
                            </p>
                        </div>
                    </div>

                    {/* Perubahan status */}
                    {auditLogs.map((log) => (
                        <div key={log.id} className="flex gap-3">
                            <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                                    log.new_values?.status === 'diserahkan'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-red-100 text-red-700'
                                }`}
                            >
                                <Receipt className="h-4 w-4" />
                            </div>

                            <div className="min-w-0">
                                <p className="font-semibold text-slate-900">
                                    {log.new_values?.status === 'diserahkan'
                                        ? 'Pesanan diserahkan'
                                        : log.new_values?.status === 'dibatalkan'
                                          ? 'Pesanan dibatalkan'
                                          : 'Status pesanan berubah'}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    {formatTanggalWaktu(log.created_at)}
                                </p>

                                <p className="mt-1 text-sm text-slate-600">
                                    Dikonfirmasi oleh: {log.user?.name ?? 'Tidak diketahui'}
                                </p>

                                {log.reason && (
                                    <div className="mt-2 rounded-lg bg-red-50 p-3">
                                        <p className="text-xs font-semibold text-red-700">
                                            Alasan pembatalan
                                        </p>
                                        <p className="mt-1 whitespace-pre-line text-sm text-red-800">
                                            {log.reason}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {auditLogs.length === 0 && (
                        <p className="text-sm text-slate-500">
                            Belum ada perubahan status pesanan.
                        </p>
                    )}
                </div>
            </section>

            {/* Catatan */}
            {order.notes && (
                <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-3 flex items-center gap-2">
                        <StickyNote className="h-5 w-5 text-emerald-700" />
                        <h2 className="font-bold text-slate-900">
                            Catatan Pesanan
                        </h2>
                    </div>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                        {order.notes}
                    </p>
                </section>
            )}


            {/* Modal Konfirmasi Penyerahan */}
            {showDeliverModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => {
                        if (!delivering) setShowDeliverModal(false);
                    }}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                            <Truck className="h-6 w-6" />
                        </div>

                        <h2 className="mt-4 text-lg font-bold text-slate-900">
                            Tandai Pesanan Diserahkan?
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Pastikan pesanan <strong>{order.order_number}</strong>{' '}
                            sudah benar-benar diserahkan kepada pelanggan.
                        </p>

                        <div className="mt-4 rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">
                                Status saat ini
                            </p>

                            <div className="mt-2 flex items-center gap-2">
                                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                                    Dibuat
                                </span>

                                <span className="text-slate-400">→</span>

                                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                                    Diserahkan
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setShowDeliverModal(false)}
                                disabled={delivering}
                                className="min-h-12 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Batal
                            </button>

                            <button
                                type="button"
                                onClick={handleDeliver}
                                disabled={delivering}
                                className="min-h-12 rounded-xl bg-emerald-600 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                                {delivering ? 'Memproses...' : 'Ya, Serahkan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}


            {showCancelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
                        <h2 className="text-lg font-bold text-slate-900">
                            Batalkan Pesanan?
                        </h2>

                        <p className="mt-2 text-sm text-slate-600">
                            Pesanan {order.order_number} akan dibatalkan.
                            Tindakan ini tidak bisa dibatalkan melalui fitur biasa.
                        </p>

                        <form onSubmit={handleCancel} className="mt-5">
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Alasan pembatalan (opsional)
                            </label>

                            <textarea
                                value={data.reason}
                                onChange={(e) => setData('reason', e.target.value)}
                                rows={3}
                                placeholder="Contoh: Pelanggan membatalkan pesanan..."
                                className="w-full rounded-xl border border-slate-300 p-3 text-sm outline-none focus:border-emerald-500"
                            />

                            {errors.reason && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.reason}
                                </p>
                            )}

                            {errors.status && (
                                <p className="mt-2 text-sm text-red-600">
                                    {errors.status}
                                </p>
                            )}
                            <div className="mt-5 grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCancelModal(false);
                                        reset();
                                    }}
                                    disabled={processing}
                                    className="min-h-11 rounded-xl border border-slate-300 font-semibold text-slate-700"
                                >
                                    Kembali
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="min-h-11 rounded-xl bg-red-600 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    {processing ? 'Memproses...' : 'Ya, Batalkan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Kembali */}
            <Link
                href="/orders"
                className="flex min-h-12 w-full items-center justify-center rounded-xl border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-50"
            >
                Kembali ke Daftar Pesanan
            </Link>
        </AppLayout>
    );
}
