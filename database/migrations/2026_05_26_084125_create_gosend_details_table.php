<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('gosend_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->onDelete('cascade');
            $table->string('recipient_name');
            $table->string('recipient_phone');
            $table->string('package_type'); // Paket, Dokumen, Makanan, dll
            $table->string('package_weight'); // kg
            $table->timestamps();
        });
    }

    public function down() { Schema::dropIfExists('gosend_details'); }
};