<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderMasukEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $order;

    public function __construct($order)
    {
        // Menyimpan data detail order
        $this->order = $order;
    }

    public function broadcastOn()
    {
        // Menembak ke channel spesifik driver yang terpilih terdekat
        return new Channel('driver-order.' . $this->order['driver_id']);
    }

    public function broadcastAs()
    {
        return 'OrderMasukEvent';
    }
}