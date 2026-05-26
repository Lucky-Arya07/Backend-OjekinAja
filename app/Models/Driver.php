<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable; // Tetap gunakan ini jika driver bisa login auth
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Driver extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    // Menentukan nama tabel secara eksplisit agar Laravel tidak mencari tabel 'drivers_table'
    protected $table = 'drivers';

    // Isian khusus untuk data Mitra Driver
    protected $fillable = [
        'driver_nama',
        'email',
        'phone_number',
        'password',
        'saldo',
        'is_online',
        'tipe_kendaraan',
        'nomor_plat',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'is_online' => 'boolean',
        'password' => 'hashed',
    ];
}