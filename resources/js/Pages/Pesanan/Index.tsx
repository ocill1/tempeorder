import AppLayout from '../../Layouts/AppLayout';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Plus,
    ClipboardList,
    ChevronRight,
    CalendarDays,
    Package,
} from 'lucide-react';

interface Customer {
    id: number;
    name: string;
}


interface Order {
    id: number;
    order_number: string;
    delivery_date: string;
    delivery_method: string;
    status: string;
    total_amount: number | string | null;
    total_items: number | null;
    paid_amount: number | string | null;
    remaining_amount: number | string | null;
    payment_status: 'Belum Bayar' | 'Sebagian' | 'Lunas';
    customer: Customer;
}


interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedOrders {
    data: Order[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

interface Filters {
    search: string;
    date_from: string;
    date_to: string;
    status: string;
    payment_status: string;
}
interface Props {
    orders: PaginatedOrders;
    filters: Filters;
}

const formatRupiah = (value: number | string | null) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value ?? 0));
};

const formatTanggal = (value: string) => {
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(value));
};



const statusStyle: Record<string, string> = {
    dibuat: 'bg-amber-100 text-amber-800',
    diserahkan: 'bg-emerald-100 text-emerald-800',
    dibatalkan: 'bg-red-100 text-red-800',
};

const paymentStatusStyle: Record<string, string> = {
    'Belum Bayar': 'bg-red-100 text-red-700',
    Sebagian: 'bg-amber-100 text-amber-700',
    Lunas: 'bg-emerald-100 text-emerald-700',
};



export default function Index({ orders, filters }: Props) {
    const [formFilters, setFormFilters] = useState<Filters>(filters);

    const handleFilter = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        router.get('/orders', { ...formFilters }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleReset = () => {
        const emptyFilters: Filters = {
            search: '',
            date_from: '',
            date_to: '',
            status: '',
            payment_status: '',
        };

        setFormFilters(emptyFilters);

        router.get('/orders', { ...emptyFilters }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };
    return (
        <AppLayout title="Pesanan">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Pesanan
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kelola pesanan tempe pelanggan.
                    </p>
                </div>

                <Link
                    href="/orders/create"
                    className="flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Buat Pesanan</span>
                    <span className="sm:hidden">Tambah</span>
                </Link>
            </div>


            {/* Pencarian dan Filter */}
            <form
                onSubmit={handleFilter}
                className="mb-4 rounded-2xl border border-slate-200 bg-white p-4"
            >
                <h2 className="mb-3 font-bold text-slate-900">
                    Cari dan Filter Pesanan
                </h2>

                <div className="space-y-3">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                            Cari pelanggan atau nomor pesanan
                        </label>
                        <input
                            type="search"
                            value={formFilters.search}
                            onChange={(e) =>
                                setFormFilters({
                                    ...formFilters,
                                    search: e.target.value,
                                })
                            }
                            placeholder="Nama pelanggan / ORD-..."
                            className="min-h-12 w-full rounded-xl border border-slate-300 px-4 text-base outline-none focus:border-emerald-600"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Dari tanggal
                            </label>
                            <input
                                type="date"
                                value={formFilters.date_from}
                                onChange={(e) =>
                                    setFormFilters({
                                        ...formFilters,
                                        date_from: e.target.value,
                                    })
                                }
                                className="min-h-12 w-full rounded-xl border border-slate-300 px-2 text-sm outline-none focus:border-emerald-600"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Sampai tanggal
                            </label>
                            <input
                                type="date"
                                value={formFilters.date_to}
                                onChange={(e) =>
                                    setFormFilters({
                                        ...formFilters,
                                        date_to: e.target.value,
                                    })
                                }
                                className="min-h-12 w-full rounded-xl border border-slate-300 px-2 text-sm outline-none focus:border-emerald-600"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                            Status Pesanan
                        </label>
                        <select
                            value={formFilters.status}
                            onChange={(e) =>
                                setFormFilters({
                                    ...formFilters,
                                    status: e.target.value,
                                })
                            }
                            className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base outline-none focus:border-emerald-600"
                        >
                            <option value="">Semua Status</option>
                            <option value="dibuat">Dibuat</option>
                            <option value="diserahkan">Diserahkan</option>
                            <option value="dibatalkan">Dibatalkan</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">
                            Status Pembayaran
                        </label>
                        <select
                            value={formFilters.payment_status}
                            onChange={(e) =>
                                setFormFilters({
                                    ...formFilters,
                                    payment_status: e.target.value,
                                })
                            }
                            className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base outline-none focus:border-emerald-600"
                        >
                            <option value="">Semua Pembayaran</option>
                            <option value="belum_bayar">Belum Bayar</option>
                            <option value="sebagian">Sebagian</option>
                            <option value="lunas">Lunas</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                            type="submit"
                            className="min-h-12 rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800"
                        >
                            Terapkan Filter
                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            className="min-h-12 rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </form>


            <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm text-slate-500">
                    Total seluruh pesanan
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                    {orders.total}
                </p>
            </div>

            {orders.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                        <ClipboardList className="h-7 w-7 text-slate-400" />
                    </div>

                    <h2 className="mt-4 font-semibold text-slate-800">
                        Belum ada pesanan
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Pesanan yang dibuat akan muncul di sini.
                    </p>

                    <Link
                        href="/orders/create"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white"
                    >
                        <Plus className="h-4 w-4" />
                        Buat Pesanan Pertama
                    </Link>
                </div>
            ) : (
                <div className="space-y-3">
                    {orders.data.map((order) => (
                        <Link
                            key={order.id}
                            href={`/orders/${order.id}`}
                            className="block rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:bg-slate-50"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-400">
                                        {order.order_number}
                                    </p>

                                    <h2 className="mt-1 truncate font-bold text-slate-900">
                                        {order.customer.name}
                                    </h2>
                                </div>

                                <span
                                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                                        statusStyle[order.status] ??
                                        'bg-slate-100 text-slate-700'
                                    }`}
                                >
                                    {order.status}
                                </span>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <CalendarDays className="h-4 w-4 shrink-0" />
                                    {formatTanggal(order.delivery_date)}
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Package className="h-4 w-4 shrink-0" />
                                    {order.total_items ?? 0} bungkus
                                </div>
                            </div>

                            
                            <div className="mt-4 border-t border-slate-100 pt-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <p className="text-xs text-slate-400">
                                            Total pesanan
                                        </p>
                                        <p className="mt-1 font-bold text-emerald-700">
                                            {formatRupiah(order.total_amount)}
                                        </p>
                                    </div>

                                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
                                </div>

                                <div className="mt-3 rounded-xl bg-slate-50 p-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-medium text-slate-500">
                                            Status pembayaran
                                        </p>

                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                paymentStatusStyle[order.payment_status] ??
                                                'bg-slate-100 text-slate-600'
                                            }`}
                                        >
                                            {order.payment_status}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex justify-between text-sm">
                                        <span className="text-slate-500">
                                            Sudah dibayar
                                        </span>
                                        <span className="font-semibold text-slate-800">
                                            {formatRupiah(order.paid_amount)}
                                        </span>
                                    </div>

                                    <div className="mt-1 flex justify-between text-sm">
                                        <span className="text-slate-500">
                                            Sisa tagihan
                                        </span>
                                        <span className={`font-bold ${
                                            Number(order.remaining_amount ?? 0) > 0
                                                ? 'text-red-600'
                                                : 'text-emerald-700'
                                        }`}>
                                            {formatRupiah(order.remaining_amount)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                        </Link>
                    ))}
                </div>
            )}

            {orders.last_page > 1 && (
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {orders.links.map((link, index) => (
                        <Link
                            key={index}
                            href={link.url ?? '#'}
                            preserveScroll
                            className={`flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm ${
                                link.active
                                    ? 'bg-emerald-700 font-semibold text-white'
                                    : link.url
                                      ? 'border border-slate-200 bg-white text-slate-700'
                                      : 'cursor-not-allowed bg-slate-100 text-slate-400'
                            }`}
                        >
                            <span
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        </Link>
                    ))}
                </div>
            )}
        </AppLayout>
    );
}
