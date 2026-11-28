import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { ArrowLeft, Save } from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        contact_person: '',
        phone: '',
        address: '',
        notes: '',
    });

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        post('/customers');
    }

    return (
        <AppLayout title="Tambah Pelanggan">
            <Head title="Tambah Pelanggan" />

            <div className="max-w-3xl mx-auto space-y-6">
                <div>
                    <Link
                        href="/customers"
                        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-4"
                    >
                        <ArrowLeft size={16} />
                        Kembali ke pelanggan
                    </Link>

                    <h1 className="text-2xl font-bold text-gray-900">
                        Tambah Pelanggan
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Masukkan informasi pelanggan baru.
                    </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="bg-white border border-gray-200 rounded-xl p-6 md:p-8 flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Nama Pelanggan *
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="Contoh: Toko Berkah"
                        />
                        {errors.name && (
                            <p className="text-sm text-red-600 mt-1">{errors.name}</p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Nama Kontak Person
                        </label>
                        <input
                            type="text"
                            value={data.contact_person}
                            onChange={(e) => setData('contact_person', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                            placeholder="Nama pemesan atau penanggung jawab"
                        />
                        {errors.contact_person && (
                            <p className="text-sm text-red-600 mt-1">{errors.contact_person}</p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Nomor HP *
                        </label>
                        <input
                            type="tel"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                            placeholder="08xxxxxxxxxx"
                        />
                        {errors.phone && (
                            <p className="text-sm text-red-600 mt-1">{errors.phone}</p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Alamat *
                        </label>
                        <textarea
                            value={data.address}
                            onChange={(e) => setData('address', e.target.value)}
                            rows={3}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                            placeholder="Alamat lengkap pelanggan"
                        />
                        {errors.address && (
                            <p className="text-sm text-red-600 mt-1">{errors.address}</p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Catatan
                        </label>
                        <textarea
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            rows={3}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                            placeholder="Catatan tambahan (opsional)"
                        />
                        {errors.notes && (
                            <p className="text-sm text-red-600 mt-1">{errors.notes}</p>
                        )}
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-5 border-t border-gray-200">
                        <Link
                            href="/customers"
                            className="px-4 py-2.5 text-center text-sm font-medium border rounded-lg hover:bg-gray-50"
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                        >
                            <Save size={16} />
                            {processing ? 'Menyimpan...' : 'Simpan Pelanggan'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
