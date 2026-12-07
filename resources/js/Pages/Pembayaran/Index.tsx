
import AppLayout from '../../Layouts/AppLayout';
import { Link } from '@inertiajs/react';
import { Plus, Wallet, CalendarDays } from 'lucide-react';

interface Customer {
    id: number;
    name: string;
}

interface Payment {
    id: number;
    payment_date: string;
    amount: string | number;
    method: string;
    notes: string | null;
    voided_at: string | null;
    allocated_amount: string | number | null;
    customer: Customer;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    payments: {
        data: Payment[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
    };
}

const rupiah = (value: string | number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

const tanggal = (value: string) => {
    const [year, month, day] = value.split('T')[0].split('-').map(Number);

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(year, month - 1, day));
};

export default function Index({ payments }: Props) {
    return (
        <AppLayout title="Pembayaran">
            <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Pembayaran
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Catatan uang masuk pelanggan
                    </p>
                </div>

                <Link
                    href="/payments/create"
                    className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white"
                >
                    <Plus className="h-4 w-4" />
                    Tambah
                </Link>
            </div>

            {payments.data.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                    <Wallet className="mx-auto h-10 w-10 text-slate-300" />
                    <h2 className="mt-3 font-bold text-slate-800">
                        Belum ada pembayaran
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Pembayaran pelanggan yang dicatat akan muncul di sini.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {payments.data.map((payment) => {
                        const allocated = Number(payment.allocated_amount ?? 0);
                        const remaining = Number(payment.amount) - allocated;

                        return (
                            <div
                                key={payment.id}
                                className="rounded-2xl border border-slate-200 bg-white p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            {payment.customer.name}
                                        </h2>
                                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                            <CalendarDays className="h-3.5 w-3.5" />
                                            {tanggal(payment.payment_date)}
                                        </p>
                                    </div>

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                            payment.voided_at
                                                ? 'bg-red-100 text-red-700'
                                                : 'bg-emerald-100 text-emerald-700'
                                        }`}
                                    >
                                        {payment.voided_at ? 'Dibatalkan' : 'Tercatat'}
                                    </span>
                                </div>

                                <div className="mt-4 border-t border-slate-100 pt-3">
                                    <p className="text-xl font-bold text-slate-900">
                                        {rupiah(payment.amount)}
                                    </p>

                                    <div className="mt-2 flex justify-between text-sm">
                                        <span className="text-slate-500">
                                            Metode
                                        </span>
                                        <span className="font-medium text-slate-700">
                                            {payment.method === 'tunai' ? 'Tunai' : 'Transfer bank'}
                                        </span>
                                    </div>

                                    <div className="mt-1 flex justify-between text-sm">
                                        <span className="text-slate-500">
                                            Dialokasikan
                                        </span>
                                        <span className="font-medium text-slate-700">
                                            {rupiah(allocated)}
                                        </span>
                                    </div>

                                    {!payment.voided_at && (
                                        <div className="mt-1 flex justify-between text-sm">
                                            <span
                                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                  payment.voided_at
                                                      ? 'bg-red-100 text-red-700'
                                                      : remaining <= 0
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : allocated > 0
                                                          ? 'bg-amber-100 text-amber-700'
                                                          : 'bg-slate-100 text-slate-600'
                                              }`}
                                            >
                                                {payment.voided_at
                                                    ? 'Dibatalkan'
                                                    : remaining <= 0
                                                      ? 'Dialokasikan'
                                                      : allocated > 0
                                                        ? 'Dialokasikan Sebagian'
                                                        : 'Belum Dialokasikan'}
                                            </span>
                                            <span className="font-semibold text-amber-700">
                                                {rupiah(remaining)}
                                            </span>
                                        </div>
                                    )}

                                    {payment.notes && (
                                        <p className="mt-3 whitespace-pre-line text-sm text-slate-500">
                                            {payment.notes}
                                        </p>
                                    )}
                                    <Link
                                        href={`/payments/${payment.id}`}
                                        className="mt-4 flex min-h-10 w-full items-center justify-center rounded-xl border border-emerald-600 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                                    >
                                        Lihat Detail Pembayaran →
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {payments.last_page > 1 && (
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {payments.links.map((link, index) => (
                        <Link
                            key={index}
                            href={link.url ?? '#'}
                            preserveScroll
                            className={`rounded-lg border px-3 py-2 text-sm ${
                                link.active
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : 'border-slate-200 bg-white text-slate-700'
                            } ${!link.url ? 'pointer-events-none opacity-40' : ''}`}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            )}
        </AppLayout>
    );
}
