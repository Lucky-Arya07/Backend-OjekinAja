<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\DriverLocation; 
use App\Models\Order; // 🌟 Pastikan Model Order sudah dibuat/diimport
use App\Models\GosendDetail; // 🌟 Pastikan Model GosendDetail sudah dibuat/diimport
use App\Events\OrderMasukEvent;
use App\Events\OrderStatusEvent;
use Illuminate\Support\Facades\DB;

// 🌟 IMPORT SDK MIDTRANS
use Midtrans\Snap;
use Midtrans\Config;

class OrderController extends Controller
{
    public function __construct()
    {
        // Inisialisasi Kredensial Midtrans secara terpusat
        Config::$serverKey = env('MIDTRANS_SERVER_KEY');
        Config::$isProduction = env('MIDTRANS_IS_PRODUCTION', false);
        Config::$isSanitized = true;
        Config::$is3ds = true;

        // 🌟 SOLUSI TOTAL ERROR 10023 UNTUK LARAGON & PHP 8+:
        stream_context_set_default([
            'ssl' => [
                'verify_peer' => false,
                'verify_peer_name' => false,
            ],
        ]);
    }

    /**
     * 👥 LANGKAH 1: User klik pesan (GoRide/GoCar/GoSend) -> Simpan DB & Ambil Token Midtrans
     */
    public function createOrder(Request $request)
    {
        // Validasi dasar untuk semua jenis layanan
        $rules = [
            'user_id' => 'required',
            'layanan' => 'required|in:goride,gocar,gosend', // GoRide / GoCar / GoSend
            'titik_jemput' => 'required',
            'titik_antar' => 'required',
            'tarif' => 'required|numeric',
        ];

        // 🌟 VALIDASI TAMBAHAN JIKA LAYANANNYA GOSEND
        if ($request->layanan === 'gosend') {
            $rules['recipient_name'] = 'required|string';
            $rules['recipient_phone'] = 'required|string';
            $rules['package_type'] = 'required|string';
            $rules['package_weight'] = 'required';
        }

        $request->validate($rules);

        // Buat ID transaksi unik untuk nota tagihan Midtrans & Database
        $prefix = strtoupper($request->layanan);
        $orderIdUnik = $prefix . '-' . strtoupper(uniqid()) . '-' . time();

        DB::beginTransaction();
        try {
            // 1. Simpan data transaksi utama ke tabel 'orders'
            $order = Order::create([
                'user_id' => $request->user_id,
                'order_id' => $orderIdUnik,
                'service_type' => $request->layanan,
                'pickup_address' => $request->titik_jemput,
                'destination_address' => $request->titik_antar,
                'price' => $request->tarif,
                'status' => 'pending',
            ]);

            // 2. Jika layanan berupa GoSend, simpan informasi paket ke 'gosend_details'
            if ($request->layanan === 'gosend') {
                GosendDetail::create([
                    'order_id' => $order->id,
                    'recipient_name' => $request->recipient_name,
                    'recipient_phone' => $request->recipient_phone,
                    'package_type' => $request->package_type,
                    'package_weight' => $request->package_weight,
                ]);
            }

            // 3. Susun parameter item sesuai dengan jenis layanan
            $itemName = 'Biaya Perjalanan ' . ucfirst($request->layanan);
            if ($request->layanan === 'gosend') {
                $itemName = 'Layanan GoSend: ' . $request->package_type;
            }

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
                        'id' => 'LAYANAN-' . strtoupper($request->layanan),
                        'price' => (int) $request->tarif,
                        'quantity' => 1,
                        'name' => $itemName
                    ]
                ]
            ];

            // 4. Ambil snap token pembayaran dari Midtrans
            $snapToken = Snap::getSnapToken($params);
            
            // 5. Update token ke dalam database order
            $order->update(['snap_token' => $snapToken]);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Pesanan berhasil dibuat & token pembayaran siap digunakan.',
                'snap_token' => $snapToken,
                'order_id' => $orderIdUnik,
                'detail_order' => $order->load('gosendDetail') // Kembalikan relasi jika ada
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal memproses pesanan: ' . $e->getMessage()
            ], 500); 
        }
    }

    /**
     * 🎯 LANGKAH 2: Pemicu Radar Driver setelah Midtrans Mendeteksi Pembayaran Lunas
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
            // Update status pesanan di database menjadi failed karena kehabisan armada
            Order::where('order_id', $request->order_id)->update(['status' => 'failed']);

            return response()->json([
                'status' => 'failed',
                'message' => 'Pembayaran lunas! Namun semua driver di sekitar Anda sedang sibuk. Dana akan dikembalikan.'
            ], 404);
        }

        // Update status order di DB menjadi memproses pencarian driver
        Order::where('order_id', $request->order_id)->update(['status' => 'pending']);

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

        // Jika GoSend, ikut sertakan informasi paket ke radar driver agar driver tahu apa yang dibawa
        $orderInfo = Order::where('order_id', $request->order_id)->with('gosendDetail')->first();
        if ($orderInfo && $orderInfo->gosendDetail) {
            $dataOrder['gosend_detail'] = $orderInfo->gosendDetail;
        }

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
            // Update status driver jadi sibuk & update order di database menjadi success
            DriverLocation::where('user_id', $request->driver_id)->update(['is_busy' => true]);
            Order::where('order_id', $request->order_id)->update(['status' => 'success']);
        } else {
            // Jika ditolak, status order bisa dikembalikan atau dialihkan ke driver lain nantinya
            Order::where('order_id', $request->order_id)->update(['status' => 'failed']);
        }

        // 🚀 TEMBAK BALIK KABAR KE USER VIA PUSHER SECARA REALTIME!
        broadcast(new OrderStatusEvent($statusResponse))->toOthers();

        return response()->json([
            'status' => 'success',
            'message' => 'Respon order berhasil disiarkan ke pelanggan.'
        ], 200);
    }

    /**
     * 📜 FITUR TAMBAHAN: Mengambil Riwayat Transaksi per User (GoRide, GoCar, GoSend)
     */
    public function getHistory($userId)
    {
        $history = Order::with('gosendDetail')
                        ->where('user_id', $userId)
                        ->orderBy('created_at', 'desc')
                        ->get();

        return response()->json([
            'status' => 'success',
            'data' => $history
        ], 200);
    }
}