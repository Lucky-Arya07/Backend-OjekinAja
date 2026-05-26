<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_id')->unique(); // Menyimpan string GOCAR-XXXXX, GORIDE-XXXXX, GOSEND-XXXXX
            
            // Relasi Foreign Key ke tabel users dan drivers
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('driver_id')->nullable()->constrained('drivers')->onDelete('set null');
            
            // Detail Perjalanan
            $table->enum('layanan', ['GOCAR', 'GORIDE', 'GOSEND']);
            $table->text('titik_jemput');
            $table->text('titik_antar');
            $table->integer('tarif');
            
            // Status Alur Kerja
            $table->enum('status_pembayaran', ['PENDING', 'SETTLEMENT', 'EXPIRED', 'FAILED'])->default('PENDING');
            $table->enum('status_orderan', ['MENCARI_DRIVER', 'TERIMA', 'TOLAK', 'SELESAI'])->default('MENCARI_DRIVER');
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};