<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $hariIni = Carbon::today();
        $besok = $hariIni->copy()->addDay();
        $lusa = $hariIni->copy()->addDays(2);

        // Ringkasan jumlah pesanan yang belum diserahkan.
        $pesananBelumDiserahkan = Order::query()
            ->where('status', 'dibuat')
            ->count();

        // Subquery total nilai item pesanan, tanpa bonus.
        $totalPesanan = DB::table('order_items')
            ->select('order_id')
            ->selectRaw('SUM(quantity * unit_price) as total_amount')
            ->where('is_bonus', false)
            ->groupBy('order_id');

        // Subquery pembayaran yang dialokasikan secara aktif
        // dari pembayaran yang belum dibatalkan.
        $totalPembayaranPesanan = DB::table('payment_allocations as pa')
            ->join('payments as p', 'p.id', '=', 'pa.payment_id')
            ->select('pa.order_id')
            ->selectRaw('SUM(pa.amount) as paid_amount')
            ->where('pa.status', 'active')
            ->whereNull('p.voided_at')
            ->whereNotNull('pa.order_id')
            ->groupBy('pa.order_id');

        // Piutang dari pesanan yang sudah diserahkan.
        $piutangPesanan = DB::table('orders as o')
            ->leftJoinSub($totalPesanan, 'totals', function ($join) {
                $join->on('totals.order_id', '=', 'o.id');
            })
            ->leftJoinSub($totalPembayaranPesanan, 'payments', function ($join) {
                $join->on('payments.order_id', '=', 'o.id');
            })
            ->where('o.status', 'diserahkan')
            ->selectRaw('SUM(GREATEST(COALESCE(totals.total_amount, 0) - COALESCE(payments.paid_amount, 0), 0)) as remaining')
            ->value('remaining') ?? 0;

        // Piutang dari saldo awal pelanggan.
        // Piutang dari saldo awal pelanggan.
        $pembayaranSaldoAwal = DB::table('payment_allocations as pa')
            ->join('payments as p', 'p.id', '=', 'pa.payment_id')
            ->select('pa.opening_balance_id')
            ->selectRaw('SUM(pa.amount) as paid_amount')
            ->where('pa.status', 'active')
            ->whereNull('p.voided_at')
            ->whereNotNull('pa.opening_balance_id')
            ->groupBy('pa.opening_balance_id');

        $piutangSaldoAwal = DB::table('opening_balances as ob')
            ->leftJoinSub($pembayaranSaldoAwal, 'payments', function ($join) {
                $join->on('payments.opening_balance_id', '=', 'ob.id');
            })
            ->selectRaw('SUM(GREATEST(ob.amount - COALESCE(payments.paid_amount, 0), 0)) as remaining')
            ->value('remaining') ?? 0;


        $totalPiutang = (float) $piutangPesanan + (float) $piutangSaldoAwal;

        // Pesanan lama yang belum diserahkan.
        $pesananTerlambat = Order::query()
            ->with('customer:id,name')
            ->where('status', 'dibuat')
            ->whereDate('delivery_date', '<', $hariIni)
            ->orderBy('delivery_date')
            ->get([
                'id',
                'order_number',
                'customer_id',
                'delivery_date',
                'delivery_method',
                'status',
            ]);

        // Ambil jadwal pesanan hari ini, besok, dan lusa.
        $ambilJadwal = function (Carbon $tanggal) {
            return Order::query()
                ->with('customer:id,name')
                ->with([
                    'orderItems' => function ($query) {
                        $query->with('product:id,name')
                            ->where('is_bonus', false);
                    },
                ])
                ->withSum([
                    'orderItems as total_amount' => function ($query) {
                        $query->where('is_bonus', false);
                    },
                ], DB::raw('quantity * unit_price'))
                ->whereDate('delivery_date', $tanggal)
                ->whereIn('status', ['dibuat', 'diserahkan'])
                ->orderBy('id')
                ->get([
                    'id',
                    'order_number',
                    'customer_id',
                    'delivery_date',
                    'delivery_method',
                    'status',
                ]);
        };

        return Inertia::render('Dashboard', [
            'ringkasan' => [
                'pesanan_belum_diserahkan' => $pesananBelumDiserahkan,
                'total_piutang' => $totalPiutang,
            ],
            'pesananTerlambat' => $pesananTerlambat,
            'jadwal' => [
                'hari_ini' => $ambilJadwal($hariIni),
                'besok' => $ambilJadwal($besok),
                'lusa' => $ambilJadwal($lusa),
            ],
            'tanggal' => [
                'hari_ini' => $hariIni->toDateString(),
                'besok' => $besok->toDateString(),
                'lusa' => $lusa->toDateString(),
            ],
        ]);
    }
}
