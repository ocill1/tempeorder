import { useState } from 'react';
import AppLayout from '../../Layouts/AppLayout';
import { Link, router } from '@inertiajs/react';

interface Customer {
    id: number;
    name: string;
    contact_person: string | null;
    phone: string;
    address: string;
    notes: string | null;
    is_active: boolean;
}

interface CustomerPageProps {
    customers: {
        data: Customer[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search: string | null;
        is_active: boolean | null;
    };
}

type CustomerFilter = 'active' | 'all' | 'inactive';

export default function Index({
    customers,
    filters,
}: CustomerPageProps) {
    const [search, setSearch] = useState(filters.search ?? '');

    const selectedFilter: CustomerFilter =
        filters.is_active === null
            ? 'all'
            : filters.is_active
              ? 'active'
              : 'inactive';

    const applyFilter = (status: CustomerFilter) => {
        router.get(
            '/customers',
            {
                search,
                is_active:
                    status === 'all'
                        ? 'all'
                        : status === 'active'
                          ? '1'
                          : '0',
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        applyFilter(selectedFilter);
    };

    return (
        <AppLayout title="Pelanggan">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Daftar Pelanggan
                </h1>
                <p className="mt-1 text-slate-500">
                    {customers.total} pelanggan ditemukan
                </p>
            </div>

            <Link
                href="/customers/create"
                className="mb-5 flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800"
            >
                + Tambah Pelanggan
            </Link>

            {/* Pencarian */}
            <form onSubmit={handleSearch} className="mb-5 flex gap-2">
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama atau nomor telepon..."
                    className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-600"
                />

                <button
                    type="submit"
                    className="min-h-12 rounded-xl bg-slate-800 px-4 font-semibold text-white hover:bg-slate-700"
                >
                    Cari
                </button>
            </form>

            {/* Filter status */}
            <div className="mb-5 grid grid-cols-3 gap-2">
                {([
                    { label: 'Aktif', value: 'active' },
                    { label: 'Semua', value: 'all' },
                    { label: 'Tidak Aktif', value: 'inactive' },
                ] as const).map((filter) => (
                    <button
                        key={filter.value}
                        type="button"
                        onClick={() => applyFilter(filter.value)}
                        aria-pressed={selectedFilter === filter.value}
                        className={`min-h-11 rounded-xl border px-2 py-2 text-sm font-semibold transition-colors ${
                            selectedFilter === filter.value
                                ? 'border-emerald-700 bg-emerald-700 text-white'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>

            {/* Daftar pelanggan */}
            {customers.data.length > 0 ? (
                <div className="space-y-3">
                    {customers.data.map((customer) => (
                        <Link
                            key={customer.id}
                            href={`/customers/${customer.id}`}
                            className="block rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-300"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h2 className="break-words font-bold text-slate-900">
                                        {customer.name}
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-600">
                                        {customer.phone}
                                    </p>
                                </div>

                                <span
                                    className={`shrink-0 rounded-lg px-3 py-1 text-xs font-semibold ${
                                        customer.is_active
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    {customer.is_active
                                        ? 'Aktif'
                                        : 'Tidak Aktif'}
                                </span>
                            </div>

                            <p className="mt-2 break-words text-sm text-slate-500">
                                {customer.address}
                            </p>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                    <p className="font-semibold text-slate-700">
                        Pelanggan tidak ditemukan
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Coba ubah pencarian atau filter status pelanggan.
                    </p>
                </div>
            )}

            {/* Pagination */}
            {customers.last_page > 1 && (
                <div className="mt-6 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        disabled={customers.current_page <= 1}
                        onClick={() =>
                            router.get(
                                '/customers',
                                {
                                    search,
                                    is_active:
                                        selectedFilter === 'all'
                                            ? 'all'
                                            : selectedFilter === 'active'
                                              ? '1'
                                              : '0',
                                    page: customers.current_page - 1,
                                },
                                { preserveState: true, preserveScroll: true }
                            )
                        }
                        className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 disabled:opacity-40"
                    >
                        Sebelumnya
                    </button>

                    <span className="text-sm text-slate-500">
                        Halaman {customers.current_page} dari{' '}
                        {customers.last_page}
                    </span>

                    <button
                        type="button"
                        disabled={customers.current_page >= customers.last_page}
                        onClick={() =>
                            router.get(
                                '/customers',
                                {
                                    search,
                                    is_active:
                                        selectedFilter === 'all'
                                            ? 'all'
                                            : selectedFilter === 'active'
                                              ? '1'
                                              : '0',
                                    page: customers.current_page + 1,
                                },
                                { preserveState: true, preserveScroll: true }
                            )
                        }
                        className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 disabled:opacity-40"
                    >
                        Berikutnya
                    </button>
                </div>
            )}
        </AppLayout>
    );
}
