
import AppLayout from '../../Layouts/AppLayout';
import { Link, useForm } from '@inertiajs/react';

interface Customer {
    id: number;
    name: string;
    contact_person: string | null;
    phone: string;
    address: string;
    notes: string | null;
    is_active: boolean;
}

interface EditProps {
    customer: Customer;
}

export default function Edit({ customer }: EditProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: customer.name,
        contact_person: customer.contact_person ?? '',
        phone: customer.phone,
        address: customer.address,
        notes: customer.notes ?? '',
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        put(`/customers/${customer.id}`);
    };

    return (
        <AppLayout title="Edit Pelanggan">
            <div className="mb-6">
                <Link
                    href={`/customers/${customer.id}`}
                    className="text-sm font-medium text-emerald-700"
                >
                    ← Kembali ke Detail Pelanggan
                </Link>

                <h1 className="mt-4 text-2xl font-bold text-slate-900">
                    Edit Pelanggan
                </h1>

                <p className="mt-1 text-slate-500">
                    Perbarui informasi pelanggan.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
            >
                <div className="flex flex-col gap-2">
                    <label className="font-medium text-slate-700">
                        Nama Pelanggan *
                    </label>
                    <input
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                    />
                    {errors.name && (
                        <p className="text-sm text-red-600">{errors.name}</p>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label className="font-medium text-slate-700">
                        Nama Kontak
                    </label>
                    <input
                        type="text"
                        value={data.contact_person}
                        onChange={(e) =>
                            setData('contact_person', e.target.value)
                        }
                        className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                    />
                    {errors.contact_person && (
                        <p className="text-sm text-red-600">
                            {errors.contact_person}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label className="font-medium text-slate-700">
                        Nomor Telepon *
                    </label>
                    <input
                        type="tel"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                    />
                    {errors.phone && (
                        <p className="text-sm text-red-600">{errors.phone}</p>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label className="font-medium text-slate-700">
                        Alamat *
                    </label>
                    <textarea
                        rows={3}
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                    />
                    {errors.address && (
                        <p className="text-sm text-red-600">{errors.address}</p>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <label className="font-medium text-slate-700">
                        Catatan
                    </label>
                    <textarea
                        rows={3}
                        value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                    />
                    {errors.notes && (
                        <p className="text-sm text-red-600">{errors.notes}</p>
                    )}
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                    <Link
                        href={`/customers/${customer.id}`}
                        className="flex min-h-12 items-center justify-center rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700"
                    >
                        Batal
                    </Link>

                    <button
                        type="submit"
                        disabled={processing}
                        className="min-h-12 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
