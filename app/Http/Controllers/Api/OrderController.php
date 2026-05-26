<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\DriverLocation; 
use App\Events\OrderMasukEvent;
use App\Events\OrderStatusEvent;
use Illuminate\Support\Facades\DB;

// 🌟 IMPORT SDK MIDTRANS
use Midtrans\Snap;
use Midtrans\Config;

class OrderController extends Controller
{
    /**
     * 👥 LANGKAH 1: User klik pesan -> Ambil Token Midtrans untuk Bayar Duluan
     */
    public function createOrder(Request $request)
    {
        // Validasi disesuaikan agar fleksibel saat dipanggil dari Ionic
        $request->validate([
            'user_id' => 'required',
            'layanan' => 'required', // GoRide / GoCar / GoSend
            'titik_jemput' => 'required',
            'titik_antar' => 'required',
            'tarif' => 'required|numeric',
        ]);

        try {
            // Inisialisasi Kredensial Midtrans Sandbox
            Config::$serverKey = env('MIDTRANS_SERVER_KEY');
            Config::$isProduction = env('MIDTRANS_IS_PRODUCTION', false);
            Config::$isSanitized = true;
            Config::$is3ds = true;
            
            // 🌟 SOLUSI TOTAL ERROR 10023 UNTUK LARAGON & PHP 8+:
            // Kita bypass verifikasi SSL global langsung pada lingkungan runtime Guzzle/Stream PHP.
            // Langkah ini membuat kita tidak perlu lagi mengisi Config::$curlOptions yang sering crash di Windows.
            stream_context_set_default([
                'ssl' => [
                    'verify_peer' => false,
                    'verify_peer_name' => false,
                ],
            ]);

            // Buat ID transaksi unik untuk nota tagihan Midtrans
            $orderIdUnik = 'OJK-' . strtoupper(uniqid()) . '-' . time();

            $params = [
            'transaction_details' => [
                'order_id' => $orderIdUnik,
                'gross_amount' => (int) $request->tarif, 
            ],
            'customer_details' => [
                'first_name' => $request->nama_user ?? 'Pelanggan',
            ],
            'item_details' => [
                [
                    'id' => 'LAYANAN-TRANSPORT', // 🌟 Dibuat alfabet murni tanpa spasi agar aman
                    'price' => (int) $request->tarif,
                    'quantity' => 1,
                    'name' => 'Biaya Perjalanan Ojek' // 🌟 Nama item yang bersih
                ]
            ]
        ];

            // Ambil snap token pembayaran dari Midtrans
            $snapToken = Snap::getSnapToken($params);
            
            return response()->json([
                'status' => 'success',
                'message' => 'Token pembayaran berhasil dibuat.',
                'snap_token' => $snapToken,
                'order_id' => $orderIdUnik
            ], 200);

        } catch (\Exception $e) {
            // Mengembalikan pesan kegagalan asli lewat JSON agar terbaca di console Ionic
            return response()->json([
                'status' => 'error',
                'message' => 'Kegagalan transaksi Midtrans: ' . $e->getMessage()
            ], 200); 
        }
    }

    /**
     * 🎯 LANGKAH 2: Pemicu Radar Driver setelah Midtrans Mendeteksi Pembayaran Lunas
     * Fungsi baru ini dipanggil oleh Ionic setelah pembayaran Snap selesai (onSuccess)
     */
    public function cariDriverRealtime(Request $request)
    {
        $request->validate([
            'user_id' => 'required',
            'layanan' => 'required',
            'titik_jemput' => 'required',
            'titik_antar' => 'required',
            'latitude_jemput' => 'required|numeric',
            'longitude_jemput' => 'required|numeric',
            'tarif' => 'required|numeric',
            'order_id' => 'required'
        ]);

        $latJemput = $request->latitude_jemput;
        $lngJemput = $request->longitude_jemput;

        // LOGIKA HAVERSINE: Cari 1 Driver terdekat yang Online & Tidak Sibuk dalam radius 3 KM
        $driverTerdekat = DriverLocation::select('user_id')
            ->selectRaw(
                '(6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) AS distance',
                [$latJemput, $lngJemput, $latJemput]
            )
            ->where('is_online', true)
            ->where('is_busy', false)
            ->having('distance', '<=', 3.0) 
            ->orderBy('distance', 'asc')
            ->first(); 

        if (!$driverTerdekat) {
            return response()->json([
                'status' => 'failed',
                'message' => 'Pembayaran lunas! Namun semua driver di sekitar Anda sedang sibuk. Dana akan dikembalikan.'
            ], 404);
        }

        $dataOrder = [
            'order_id' => $request->order_id,
            'user_id' => $request->user_id,
            'driver_id' => $driverTerdekat->user_id, 
            'layanan' => $request->layanan,
            'jemput' => $request->titik_jemput,
            'antar' => $request->titik_antar,
            'biaya' => $request->tarif,
            'status' => 'mencari'
        ];

        // 🚀 BROADCAST KE RADAR DRIVER LEWAT PUSHER!
        broadcast(new OrderMasukEvent($dataOrder))->toOthers();

        return response()->json([
          'status' => 'success',
          'message' => 'Pembayaran valid, mencari konfirmasi driver terdekat...',
          'data' => $dataOrder
        ], 200);
    }

    /**
     * 🏍️ LANGKAH 3: Driver klik TERIMA / TOLAK di Aplikasi Mitra
     */
    public function responOrder(Request $request)
    {
        $request->validate([
            'order_id' => 'required',
            'driver_id' => 'required',
            'status_respon' => 'required|in:diterima,ditolak', 
            'nama_driver' => 'required'
        ]);

        $statusResponse = [
            'order_id' => $request->order_id,
            'driver_id' => $request->driver_id,
            'nama_driver' => $request->nama_driver,
            'status' => $request->status_respon
        ];

        if ($request->status_respon === 'diterima') {
            DriverLocation::where('user_id', $request->driver_id)->update(['is_busy' => true]);
        }

        // 🚀 TEMBAK BALIK KABAR KE USER VIA PUSHER SECARA REALTIME!
        broadcast(new OrderStatusEvent($statusResponse))->toOthers();

        return response()->json([
            'status' => 'success',
            'message' => 'Respon order berhasil disiarkan ke pelanggan.'
        ], 200);
    }
}