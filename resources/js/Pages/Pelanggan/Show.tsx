import { useState } from 'react';
import AppLayout from '../../Layouts/AppLayout';
import { Link, router, useForm } from '@inertiajs/react';

interface Customer {
    id: number;
    name: string;
    contact_person: string | null;
    phone: string;
    address: string;
    notes: string | null;
    is_active: boolean;
}

interface Product {
    id: number;
    name: string;
    default_price: string;
    customer_price: string | null;
    has_special_price: boolean;
}

interface Piutang {
    total_tagihan: number;
    total_dibayar: number;
    sisa_piutang: number;
    saldo_awal: {
        total: number;
        dibayar: number;
        sisa: number;
    };
    pesanan: {
        id: number;
        order_number: string;
        delivery_date: string | null;
        total_amount: number;
        paid_amount: number;
        remaining_amount: number;
    }[];
}
interface ShowProps {
    customer: Customer;
    products: Product[];
    piutang: Piutang;
}

export default function Show({ customer, products, piutang, }: ShowProps) {
    const [showConfirm, setShowConfirm] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const [showActivateConfirm, setShowActivateConfirm] = useState(false);
    const [isActivating, setIsActivating] = useState(false);

    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [showPriceForm, setShowPriceForm] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState<Product | null>(null);
    const [isResetting, setIsResetting] = useState(false);

    const priceForm = useForm({
        price: '',
    });

    const formatRupiah = (price: string | number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(price));
    };

    const handleDeactivate = () => {
        router.patch(
            `/customers/${customer.id}/deactivate`,
            {},
            {
                onStart: () => setIsProcessing(true),
                onSuccess: () => setShowConfirm(false),
                onFinish: () => setIsProcessing(false),
            }
        );
    };

    const handleActivate = () => {
        router.patch(
            `/customers/${customer.id}/activate`,
            {},
            {
                onStart: () => setIsActivating(true),
                onSuccess: () => setShowActivateConfirm(false),
                onFinish: () => setIsActivating(false),
            }
        );
    };

    const openPriceForm = (product: Product) => {
        setSelectedProduct(product);
        priceForm.setData('price', product.customer_price ?? product.default_price);
        priceForm.clearErrors();
        setShowPriceForm(true);
    };

    const handleSavePrice = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!selectedProduct) return;

        priceForm.put(
            `/customers/${customer.id}/prices/${selectedProduct.id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowPriceForm(false);
                    setSelectedProduct(null);
                },
            }
        );
    };

    const handleResetPrice = () => {
        if (!showResetConfirm) return;

        router.delete(
            `/customers/${customer.id}/prices/${showResetConfirm.id}`,
            {
                preserveScroll: true,
                onStart: () => setIsResetting(true),
                onSuccess: () => setShowResetConfirm(null),
                onFinish: () => setIsResetting(false),
            }
        );
    };

    return (
        <AppLayout title="Detail Pelanggan">
            <div className="mb-6">
                <Link
                    href="/customers"
                    className="inline-flex min-h-11 items-center text-base font-medium text-emerald-700 hover:text-emerald-800"
                >
                    ← Kembali ke Pelanggan
                </Link>

                <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Detail Pelanggan
                        </h1>
                        <p className="mt-1 text-slate-500">
                            Informasi lengkap pelanggan.
                        </p>
                    </div>

                    <Link
                        href={`/customers/${customer.id}/edit`}
                        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-base font-semibold text-white hover:bg-emerald-800 sm:w-auto"
                    >
                        Edit Pelanggan
                    </Link>
                </div>
            </div>

            {/* Informasi Pelanggan */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
                <div className="mb-6 flex items-start justify-between gap-3 border-b border-slate-100 pb-5">
                    <div className="min-w-0">
                        <h2 className="break-words text-xl font-bold text-slate-900">
                            {customer.name}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            ID Pelanggan: #{customer.id}
                        </p>
                    </div>

                    <span
                        className={`shrink-0 rounded-lg px-3 py-1 text-xs font-semibold ${
                            customer.is_active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-600'
                        }`}
                    >
                        {customer.is_active ? 'Aktif' : 'Tidak Aktif'}
                    </span>
                </div>

                <div className="space-y-5">
                    <div>
                        <p className="text-sm text-slate-500">Nama Kontak</p>
                        <p className="mt-1 font-medium text-slate-900">
                            {customer.contact_person || '-'}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Nomor Telepon</p>
                        <p className="mt-1 font-medium text-slate-900">
                            {customer.phone ? (
                                <a
                                    href={`tel:${customer.phone}`}
                                    className="text-emerald-700 hover:underline"
                                >
                                    {customer.phone}
                                </a>
                            ) : (
                                '-'
                            )}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Alamat</p>
                        <p className="mt-1 whitespace-pre-line break-words font-medium text-slate-900">
                            {customer.address || '-'}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Catatan</p>
                        <p className="mt-1 whitespace-pre-line break-words font-medium text-slate-900">
                            {customer.notes || '-'}
                        </p>
                    </div>
                </div>

                {customer.is_active ? (
                    <div className="mt-8 border-t border-slate-200 pt-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-slate-500">
                                Pelanggan yang dinonaktifkan tidak dapat dipilih
                                untuk pesanan baru.
                            </p>

                            <button
                                type="button"
                                onClick={() => setShowConfirm(true)}
                                disabled={isProcessing}
                                className="min-h-12 w-full rounded-xl border border-red-300 px-5 py-3 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60 sm:w-auto"
                            >
                                Nonaktifkan Pelanggan
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="mt-8 border-t border-slate-200 pt-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-slate-500">
                                Pelanggan ini tidak aktif dan tidak dapat
                                dipilih untuk pesanan baru.
                            </p>

                            <button
                                type="button"
                                onClick={() => setShowActivateConfirm(true)}
                                disabled={isActivating}
                                className="min-h-12 w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
                            >
                                Aktifkan Kembali
                            </button>
                        </div>
                    </div>
                )}
            </div>


            {/* Ringkasan Piutang */}
            <section className="mt-6">
                <div className="mb-4">
                    <h2 className="text-xl font-bold text-slate-900">
                        Ringkasan Piutang
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Informasi tagihan dan pembayaran pelanggan.
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-slate-500">
                                Total Tagihan
                            </p>
                            <p className="mt-1 text-lg font-bold text-slate-900">
                                {formatRupiah(piutang.total_tagihan)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Sudah Dibayar
                            </p>
                            <p className="mt-1 text-lg font-bold text-emerald-700">
                                {formatRupiah(piutang.total_dibayar)}
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 rounded-xl bg-amber-50 p-4">
                        <p className="text-sm font-medium text-amber-800">
                            Sisa Piutang
                        </p>
                        <p className="mt-1 text-2xl font-bold text-amber-900">
                            {formatRupiah(piutang.sisa_piutang)}
                        </p>
                    </div>

                    {piutang.saldo_awal.total > 0 && (
                        <div className="mt-5 border-t border-slate-100 pt-4">
                            <h3 className="font-semibold text-slate-900">
                                Rincian Saldo Awal
                            </h3>

                            <div className="mt-3 space-y-2 text-sm">
                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">
                                        Saldo awal
                                    </span>
                                    <span className="font-medium text-slate-900">
                                        {formatRupiah(piutang.saldo_awal.total)}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">
                                        Sudah dibayar
                                    </span>
                                    <span className="font-medium text-emerald-700">
                                        {formatRupiah(piutang.saldo_awal.dibayar)}
                                    </span>
                                </div>

                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">
                                        Sisa saldo awal
                                    </span>
                                    <span className="font-semibold text-slate-900">
                                        {formatRupiah(piutang.saldo_awal.sisa)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Daftar pesanan yang belum lunas */}
                <div className="mt-5">
                    <h3 className="mb-3 font-bold text-slate-900">
                        Pesanan Belum Lunas
                    </h3>

                    {piutang.pesanan.length > 0 ? (
                        <div className="space-y-3">
                            {piutang.pesanan.map((order) => (
                                <Link
                                    key={order.id}
                                    href={`/orders/${order.id}`}
                                    className="block rounded-2xl border border-slate-200 bg-white p-4 hover:bg-slate-50"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <p className="font-semibold text-slate-900">
                                            {order.order_number}
                                        </p>

                                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                                            Belum Lunas
                                        </span>
                                    </div>

                                    <p className="mt-1 text-xs text-slate-500">
                                        {order.delivery_date
                                            ? new Intl.DateTimeFormat('id-ID', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric',
                                            }).format(
                                                new Date(order.delivery_date + 'T00:00:00')
                                            )
                                            : 'Tanggal tidak tersedia'}
                                    </p>

                                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">
                                                Total pesanan
                                            </span>
                                            <span className="font-medium text-slate-900">
                                                {formatRupiah(order.total_amount)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between">
                                            <span className="text-slate-500">
                                                Sudah dibayar
                                            </span>
                                            <span className="font-medium text-emerald-700">
                                                {formatRupiah(order.paid_amount)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between">
                                            <span className="font-semibold text-slate-700">
                                                Sisa tagihan
                                            </span>
                                            <span className="font-bold text-amber-800">
                                                {formatRupiah(order.remaining_amount)}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
                            <p className="font-semibold text-slate-700">
                                Tidak ada pesanan yang belum lunas
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Semua pesanan yang sudah diserahkan telah lunas.
                            </p>
                        </div>
                    )}
                </div>
            </section>


            {/* Pengaturan Harga Produk */}
            <div className="mt-6">
                <div className="mb-4">
                    <h2 className="text-xl font-bold text-slate-900">
                        Harga Produk
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Atur harga khusus untuk pelanggan ini.
                    </p>
                </div>

                {products.length > 0 ? (
                    <div className="space-y-3">
                        {products.map((product) => (
                            <div
                                key={product.id}
                                className="rounded-2xl border border-slate-200 bg-white p-4"
                            >
                                <h3 className="font-bold text-slate-900">
                                    {product.name}
                                </h3>

                                <div className="mt-3 grid grid-cols-2 gap-3">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Harga Standar
                                        </p>
                                        <p className="mt-1 font-semibold text-slate-700">
                                            {formatRupiah(product.default_price)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Harga Pelanggan
                                        </p>
                                        <p className="mt-1 font-bold text-emerald-800">
                                            {formatRupiah(
                                                product.customer_price ??
                                                product.default_price
                                            )}
                                        </p>
                                    </div>
                                </div>

                                {product.has_special_price && (
                                    <span className="mt-3 inline-block rounded-lg bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                                        Harga Khusus
                                    </span>
                                )}

                                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => openPriceForm(product)}
                                        className="min-h-11 rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                                    >
                                        {product.has_special_price
                                            ? 'Ubah Harga'
                                            : 'Atur Harga'}
                                    </button>

                                    {product.has_special_price ? (
                                        <button
                                            type="button"
                                            onClick={() => setShowResetConfirm(product)}
                                            className="min-h-11 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                        >
                                            Reset Harga
                                        </button>
                                    ) : (
                                        <div className="flex items-center justify-center text-xs text-slate-400">
                                            Mengikuti standar
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                        <p className="font-semibold text-slate-700">
                            Belum ada produk aktif
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Aktifkan produk terlebih dahulu untuk mengatur harga.
                        </p>
                    </div>
                )}
            </div>

            {/* Modal Atur Harga */}
            {showPriceForm && selectedProduct && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
                    <form
                        onSubmit={handleSavePrice}
                        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
                    >
                        <h3 className="text-lg font-bold text-slate-900">
                            {selectedProduct.has_special_price
                                ? 'Ubah Harga Khusus'
                                : 'Atur Harga Khusus'}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {selectedProduct.name}
                        </p>

                        <div className="mt-4 rounded-xl bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">
                                Harga Standar
                            </p>
                            <p className="mt-1 font-semibold text-slate-800">
                                {formatRupiah(selectedProduct.default_price)}
                            </p>
                        </div>

                        <label className="mt-4 block text-sm font-semibold text-slate-700">
                            Harga Khusus (Rp)
                        </label>

                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={priceForm.data.price}
                            onChange={(e) =>
                                priceForm.setData('price', e.target.value)
                            }
                            className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                        />

                        {priceForm.errors.price && (
                            <p className="mt-1 text-sm text-red-600">
                                {priceForm.errors.price}
                            </p>
                        )}

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
                            <button
                                type="submit"
                                disabled={priceForm.processing}
                                className="min-h-12 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                            >
                                {priceForm.processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Harga'}
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowPriceForm(false)}
                                disabled={priceForm.processing}
                                className="min-h-12 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Batal
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal Reset Harga */}
            {showResetConfirm && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center">
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-900">
                            Reset Harga Khusus?
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                            Harga {showResetConfirm.name} akan kembali mengikuti
                            harga standar produk.
                        </p>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
                            <button
                                type="button"
                                onClick={handleResetPrice}
                                disabled={isResetting}
                                className="min-h-12 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                                {isResetting ? 'Memproses...' : 'Ya, Reset Harga'}
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowResetConfirm(null)}
                                disabled={isResetting}
                                className="min-h-12 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Dialog Nonaktifkan */}
            {showConfirm && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => !isProcessing && setShowConfirm(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-bold text-slate-900">
                            Nonaktifkan Pelanggan?
                        </h3>
                        <p className="mt-2 text-base text-slate-600">
                            Yakin ingin menonaktifkan{' '}
                            <strong>{customer.name}</strong>?
                        </p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
                            <button
                                type="button"
                                onClick={handleDeactivate}
                                disabled={isProcessing}
                                className="min-h-12 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white disabled:opacity-60"
                            >
                                {isProcessing ? 'Memproses...' : 'Ya, Nonaktifkan'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowConfirm(false)}
                                disabled={isProcessing}
                                className="min-h-12 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Dialog Aktifkan */}
            {showActivateConfirm && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => !isActivating && setShowActivateConfirm(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-bold text-slate-900">
                            Aktifkan Kembali Pelanggan?
                        </h3>
                        <p className="mt-2 text-base text-slate-600">
                            Yakin ingin mengaktifkan kembali{' '}
                            <strong>{customer.name}</strong>?
                        </p>
                        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
                            <button
                                type="button"
                                onClick={handleActivate}
                                disabled={isActivating}
                                className="min-h-12 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-60"
                            >
                                {isActivating ? 'Memproses...' : 'Ya, Aktifkan'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowActivateConfirm(false)}
                                disabled={isActivating}
                                className="min-h-12 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700"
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
