<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GosendDetail extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id', 'recipient_name', 'recipient_phone', 'package_type', 'package_weight'
    ];
}