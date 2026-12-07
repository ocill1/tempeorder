import AppLayout from '../../Layouts/AppLayout';
import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Wallet } from 'lucide-react';

interface Customer {
    id: number;
    name: string;
    phone: string;
}

interface Props {
    customers: Customer[];
}

export default function Create({ customers }: Props) {
    const today = new Date();
    const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    const { data, setData, post, processing, errors } = useForm({
        customer_id: '',
        payment_date: localDate,
        amount: '',
        method: 'tunai',
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/payments');
    };

    return (
        <AppLayout title="Tambah Pembayaran">
            <div className="mb-6 flex items-center gap-3">
                <Link
                    href="/payments"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>

                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Tambah Pembayaran
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Catat uang masuk dari pelanggan
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-4 flex items-center gap-2">
                        <Wallet className="h-5 w-5 text-emerald-700" />
                        <h2 className="font-bold text-slate-900">
                            Informasi Pembayaran
                        </h2>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Pelanggan
                            </label>
                            <select
                                value={data.customer_id}
                                onChange={(e) => setData('customer_id', e.target.value)}
                                className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                                required
                            >
                                <option value="">Pilih pelanggan</option>
                                {customers.map((customer) => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.name} - {customer.phone}
                                    </option>
                                ))}
                            </select>
                            {errors.customer_id && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.customer_id}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Tanggal pembayaran
                            </label>
                            <input
                                type="date"
                                value={data.payment_date}
                                onChange={(e) => setData('payment_date', e.target.value)}
                                className="min-h-12 w-full rounded-xl border border-slate-300 px-3 text-sm"
                                required
                            />
                            {errors.payment_date && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.payment_date}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Nominal pembayaran (Rp)
                            </label>
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={data.amount}
                                onChange={(e) => setData('amount', e.target.value)}
                                placeholder="Contoh: 500000"
                                className="min-h-12 w-full rounded-xl border border-slate-300 px-3 text-sm"
                                required
                            />
                            {errors.amount && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.amount}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Metode pembayaran
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { value: 'tunai', label: 'Tunai' },
                                    { value: 'transfer', label: 'Transfer bank' },
                                ].map((method) => (
                                    <button
                                        key={method.value}
                                        type="button"
                                        onClick={() => setData('method', method.value)}
                                        className={`min-h-12 rounded-xl border px-3 text-sm font-semibold ${
                                            data.method === method.value
                                                ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                                                : 'border-slate-300 bg-white text-slate-600'
                                        }`}
                                    >
                                        {method.label}
                                    </button>
                                ))}
                            </div>
                            {errors.method && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.method}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Catatan (opsional)
                            </label>
                            <textarea
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                rows={3}
                                placeholder="Contoh: Pembayaran untuk pesanan minggu ini"
                                className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                            />
                            {errors.notes && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.notes}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                <button
                    type="submit"
                    disabled={processing || customers.length === 0}
                    className="min-h-12 w-full rounded-xl bg-emerald-600 px-4 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                    {processing ? 'Menyimpan...' : 'Simpan Pembayaran'}
                </button>
            </form>
        </AppLayout>
    );
}
