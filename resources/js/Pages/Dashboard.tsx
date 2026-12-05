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
} from 'lucide-react';

import AppLayout from '../Layouts/AppLayout';

type TabJadwal = 'hari_ini' | 'besok' | 'lusa';

export default function Dashboard() {
    const [tabAktif, setTabAktif] = useState<TabJadwal>('hari_ini');

    const tanggalSekarang = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date());

    const daftarTab = [
        { key: 'hari_ini', label: 'Hari Ini' },
        { key: 'besok', label: 'Besok' },
        { key: 'lusa', label: 'Lusa' },
    ] as const;

    return (
        <AppLayout title="Beranda">
            {/* Header */}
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
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                            <ClipboardList className="h-5 w-5" />
                        </div>

                        <p className="mt-3 text-sm text-slate-500">
                            Pesanan belum diserahkan
                        </p>

                        <p className="mt-1 text-2xl font-bold text-slate-900">
                            —
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                            <Wallet className="h-5 w-5" />
                        </div>

                        <p className="mt-3 text-sm text-slate-500">
                            Total piutang
                        </p>

                        <p className="mt-1 text-2xl font-bold text-slate-900">
                            —
                        </p>
                    </div>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                    Ringkasan akan muncul setelah data backend dihubungkan.
                </p>
            </section>

            {/* Pesanan yang perlu diperhatikan */}
            <section className="mb-7">
                <div className="mb-3 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-amber-600" />

                    <h2 className="text-lg font-bold text-slate-900">
                        Perlu Diperhatikan
                    </h2>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <p className="font-semibold text-amber-900">
                        Pesanan belum diserahkan
                    </p>

                    <p className="mt-1 text-sm leading-relaxed text-amber-800">
                        Pesanan yang belum diserahkan dan pesanan lama akan
                        ditampilkan di bagian ini.
                    </p>

                    <p className="mt-3 text-xs text-amber-700">
                        Menunggu integrasi data pesanan.
                    </p>
                </div>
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

                {/* Tab tanggal */}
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

                {/* Konten jadwal */}
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-9 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                        <Package className="h-6 w-6 text-slate-400" />
                    </div>

                    <h3 className="mt-3 font-semibold text-slate-800">
                        Belum ada data pesanan
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Jadwal {tabAktif === 'hari_ini' ? 'hari ini' : tabAktif === 'besok' ? 'besok' : 'lusa'} akan muncul di sini.
                    </p>
                </div>
            </section>

            {/* Informasi produk */}
            <section className="mb-5">
                <Link
                    href="/products"
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:bg-slate-50 active:bg-slate-100"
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
