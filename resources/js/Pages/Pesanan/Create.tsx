import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import {
    ArrowLeft,
    Plus,
    Trash2,
    Package,
    CalendarDays,
    ShoppingCart,
    Search,
    ChevronDown,
    Check,
    UserRound,
    Phone,
} from 'lucide-react';

interface Customer {
    id: number;
    name: string;
    phone: string;
    address: string;
}

interface Product {
    id: number;
    name: string;
    default_price: string | number;
}

interface CustomerPrice {
    customer_id: number;
    product_id: number;
    price: string | number;
}

interface OrderItemInput {
    product_id: string;
    quantity: number | '';
    is_bonus: boolean;
}

interface Props {
    customers: Customer[];
    products: Product[];
    customerPrices: CustomerPrice[];
}

interface OrderForm {
    customer_id: string;
    delivery_date: string;
    delivery_method: string;
    delivery_address: string;
    notes: string;
    items: OrderItemInput[];
}

const getTanggalHariIni = () => {
    const tanggal = new Date();
    const tahun = tanggal.getFullYear();
    const bulan = String(tanggal.getMonth() + 1).padStart(2, '0');
    const hari = String(tanggal.getDate()).padStart(2, '0');

    return `${tahun}-${bulan}-${hari}`;
};

const formatRupiah = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
};

export default function Create({
    customers,
    products,
    customerPrices,
}: Props) {
    const { data, setData, post, processing, errors } = useForm<OrderForm>({
        customer_id: '',
        delivery_date: getTanggalHariIni(),
        delivery_method: 'diantar',
        delivery_address: '',
        notes: '',
        items: [
            {
                product_id: '',
                quantity: 1,
                is_bonus: false,
            },
        ],
    });

    const [dropdownPelangganTerbuka, setDropdownPelangganTerbuka] =
    useState(false);

    const [pencarianPelanggan, setPencarianPelanggan] = useState('');

    const pelangganTerfilter = customers.filter((customer) => {
        const keyword = pencarianPelanggan.toLowerCase();

        return (
            customer.name.toLowerCase().includes(keyword) ||
            customer.phone.toLowerCase().includes(keyword)
        );
    });

    const [dropdownProdukAktif, setDropdownProdukAktif] =
    useState<number | null>(null);

    const [pencarianProduk, setPencarianProduk] = useState('');

    const pilihProduk = (index: number, product: Product) => {
    ubahItem(index, 'product_id', String(product.id));

    setDropdownProdukAktif(null);
    setPencarianProduk('');
    };

    const pilihPelanggan = (customer: Customer) => {
        setData((previous) => ({
            ...previous,
            customer_id: String(customer.id),
            delivery_address: customer.address ?? '',
        }));

        setDropdownPelangganTerbuka(false);
        setPencarianPelanggan('');
    };

    const pelangganTerpilih = customers.find(
        (customer) => customer.id === Number(data.customer_id),
    );

    const tambahProduk = () => {
        setData('items', [
            ...data.items,
            {
                product_id: '',
                quantity: 1,
                is_bonus: false,
            },
        ]);
    };

    const hapusProduk = (index: number) => {
        setData(
            'items',
            data.items.filter((_, i) => i !== index),
        );
    };

    const ubahItem = (
        index: number,
        field: keyof OrderItemInput,
        value: string | number | boolean,
    ) => {
        const items = [...data.items];

        items[index] = {
            ...items[index],
            [field]: value,
        };

        setData('items', items);
    };

    const getHargaProduk = (item: OrderItemInput) => {
        if (item.is_bonus || !data.customer_id || !item.product_id) {
            return 0;
        }

        const product = products.find(
            (p) => p.id === Number(item.product_id),
        );

        if (!product) return 0;

        const specialPrice = customerPrices.find(
            (price) =>
                price.customer_id === Number(data.customer_id) &&
                price.product_id === product.id,
        );

        return Number(
            specialPrice?.price ?? product.default_price,
        );
    };

    const totalPesanan = data.items.reduce((total, item) => {
        return total + getHargaProduk(item) * Number(item.quantity || 0);
    }, 0);

    const totalBungkus = data.items.reduce((total, item) => {
        return total + Number(item.quantity || 0);
    }, 0);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        post('/orders');
    };

    return (
        <AppLayout title="Buat Pesanan">
            <div className="mb-6 flex items-center gap-3">
                <a
                    href="/orders"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white"
                >
                    <ArrowLeft className="h-5 w-5" />
                </a>

                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Buat Pesanan
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Masukkan informasi pesanan pelanggan.
                    </p>
                </div>
            </div>

            <form onSubmit={submit} className="space-y-5">
                {/* Informasi pelanggan */}
                
            <div className="relative">
                <button
                    type="button"
                    onClick={() =>
                        setDropdownPelangganTerbuka(!dropdownPelangganTerbuka)
                    }
                    className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-left transition-colors ${
                        dropdownPelangganTerbuka
                            ? 'border-emerald-600 ring-2 ring-emerald-100'
                            : 'border-slate-300 hover:border-emerald-500'
                    }`}
                >
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <UserRound className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                            {pelangganTerpilih ? (
                                <>
                                    <p className="truncate font-semibold text-slate-900">
                                        {pelangganTerpilih.name}
                                    </p>
                                    <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                                        <Phone className="h-3.5 w-3.5" />
                                        {pelangganTerpilih.phone}
                                    </p>
                                </>
                            ) : (
                                <>
                                    <p className="font-semibold text-slate-700">
                                        Pilih pelanggan
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Cari nama atau nomor telepon
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    <ChevronDown
                        className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                            dropdownPelangganTerbuka ? 'rotate-180' : ''
                        }`}
                    />
                </button>

                {dropdownPelangganTerbuka && (
                    <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                        <div className="border-b border-slate-100 p-3">
                            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
                                <Search className="h-4 w-4 shrink-0 text-slate-400" />

                                <input
                                    type="search"
                                    autoFocus
                                    value={pencarianPelanggan}
                                    onChange={(event) =>
                                        setPencarianPelanggan(event.target.value)
                                    }
                                    placeholder="Cari pelanggan..."
                                    className="min-h-11 w-full border-0 bg-transparent text-base outline-none focus:ring-0"
                                />
                            </div>
                        </div>

                        <div className="max-h-64 overflow-y-auto p-2">
                            {pelangganTerfilter.length > 0 ? (
                                pelangganTerfilter.map((customer) => {
                                    const terpilih =
                                        data.customer_id === String(customer.id);

                                    return (
                                        <button
                                            key={customer.id}
                                            type="button"
                                            onClick={() => pilihPelanggan(customer)}
                                            className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                                                terpilih
                                                    ? 'bg-emerald-50'
                                                    : 'hover:bg-slate-50 active:bg-slate-100'
                                            }`}
                                        >
                                            <div className="min-w-0">
                                                <p className={`truncate font-semibold ${
                                                    terpilih
                                                        ? 'text-emerald-800'
                                                        : 'text-slate-800'
                                                }`}>
                                                    {customer.name}
                                                </p>

                                                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                                                    <Phone className="h-3.5 w-3.5" />
                                                    {customer.phone}
                                                </p>
                                            </div>

                                            {terpilih && (
                                                <Check className="h-5 w-5 shrink-0 text-emerald-700" />
                                            )}
                                        </button>
                                    );
                                })
                            ) : (
                                <div className="px-4 py-8 text-center">
                                    <UserRound className="mx-auto h-8 w-8 text-slate-300" />
                                    <p className="mt-2 font-medium text-slate-700">
                                        Pelanggan tidak ditemukan
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Coba nama atau nomor telepon lain.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="border-t border-slate-100 bg-slate-50 px-4 py-2">
                            <p className="text-xs text-slate-500">
                                {pelangganTerfilter.length} pelanggan ditemukan
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {errors.customer_id && (
                <p className="mt-1 text-sm text-red-600">
                    {errors.customer_id}
                </p>
            )}


                {/* Informasi pengiriman */}
                <section className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-4 flex items-center gap-2">
                        <CalendarDays className="h-5 w-5 text-emerald-700" />
                        <h2 className="font-bold text-slate-900">
                            Informasi Pengiriman
                        </h2>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Tanggal pengiriman *
                            </label>

                            <input
                                type="date"
                                value={data.delivery_date}
                                onChange={(event) =>
                                    setData('delivery_date', event.target.value)
                                }
                                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm"
                                required
                            />

                            {errors.delivery_date && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.delivery_date}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Metode penyerahan *
                            </label>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setData('delivery_method', 'diantar')
                                    }
                                    className={`rounded-xl border px-3 py-3 text-sm font-semibold ${
                                        data.delivery_method === 'diantar'
                                            ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                                            : 'border-slate-200 text-slate-600'
                                    }`}
                                >
                                    Diantar
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setData('delivery_method', 'diambil')
                                    }
                                    className={`rounded-xl border px-3 py-3 text-sm font-semibold ${
                                        data.delivery_method === 'diambil'
                                            ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                                            : 'border-slate-200 text-slate-600'
                                    }`}
                                >
                                    Diambil
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Alamat pengiriman *
                            </label>

                            <textarea
                                value={data.delivery_address}
                                onChange={(event) =>
                                    setData(
                                        'delivery_address',
                                        event.target.value,
                                    )
                                }
                                rows={3}
                                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm"
                                placeholder="Alamat pengiriman"
                                required
                            />

                            {errors.delivery_address && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.delivery_address}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Produk pesanan */}
                <section className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <ShoppingCart className="h-5 w-5 text-emerald-700" />
                            <h2 className="font-bold text-slate-900">
                                Produk Pesanan
                            </h2>
                        </div>

                        <span className="text-xs text-slate-500">
                            {data.items.length} item
                        </span>
                    </div>

                    {data.items.map((item, index) => {
                        const product = products.find(
                            (p) => p.id === Number(item.product_id),
                        );

                        const harga = getHargaProduk(item);
                        const subtotal = harga * Number(item.quantity || 0);

                        return (
                            <div
                                key={index}
                                className="mb-4 rounded-xl border border-slate-200 p-3 last:mb-0"
                            >
                                <div className="mb-3 flex items-center justify-between">
                                    <p className="text-sm font-semibold text-slate-700">
                                        Produk {index + 1}
                                    </p>

                                    {data.items.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => hapusProduk(index)}
                                            className="flex h-9 w-9 items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Jenis tempe *
                                    </label>

                                    
                                    <div className="relative">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setDropdownProdukAktif(
                                                    dropdownProdukAktif === index ? null : index
                                                );
                                                setPencarianProduk('');
                                            }}
                                            className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 text-left transition-colors ${
                                                dropdownProdukAktif === index
                                                    ? 'border-emerald-600 ring-2 ring-emerald-100'
                                                    : 'border-slate-300 hover:border-emerald-500'
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                                    <Package className="h-5 w-5" />
                                                </div>

                                                <div className="min-w-0">
                                                    {product ? (
                                                        <>
                                                            <p className="truncate font-semibold text-slate-900">
                                                                {product.name}
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                Produk terpilih
                                                            </p>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <p className="font-semibold text-slate-700">
                                                                Pilih produk
                                                            </p>
                                                            <p className="mt-1 text-xs text-slate-400">
                                                                Pilih jenis tempe
                                                            </p>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            <ChevronDown
                                                className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                                                    dropdownProdukAktif === index ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </button>

                                        {dropdownProdukAktif === index && (
                                            <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                                                <div className="border-b border-slate-100 p-3">
                                                    <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
                                                        <Search className="h-4 w-4 shrink-0 text-slate-400" />

                                                        <input
                                                            type="search"
                                                            autoFocus
                                                            value={pencarianProduk}
                                                            onChange={(event) =>
                                                                setPencarianProduk(event.target.value)
                                                            }
                                                            placeholder="Cari nama produk..."
                                                            className="min-h-11 w-full border-0 bg-transparent text-base outline-none focus:ring-0"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="max-h-60 overflow-y-auto p-2">
                                                    {products.filter((p) =>
                                                        p.name.toLowerCase().includes(
                                                            pencarianProduk.toLowerCase()
                                                        )
                                                    ).length > 0 ? (
                                                        products
                                                            .filter((p) =>
                                                                p.name.toLowerCase().includes(
                                                                    pencarianProduk.toLowerCase()
                                                                )
                                                            )
                                                            .map((p) => {
                                                                const terpilih =
                                                                    item.product_id === String(p.id);

                                                                return (
                                                                    <button
                                                                        key={p.id}
                                                                        type="button"
                                                                        onClick={() => pilihProduk(index, p)}
                                                                        className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                                                                            terpilih
                                                                                ? 'bg-emerald-50'
                                                                                : 'hover:bg-slate-50 active:bg-slate-100'
                                                                        }`}
                                                                    >
                                                                        <div className="flex min-w-0 items-center gap-3">
                                                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                                                                                <Package className="h-4 w-4" />
                                                                            </div>

                                                                            <span className={`truncate font-semibold ${
                                                                                terpilih
                                                                                    ? 'text-emerald-800'
                                                                                    : 'text-slate-800'
                                                                            }`}>
                                                                                {p.name}
                                                                            </span>
                                                                        </div>

                                                                        {terpilih && (
                                                                            <Check className="h-5 w-5 shrink-0 text-emerald-700" />
                                                                        )}
                                                                    </button>
                                                                );
                                                            })
                                                    ) : (
                                                        <div className="px-4 py-8 text-center">
                                                            <Package className="mx-auto h-8 w-8 text-slate-300" />
                                                            <p className="mt-2 font-medium text-slate-700">
                                                                Produk tidak ditemukan
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="border-t border-slate-100 bg-slate-50 px-4 py-2">
                                                    <p className="text-xs text-slate-500">
                                                        {products.filter((p) =>
                                                            p.name.toLowerCase().includes(
                                                                pencarianProduk.toLowerCase()
                                                            )
                                                        ).length} produk ditemukan
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>


                                    {errors[`items.${index}.product_id`] && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors[`items.${index}.product_id`]}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-3">
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Jumlah bungkus *
                                    </label>

                                    <input
                                      type="number"
                                      min="1"
                                      step="1"
                                      value={item.quantity}
                                      onChange={(event) => {
                                          const value = event.target.value;

                                          ubahItem(
                                              index,
                                              'quantity',
                                              value === '' ? '' : Number(value),
                                          );
                                      }}
                                      className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm"
                                      required
                                    />

                                    {errors[`items.${index}.quantity`] && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors[`items.${index}.quantity`]}
                                        </p>
                                    )}
                                </div>

                                <label className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 p-3">
                                    <input
                                        type="checkbox"
                                        checked={item.is_bonus}
                                        onChange={(event) =>
                                            ubahItem(
                                                index,
                                                'is_bonus',
                                                event.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 accent-emerald-700"
                                    />

                                    <span className="text-sm font-medium text-amber-900">
                                        Produk bonus
                                    </span>
                                </label>

                                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            {item.is_bonus
                                                ? 'Harga bonus'
                                                : 'Harga per bungkus'}
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {formatRupiah(harga)}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs text-slate-500">
                                            Subtotal
                                        </p>

                                        <p className="mt-1 font-bold text-emerald-700">
                                            {formatRupiah(subtotal)}
                                        </p>
                                    </div>
                                </div>

                                {product && (
                                    <p className="mt-2 text-xs text-slate-400">
                                        {item.is_bonus
                                            ? 'Item bonus tidak dihitung ke total pembayaran.'
                                            : 'Harga mengikuti pengaturan harga pelanggan.'}
                                    </p>
                                )}
                            </div>
                        );
                    })}

                    <button
                        type="button"
                        onClick={tambahProduk}
                        className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-600 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Produk
                    </button>

                    {errors.items && (
                        <p className="mt-2 text-sm text-red-600">
                            {errors.items}
                        </p>
                    )}
                </section>

                {/* Catatan */}
                <section className="rounded-2xl border border-slate-200 bg-white p-4">
                    <h2 className="mb-3 font-bold text-slate-900">
                        Catatan Pesanan
                    </h2>

                    <textarea
                        value={data.notes}
                        onChange={(event) =>
                            setData('notes', event.target.value)
                        }
                        rows={3}
                        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm"
                        placeholder="Catatan tambahan (opsional)"
                    />
                </section>

                {/* Ringkasan total */}
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-center gap-2 text-emerald-800">
                        <Package className="h-5 w-5" />
                        <p className="font-semibold">Ringkasan Pesanan</p>
                    </div>

                    <div className="mt-3 flex justify-between text-sm text-emerald-900">
                        <span>Total bungkus</span>
                        <span className="font-semibold">
                            {totalBungkus} bungkus
                        </span>
                    </div>

                    <div className="mt-3 flex justify-between border-t border-emerald-200 pt-3">
                        <span className="font-semibold text-emerald-900">
                            Total pembayaran
                        </span>

                        <span className="text-xl font-bold text-emerald-800">
                            {formatRupiah(totalPesanan)}
                        </span>
                    </div>
                </section>

                <button
                    type="submit"
                    disabled={processing || customers.length === 0 || products.length === 0}
                    className="flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {processing ? 'Menyimpan...' : 'Simpan Pesanan'}
                </button>
            </form>
        </AppLayout>
    );
}
