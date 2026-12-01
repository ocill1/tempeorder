
import { useState } from 'react';
import AppLayout from '../../Layouts/AppLayout';
import { Link, router } from '@inertiajs/react';

interface Product {
    id: number;
    name: string;
    default_price: string;
    is_active: boolean;
}

interface ProductPageProps {
    products: {
        data: Product[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search: string | null;
    };
}

export default function Index({ products, filters }: ProductPageProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [confirmProduct, setConfirmProduct] = useState<Product | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const formatRupiah = (price: string) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(price));
    };

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        router.get(
            '/products',
            { search },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const handleToggleStatus = () => {
        if (!confirmProduct) return;

        const action = confirmProduct.is_active
            ? 'deactivate'
            : 'activate';

        router.patch(
            `/products/${confirmProduct.id}/${action}`,
            {},
            {
                preserveScroll: true,
                onStart: () => setIsProcessing(true),
                onSuccess: () => setConfirmProduct(null),
                onFinish: () => setIsProcessing(false),
            }
        );
    };

    const changePage = (page: number) => {
        router.get(
            '/products',
            {
                search,
                page,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    return (
        <AppLayout title="Produk">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Daftar Produk
                </h1>
                <p className="mt-1 text-slate-500">
                    {products.total} produk ditemukan
                </p>
            </div>

            {/* Tombol Tambah */}
            <Link
                href="/products/create"
                className="mb-5 flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800"
            >
                + Tambah Produk
            </Link>

            {/* Pencarian */}
            <form onSubmit={handleSearch} className="mb-5 flex gap-2">
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama produk..."
                    aria-label="Cari nama produk"
                    className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-600"
                />

                <button
                    type="submit"
                    className="min-h-12 rounded-xl bg-slate-800 px-4 font-semibold text-white hover:bg-slate-700"
                >
                    Cari
                </button>
            </form>

            {/* Daftar Produk */}
            {products.data.length > 0 ? (
                <div className="space-y-3">
                    {products.data.map((product) => (
                        <div
                            key={product.id}
                            className="rounded-2xl border border-slate-200 bg-white p-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h2 className="break-words font-bold text-slate-900">
                                        {product.name}
                                    </h2>

                                    <p className="mt-1 text-lg font-bold text-emerald-800">
                                        {formatRupiah(product.default_price)}
                                    </p>
                                </div>

                                <span
                                    className={`shrink-0 rounded-lg px-3 py-1 text-xs font-semibold ${
                                        product.is_active
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    {product.is_active
                                        ? 'Aktif'
                                        : 'Tidak Aktif'}
                                </span>
                            </div>

                            {/* Tombol Aksi */}
                            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                                <Link
                                    href={`/products/${product.id}/edit`}
                                    className="flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Edit
                                </Link>

                                <button
                                    type="button"
                                    onClick={() => setConfirmProduct(product)}
                                    className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold ${
                                        product.is_active
                                            ? 'border-red-300 text-red-700 hover:bg-red-50'
                                            : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                    }`}
                                >
                                    {product.is_active
                                        ? 'Nonaktifkan'
                                        : 'Aktifkan'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                    <p className="font-semibold text-slate-700">
                        Produk tidak ditemukan
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Coba ubah kata kunci pencarian.
                    </p>
                </div>
            )}

            {/* Pagination */}
            {products.last_page > 1 && (
                <div className="mt-6 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        disabled={products.current_page <= 1}
                        onClick={() => changePage(products.current_page - 1)}
                        className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 disabled:opacity-40"
                    >
                        Sebelumnya
                    </button>

                    <span className="text-sm text-slate-500">
                        Halaman {products.current_page} dari{' '}
                        {products.last_page}
                    </span>

                    <button
                        type="button"
                        disabled={products.current_page >= products.last_page}
                        onClick={() => changePage(products.current_page + 1)}
                        className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 disabled:opacity-40"
                    >
                        Berikutnya
                    </button>
                </div>
            )}

            {/* Modal Konfirmasi */}
            {confirmProduct && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="judul-konfirmasi-produk"
                    onClick={() => {
                        if (!isProcessing) setConfirmProduct(null);
                    }}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3
                            id="judul-konfirmasi-produk"
                            className="text-lg font-bold text-slate-900"
                        >
                            {confirmProduct.is_active
                                ? 'Nonaktifkan Produk?'
                                : 'Aktifkan Kembali Produk?'}
                        </h3>

                        <p className="mt-2 text-base text-slate-600">
                            Yakin ingin{' '}
                            {confirmProduct.is_active
                                ? 'menonaktifkan'
                                : 'mengaktifkan kembali'}{' '}
                            <span className="font-semibold text-slate-900">
                                {confirmProduct.name}
                            </span>
                            ?
                        </p>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
                            <button
                                type="button"
                                onClick={handleToggleStatus}
                                disabled={isProcessing}
                                className={`min-h-12 w-full rounded-xl px-5 py-3 text-base font-semibold text-white disabled:opacity-60 sm:w-auto ${
                                    confirmProduct.is_active
                                        ? 'bg-red-600 hover:bg-red-700'
                                        : 'bg-emerald-700 hover:bg-emerald-800'
                                }`}
                            >
                                {isProcessing
                                    ? 'Memproses...'
                                    : confirmProduct.is_active
                                      ? 'Ya, Nonaktifkan'
                                      : 'Ya, Aktifkan'}
                            </button>

                            <button
                                type="button"
                                onClick={() => setConfirmProduct(null)}
                                disabled={isProcessing}
                                className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
