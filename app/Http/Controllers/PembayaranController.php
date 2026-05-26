<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Midtrans\Snap;
use Midtrans\Config;

class PembayaranController extends Controller
{
    public function buatTransaksi(Request $request)
    {
        // Setup konfigurasi dari .env yang sudah kita isi keys-nya kemarin
        Config::$serverKey = env('MIDTRANS_SERVER_KEY');
        Config::$isProduction = env('MIDTRANS_IS_PRODUCTION', false);
        Config::$isSanitized = true;
        Config::$is3ds = true;

        $params = [
            'transaction_details' => [
                'order_id' => 'OJEK-' . uniqid(),
                'gross_amount' => (int) $request->total_harga, // Menerima tarif dari Ionic
            ],
            'customer_details' => [
                'first_name' => $request->nama_user ?? 'Pelanggan',
            ],
        ];

        try {
            $snapToken = Snap::getSnapToken($params);
            
            return response()->json([
                'status' => 'success',
                'snap_token' => $snapToken
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage()
            ], 500);
        }
    }
}