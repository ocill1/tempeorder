import AppLayout from '../../Layouts/AppLayout';
import { Link } from '@inertiajs/react';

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

export default function Index({ customers }: CustomerPageProps) {
    return (
        <AppLayout title="Pelanggan">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Daftar Pelanggan
                </h1>
                <p className="mt-1 text-slate-500">
                    {customers.total} pelanggan terdaftar
                </p>
            </div>

            <Link
                href="/customers/create"
                className="mb-5 flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white"
            >
                + Tambah Pelanggan
            </Link>

            {customers.data.length > 0 ? (
                <div className="space-y-3">
                    {customers.data.map((customer) => (
                        <Link
                            key={customer.id}
                            href={`/customers/${customer.id}`}
                            className="block rounded-2xl border border-slate-200 bg-white p-4"
                        >
                            <h2 className="font-bold text-slate-900">
                                {customer.name}
                            </h2>

                            <p className="mt-1 text-sm text-slate-600">
                                {customer.phone}
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                {customer.address}
                            </p>

                            <span className={`mt-3 inline-block rounded-lg px-3 py-1 text-xs font-semibold ${
                                customer.is_active
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-100 text-slate-600'
                            }`}>
                                {customer.is_active ? 'Aktif' : 'Tidak Aktif'}
                            </span>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                    <p className="font-semibold text-slate-700">
                        Belum ada pelanggan
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        Pelanggan yang ditambahkan akan muncul di sini.
                    </p>
                </div>
            )}
        </AppLayout>
    );
}
