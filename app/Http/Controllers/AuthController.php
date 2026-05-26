<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Driver;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    // 📱 1. PENDAFTARAN AKUN USER (KONSUMEN)
    // Diakses via POST: http://localhost:8000/api/register/user
    public function registerUser(Request $request)
    {
        // Validasi input data dari frontend Angular
        $validator = Validator::make($request->all(), [
            'name'         => 'required|string|max:255',
            'email'        => 'required|string|email|max:255|unique:users',
            'phone_number' => 'required|string|max:15',
            'password'     => 'required|string|min:6'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => 'error',
                'message' => $validator->errors()->first()
            ], 400);
        }

        // Simpan data user baru ke database
        $user = User::create([
            'name'         => $request->name,
            'email'        => $request->email,
            'phone_number' => $request->phone_number,
            'password'     => Hash::make($request->password) // Enkripsi password demi keamanan
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Pendaftaran akun User berhasil!',
            'data'    => [
                'user_id' => $user->id,
                'name'    => $user->name,
                'email'   => $user->email
            ]
        ], 201);
    }

    // 🚗 2. PENDAFTARAN AKUN MITRA DRIVER
    // Diakses via POST: http://localhost:8000/api/register/driver
    public function registerDriver(Request $request)
    {
        // Validasi input khusus data driver
        $validator = Validator::make($request->all(), [
            'driver_nama'     => 'required|string|max:255',
            'email'           => 'required|string|email|max:255|unique:drivers',
            'phone_number'    => 'required|string|max:15',
            'password'        => 'required|string|min:6',
            'tipe_kendaraan'  => 'required|in:GOCAR,GORIDE,GOSEND', // Harus pilih salah satu
            'nomor_plat'      => 'required|string|max:12'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => 'error',
                'message' => $validator->errors()->first()
            ], 400);
        }

        // Simpan data driver baru ke database (Saldo otomatis 150000 dari migration)
        $driver = Driver::create([
            'driver_nama'    => $request->driver_nama,
            'email'           => $request->email,
            'phone_number'    => $request->phone_number,
            'password'        => Hash::make($request->password),
            'tipe_kendaraan'  => $request->tipe_kendaraan,
            'nomor_plat'      => $request->nomor_plat,
            'is_online'       => false // Set awal offline saat mendaftar
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Pendaftaran akun Driver berhasil!',
            'data'    => [
                'driver_id'   => $driver->id,
                'driver_nama' => $driver->driver_nama,
                'email'       => $driver->email,
                'saldo'       => $driver->saldo
            ]
        ], 201);
    }

    // 📱 3. PROSES LOGIN USER (KONSUMEN)
    // Diakses via POST: http://localhost:8000/api/login/user
    public function loginUser(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string'
        ]);

        // Cari user berdasarkan email
        $user = User::where('email', $request->email)->first();

        // Verifikasi user dan kecocokan password bcrypt
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Email atau password salah!'
            ], 401);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Login User Berhasil!',
            'data'    => [
                'user_id' => $user->id,
                'name'    => $user->name,
                'email'   => $user->email
            ]
        ], 200);
    }

    // 🚗 4. PROSES LOGIN MITRA DRIVER
    // Diakses via POST: http://localhost:8000/api/login/driver
    public function loginDriver(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string'
        ]);

        // Cari driver berdasarkan email
        $driver = Driver::where('email', $request->email)->first();

        // Verifikasi driver dan kecocokan password bcrypt
        if (!$driver || !Hash::check($request->password, $driver->password)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Email atau password driver salah!'
            ], 401);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Login Driver Berhasil!',
            'data'    => [
                'driver_id'   => $driver->id,
                'driver_nama' => $driver->driver_nama,
                'email'       => $driver->email
            ]
        ], 200);
    }
}