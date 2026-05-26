<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('drivers', function (Blueprint $table) {
            $table->id(); // Ini akan menjadi driverId (Contoh: ID 2 di frontend kamu)
            $table->string('driver_nama');
            $table->string('email')->unique();
            $table->string('phone_number')->nullable();
            $table->string('password');
            $table->decimal('saldo', 12, 2)->default(150000.00); // Sinkron dengan inisialisasi saldo di Ionic
            $table->boolean('is_online')->default(false); // Melacak status tombol ON/OFF Driver
            $table->string('tipe_kendaraan')->nullable(); // GOCAR, GORIDE, atau GOSEND
            $table->string('nomor_plat')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('drivers');
    }
};