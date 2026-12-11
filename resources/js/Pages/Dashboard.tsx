
import { useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    CalendarDays,
    ClipboardList,
    Clock,
    Package,
    Wallet,
    ChevronRight,
    AlertCircle,
    Plus,
    Truck,
} from 'lucide-react';

import AppLayout from '../Layouts/AppLayout';

type TabJadwal = 'hari_ini' | 'besok' | 'lusa';

interface Ringkasan {
    pesanan_belum_diserahkan: number;
    total_piutang: number;
}

interface OrderItem {
    id: number;
    quantity: number;
    unit_price: number | string;
    product: {
        name: string;
    };
}

interface Pesanan {
    id: number;
    order_number: string;
    delivery_date: string | null;
    delivery_method: string;
    status: 'dibuat' | 'diserahkan' | 'dibatalkan';
    customer: {
        name: string;
    };
    order_items?: OrderItem[];
    total_amount?: number | string;
}

interface Props {
    ringkasan: Ringkasan;
    pesananTerlambat: Pesanan[];
    jadwal: Record<TabJadwal, Pesanan[]>;
    tanggal: Record<TabJadwal, string>;
}

const formatRupiah = (value: number | string) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
};

const formatTanggal = (value?: string | null) => {
    if (!value) return 'Tanggal tidak tersedia';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Tanggal tidak valid';
    }

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
};

export default function Dashboard({
    ringkasan,
    pesananTerlambat,
    jadwal,
    tanggal,
}: Props) {
    const [tabAktif, setTabAktif] = useState<TabJadwal>('hari_ini');

    const tanggalSekarang = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const daftarTab: { key: TabJadwal; label: string }[] = [
        { key: 'hari_ini', label: 'Hari Ini' },
        { key: 'besok', label: 'Besok' },
        { key: 'lusa', label: 'Lusa' },
    ];

    const pesananAktif = jadwal[tabAktif];

    return (
        <AppLayout title="Beranda">
            <header className="mb-6">
                <p className="text-sm font-medium text-emerald-700">
                    TEMPEORDER
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                    Selamat datang!
                </h1>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays className="h-4 w-4" />
                    {tanggalSekarang}
                </p>
            </header>

            {/* Ringkasan */}
            <section className="mb-7">
                <h2 className="mb-3 text-lg font-bold text-slate-900">
                    Ringkasan
                </h2>

                <div className="grid grid-cols-2 gap-3">
                    <Link
                        href="/orders"
                        className="rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:bg-slate-50"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                            <ClipboardList className="h-5 w-5" />
                        </div>

                        <p className="mt-3 text-sm text-slate-500">
                            Pesanan belum diserahkan
                        </p>

                        <p className="mt-1 text-2xl font-bold text-slate-900">
                            {ringkasan.pesanan_belum_diserahkan}
                        </p>
                    </Link>

                    <Link
                        href="/payments"
                        className="rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:bg-slate-50"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                            <Wallet className="h-5 w-5" />
                        </div>

                        <p className="mt-3 text-sm text-slate-500">
                            Total piutang
                        </p>

                        <p className="mt-1 text-lg font-bold text-slate-900">
                            {formatRupiah(ringkasan.total_piutang)}
                        </p>
                    </Link>
                </div>
            </section>

            {/* Pesanan terlambat */}
            <section className="mb-7">
                <div className="mb-3 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-amber-600" />

                    <h2 className="text-lg font-bold text-slate-900">
                        Perlu Diperhatikan
                    </h2>
                </div>

                {pesananTerlambat.length > 0 ? (
                    <div className="space-y-3">
                        {pesananTerlambat.map((order) => (
                            <Link
                                key={order.id}
                                href={`/orders/${order.id}`}
                                className="block rounded-2xl border border-amber-200 bg-amber-50 p-4 transition-colors hover:bg-amber-100"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-semibold text-amber-950">
                                            {order.customer.name}
                                        </p>

                                        <p className="mt-1 text-xs text-amber-800">
                                            {order.order_number}
                                        </p>
                                    </div>

                                    <span className="shrink-0 rounded-full bg-amber-200 px-3 py-1 text-xs font-semibold text-amber-900">
                                        Belum diserahkan
                                    </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between text-sm text-amber-900">
                                    <span className="flex items-center gap-1">
                                        <CalendarDays className="h-4 w-4" />
                                        {formatTanggal(order.delivery_date)}
                                    </span>

                                    <ChevronRight className="h-5 w-5" />
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                        <p className="font-semibold text-emerald-900">
                            Tidak ada pesanan terlambat
                        </p>
                        <p className="mt-1 text-sm text-emerald-800">
                            Semua pesanan lama sudah diserahkan atau tidak ada
                            pesanan yang melewati jadwal.
                        </p>
                    </div>
                )}
            </section>

            {/* Jadwal pesanan */}
            <section className="mb-7">
                <div className="mb-3 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Jadwal Pesanan
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Pantau jadwal pengiriman tempe.
                        </p>
                    </div>

                    <CalendarDays className="h-5 w-5 text-slate-400" />
                </div>

                <div className="mb-4 grid grid-cols-3 gap-2">
                    {daftarTab.map((tab) => {
                        const aktif = tabAktif === tab.key;

                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setTabAktif(tab.key)}
                                className={`min-h-12 rounded-xl border px-2 py-3 text-sm font-semibold transition-colors ${
                                    aktif
                                        ? 'border-emerald-700 bg-emerald-700 text-white'
                                        : 'border-slate-200 bg-white text-slate-600 active:bg-slate-100'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                <p className="mb-3 text-sm font-medium text-slate-500">
                    {formatTanggal(tanggal[tabAktif])}
                </p>

                {pesananAktif.length > 0 ? (
                    <div className="space-y-3">
                        {pesananAktif.map((order) => (
                            <Link
                                key={order.id}
                                href={`/orders/${order.id}`}
                                className="block rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:bg-slate-50"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="font-semibold text-slate-900">
                                            {order.customer.name}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {order.order_number}
                                        </p>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                            order.status === 'diserahkan'
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : 'bg-amber-100 text-amber-800'
                                        }`}
                                    >
                                        {order.status === 'diserahkan'
                                            ? 'Diserahkan'
                                            : 'Belum diserahkan'}
                                    </span>
                                </div>

                                <div className="mt-3 space-y-2">
                                    {order.order_items?.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex justify-between text-sm text-slate-600"
                                        >
                                            <span>
                                                {item.product.name} × {item.quantity}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                                    <span className="flex items-center gap-1 text-xs text-slate-500">
                                        {order.delivery_method === 'diantar' ? (
                                            <Truck className="h-4 w-4" />
                                        ) : (
                                            <Package className="h-4 w-4" />
                                        )}

                                        {order.delivery_method === 'diantar'
                                            ? 'Diantar'
                                            : 'Diambil'}
                                    </span>

                                    <span className="font-bold text-slate-900">
                                        {formatRupiah(order.total_amount ?? 0)}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-9 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                            <Package className="h-6 w-6 text-slate-400" />
                        </div>

                        <h3 className="mt-3 font-semibold text-slate-800">
                            Belum ada pesanan
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Tidak ada jadwal pesanan untuk tanggal ini.
                        </p>
                    </div>
                )}
            </section>

            {/* Akses cepat */}
            <section className="mb-5 space-y-3">
                <Link
                    href="/orders/create"
                    className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 p-4 font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                    <Plus className="h-5 w-5" />
                    Buat Pesanan Baru
                </Link>

                <Link
                    href="/products"
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:bg-slate-50"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                            <Package className="h-5 w-5" />
                        </div>

                        <div>
                            <h3 className="font-semibold text-slate-900">
                                Produk Tempe
                            </h3>

                            <p className="text-sm text-slate-500">
                                Panjang, sedang, dan kecil
                            </p>
                        </div>
                    </div>

                    <ChevronRight className="h-5 w-5 text-slate-400" />
                </Link>
            </section>
        </AppLayout>
    );
}
