
import AppLayout from '../../Layouts/AppLayout';
import { Link, useForm } from '@inertiajs/react';

interface Product {
    id: number;
    name: string;
    default_price: string;
}

interface Props {
    product: Product;
}

export default function Edit({ product }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: product.name,
        default_price: product.default_price,
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        put(`/products/${product.id}`);
    };

    return (
        <AppLayout title="Edit Produk">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">
                    Edit Produk
                </h1>
                <p className="mt-1 text-slate-500">
                    Perbarui informasi {product.name}.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5"
            >
                {/* Nama Produk */}
                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Nama Produk
                    </label>

                    <input
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Contoh: Tempe Panjang"
                        className="min-h-12 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                    />

                    {errors.name && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.name}
                        </p>
                    )}
                </div>

                {/* Harga Standar */}
                <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Harga Standar (Rp)
                    </label>

                    <input
                        type="number"
                        min="0"
                        step="1"
                        value={data.default_price}
                        onChange={(e) =>
                            setData('default_price', e.target.value)
                        }
                        placeholder="Contoh: 9000"
                        className="min-h-12 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600"
                    />

                    {errors.default_price && (
                        <p className="mt-1 text-sm text-red-600">
                            {errors.default_price}
                        </p>
                    )}
                </div>

                {/* Tombol */}
                <div className="flex flex-col gap-3 pt-3 sm:flex-row-reverse">
                    <button
                        type="submit"
                        disabled={processing}
                        className="min-h-12 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </button>

                    <Link
                        href={`/products`}
                        className="flex min-h-12 items-center justify-center rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Batal
                    </Link>
                </div>
            </form>
        </AppLayout>
    );
}
