<?php

use Illuminate\Http\Request;
use App\Models\Driver;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

// ==========================================
// JALUR ROUTE ORDERS BAWAAN
// ==========================================
Route::post('/orders/create', [OrderController::class, 'createOrder']);
Route::post('/orders/respond', [OrderController::class, 'responOrder']);

// ==========================================
// JALUR ROUTE AUTHENTICATION
// ==========================================
Route::post('/register/user', [AuthController::class, 'registerUser']);
Route::post('/register/driver', [AuthController::class, 'registerDriver']);
Route::post('/login/user', [AuthController::class, 'loginUser']);
Route::post('/login/driver', [AuthController::class, 'loginDriver']);

// ==========================================
// JALUR ROUTE UTILITY USER
// ==========================================
Route::get('/user/{id}', function($id) {
    $user = \App\Models\User::find($id);
    if(!$user) return response()->json(['message' => 'User tidak ditemukan'], 404);
    return response()->json(['data' => $user], 200);
});

Route::put('/user/update', function(Illuminate\Http\Request $request) {
    $user = \App\Models\User::find($request->user_id);
    if(!$user) return response()->json(['message' => 'User gagal diidentifikasi'], 404);
    
    $user->update([
        'name' => $request->name,
        'phone_number' => $request->phone_number
    ]);
    return response()->json(['message' => 'Database Berhasil Diperbarui'], 200);
});

// ==========================================
// JALUR ROUTE UTILITY MITRA DRIVER
// ==========================================
Route::get('/driver/{id}', function($id) {
    $driver = Driver::find($id);
    if (!$driver) {
        return response()->json([
            'status'  => 'error',
            'message' => 'Mitra Driver tidak ditemukan di database!'
        ], 404);
    }
    return response()->json([
        'status' => 'success',
        'data'   => $driver
    ], 200);
});

Route::put('/driver/update', function(Request $request) {
    $request->validate([
        'driver_id'    => 'required',
        'driver_nama'  => 'required|string|max:255',
        'phone_number' => 'required|string|max:15',
        'nomor_plat'   => 'required|string|max:12'
    ]);

    $driver = Driver::find($request->driver_id);
    if (!$driver) {
        return response()->json([
            'status'  => 'error',
            'message' => 'Gagal mengidentifikasi akun Driver untuk pembaruan!'
        ], 404);
    }
    
    $driver->update([
        'driver_nama'  => $request->driver_nama,
        'phone_number' => $request->phone_number,
        'nomor_plat'   => strtoupper($request->nomor_plat)
    ]);
    
    return response()->json([
        'status'  => 'success',
        'message' => 'Data profil dan kendaraan Driver berhasil diperbarui!'
    ], 200);
}); // 🌟 Pembatas kurung fungsi update driver dikunci dengan aman di sini

// ====================================================================
// 🌟 INTEGRASI INTEGRAL MIDTRANS & REALTIME RADAR (PILIHAN TERBAIK)
// ====================================================================

// Jalur 1: Untuk mengambil Snap Token Midtrans (Dipanggil pertama kali saat klik tombol bayar)
Route::post('/pembayaran', [OrderController::class, 'createOrder']);

// Jalur 2: Untuk menyalakan radar Pusher mencari driver setelah pembayaran dikonfirmasi sukses
Route::post('/order/request', [OrderController::class, 'cariDriverRealtime']);

// Endpoint untuk membuat order GoSend baru
Route::post('/gosend/order', [OrderController::class, 'createGoSend']);

// Endpoint untuk menampilkan riwayat belanja berdasarkan ID User
Route::get('/user/{userId}/history', [OrderController::class, 'getHistory']);