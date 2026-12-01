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

interface ShowProps {
    customer: Customer;
}

export default function Show({ customer }: ShowProps) {
    const [showConfirm, setShowConfirm] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const [showActivateConfirm, setShowActivateConfirm] = useState(false);
    const [isActivating, setIsActivating] = useState(false);

    const handleDeactivate = () => {
        router.patch(
            `/customers/${customer.id}/deactivate`,
            {},
            {
                onStart: () => setIsProcessing(true),
                onSuccess: () => {
                    setShowConfirm(false);
                },
                onFinish: () => {
                    setIsProcessing(false);
                },
            }
        );
    };

    const handleActivate = () => {
        router.patch(
            `/customers/${customer.id}/activate`,
            {},
            {
                onStart: () => setIsActivating(true),
                onSuccess: () => {
                    setShowActivateConfirm(false);
                },
                onFinish: () => {
                    setIsActivating(false);
                },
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
                        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-emerald-800 active:bg-emerald-900 sm:w-auto"
                    >
                        Edit Pelanggan
                    </Link>
                </div>
            </div>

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
                        <p className="mt-1 text-base font-medium text-slate-900">
                            {customer.contact_person || '-'}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Nomor Telepon</p>
                        <p className="mt-1 text-base font-medium text-slate-900">
                            {customer.phone ? (
                                <a
                                    href={`tel:${customer.phone}`}
                                    className="text-emerald-700 underline-offset-4 hover:underline"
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
                        <p className="mt-1 whitespace-pre-line break-words text-base font-medium text-slate-900">
                            {customer.address || '-'}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Catatan</p>
                        <p className="mt-1 whitespace-pre-line break-words text-base font-medium text-slate-900">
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
                                className="min-h-12 w-full shrink-0 cursor-pointer rounded-xl border border-red-300 px-5 py-3 text-base font-semibold text-red-700 transition-colors hover:bg-red-50 active:bg-red-100 disabled:opacity-60 sm:w-auto"
                            >
                                Nonaktifkan Pelanggan
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="mt-8 border-t border-slate-200 pt-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-500">
                            Pelanggan ini tidak aktif dan tidak dapat dipilih
                            untuk pesanan baru.
                        </p>

                        <button
                            type="button"
                            onClick={() => setShowActivateConfirm(true)}
                            disabled={isActivating}
                            className="min-h-12 w-full shrink-0 rounded-xl bg-emerald-700 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
                        >
                            Aktifkan Kembali
                        </button>
                    </div>
                </div>
                )}
            </div>

            {/* Dialog Konfirmasi Ramah Mobile */}
            {showConfirm && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="judul-konfirmasi-nonaktif"
                    onClick={() => !isProcessing && setShowConfirm(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
                        aria-busy={isProcessing}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3
                            id="judul-konfirmasi-nonaktif"
                            className="text-lg font-bold text-slate-900"
                        >
                            Nonaktifkan Pelanggan?
                        </h3>
                        <p className="mt-2 text-base text-slate-600">
                            Yakin ingin menonaktifkan{' '}
                            <span className="font-semibold text-slate-900">
                                {customer.name}
                            </span>
                            ? Pelanggan ini tidak akan bisa dipilih saat
                            membuat pesanan baru.
                        </p>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
                            <button
                                type="button"
                                onClick={handleDeactivate}
                                disabled={isProcessing}
                                className="min-h-12 w-full cursor-pointer rounded-xl bg-red-600 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-red-700 active:bg-red-800 disabled:opacity-60 sm:w-auto"
                            >
                                {isProcessing
                                    ? 'Memproses...'
                                    : 'Ya, Nonaktifkan'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowConfirm(false)}
                                disabled={isProcessing}
                                className="min-h-12 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 active:bg-slate-100 disabled:opacity-60 sm:w-auto"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showActivateConfirm && (
            <div
                className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 sm:items-center"
                role="dialog"
                aria-modal="true"
                aria-labelledby="judul-konfirmasi-aktivasi"
                onClick={() => !isActivating && setShowActivateConfirm(false)}
            >
                <div
                    className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
                    aria-busy={isActivating}
                    onClick={(e) => e.stopPropagation()}
                >
                    <h3
                        id="judul-konfirmasi-aktivasi"
                        className="text-lg font-bold text-slate-900"
                    >
                        Aktifkan Kembali Pelanggan?
                    </h3>

                    <p className="mt-2 text-base text-slate-600">
                        Yakin ingin mengaktifkan kembali{' '}
                        <span className="font-semibold text-slate-900">
                            {customer.name}
                        </span>
                        ? Pelanggan ini akan bisa dipilih untuk pesanan baru.
                    </p>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
                        <button
                            type="button"
                            onClick={handleActivate}
                            disabled={isActivating}
                            className="min-h-12 w-full rounded-xl bg-emerald-700 px-5 py-3 text-base font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 sm:w-auto"
                        >
                            {isActivating ? 'Memproses...' : 'Ya, Aktifkan'}
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowActivateConfirm(false)}
                            disabled={isActivating}
                            className="min-h-12 w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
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