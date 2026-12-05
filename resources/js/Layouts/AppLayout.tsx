import { useState, type ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Home,
    ClipboardList,
    Users,
    Wallet,
    LayoutGrid,
    Package,
    Settings,
    X,
    ChevronRight,
} from 'lucide-react';

interface AppLayoutProps {
    title: string;
    children: ReactNode;
}

type MenuKey = 'beranda' | 'pesanan' | 'pelanggan' | 'pembayaran' | 'lainnya';

export default function AppLayout({ title, children }: AppLayoutProps) {
    const { url } = usePage();
    const [menuLainnyaTerbuka, setMenuLainnyaTerbuka] = useState(false);

    const menuAktif: MenuKey = url.startsWith('/customers')
        ? 'pelanggan'
        : url.startsWith('/pesanan')
          ? 'pesanan'
          : url.startsWith('/pembayaran')
            ? 'pembayaran'
            : url.startsWith('/products') || url.startsWith('/pengaturan')
              ? 'lainnya'
              : 'beranda';

    const menuUtama = [
        { key: 'beranda', label: 'Beranda', href: '/', icon: Home },
        { key: 'pesanan', label: 'Pesanan', href: '/pesanan', icon: ClipboardList },
        { key: 'pelanggan', label: 'Pelanggan', href: '/customers', icon: Users },
        { key: 'pembayaran', label: 'Pembayaran', href: '/pembayaran', icon: Wallet },
    ] as const;

    const menuLainnya = [
        {
            label: 'Produk',
            deskripsi: 'Atur jenis tempe dan harga',
            href: '/products',
            icon: Package,
        },
        {
            label: 'Pengaturan',
            deskripsi: 'Pengaturan aplikasi',
            href: '/pengaturan',
            icon: Settings,
        },
    ];

    return (
        <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
            <Head title={`${title} - TempeOrder`} />

            {/* Sidebar desktop */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
                <div className="border-b border-slate-200 px-6 py-5">
                    <h1 className="text-xl font-bold text-emerald-800">
                        TempeOrder
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Catatan Pesanan Tempe
                    </p>
                </div>

                <nav className="flex-1 space-y-2 px-3 py-4">
                    {menuUtama.map((item) => {
                        const Icon = item.icon;
                        const aktif = menuAktif === item.key;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 font-medium ${
                                    aktif
                                        ? 'bg-emerald-50 text-emerald-800'
                                        : 'text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                <Icon className="h-5 w-5" />
                                {item.label}
                            </Link>
                        );
                    })}

                    <div className="border-t border-slate-200 pt-4">
                        <p className="mb-2 px-4 text-xs font-semibold uppercase text-slate-400">
                            Lainnya
                        </p>

                        {menuLainnya.map((item) => {
                            const Icon = item.icon;
                            const aktif = url.startsWith(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 font-medium ${
                                        aktif
                                            ? 'bg-emerald-50 text-emerald-800'
                                            : 'text-slate-700 hover:bg-slate-100'
                                    }`}
                                >
                                    <Icon className="h-5 w-5" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                </nav>
            </aside>

            {/* Konten halaman */}
            <div className="md:pl-64">
                <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-5 sm:px-6 md:pb-12">
                    {children}
                </main>
            </div>

            {/* Bottom navigation mobile */}
            <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white md:hidden">
                <div className="mx-auto grid h-[74px] max-w-lg grid-cols-5">
                    {menuUtama.map((item) => {
                        const Icon = item.icon;
                        const aktif = menuAktif === item.key && !menuLainnyaTerbuka;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                onClick={() => setMenuLainnyaTerbuka(false)}
                                className={`flex flex-col items-center justify-center gap-1 ${
                                    aktif ? 'font-semibold text-emerald-700' : 'text-slate-500'
                                }`}
                            >
                                <span className={`flex h-8 w-12 items-center justify-center rounded-full ${aktif ? 'bg-emerald-100' : ''}`}>
                                    <Icon className="h-5 w-5" />
                                </span>
                                <span className="text-[11px]">{item.label}</span>
                            </Link>
                        );
                    })}

                    <button
                        type="button"
                        onClick={() => setMenuLainnyaTerbuka(true)}
                        className={`flex flex-col items-center justify-center gap-1 ${
                            menuAktif === 'lainnya' || menuLainnyaTerbuka
                                ? 'font-semibold text-emerald-700'
                                : 'text-slate-500'
                        }`}
                    >
                        <span className="flex h-8 w-12 items-center justify-center">
                            <LayoutGrid className="h-5 w-5" />
                        </span>
                        <span className="text-[11px]">Lainnya</span>
                    </button>
                </div>
            </nav>

            {/* Drawer menu lainnya */}
            {menuLainnyaTerbuka && (
                <div
                    className="fixed inset-0 z-50 flex items-end bg-slate-900/50 md:hidden"
                    onClick={() => setMenuLainnyaTerbuka(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu Lainnya"
                        className="w-full rounded-t-3xl bg-white px-5 pb-8 pt-5"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold">Menu Lainnya</h2>
                            <button
                                type="button"
                                aria-label="Tutup menu"
                                onClick={() => setMenuLainnyaTerbuka(false)}
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            {menuLainnya.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMenuLainnyaTerbuka(false)}
                                        className="flex min-h-[72px] items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                                    >
                                        <div className="flex items-center gap-4">
                                            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                                                <Icon className="h-6 w-6" />
                                            </span>
                                            <div>
                                                <p className="font-bold">{item.label}</p>
                                                <p className="text-sm text-slate-500">
                                                    {item.deskripsi}
                                                </p>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-slate-400" />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
