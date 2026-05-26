<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderStatusEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $statusData;

    public function __construct($statusData)
    {
        $this->statusData = $statusData;
    }

    public function broadcastOn()
    {
        // Menembak ke channel user agar user tahu status ordernya diperbarui
        return new Channel('order-status.' . $this->statusData['order_id']);
    }

    public function broadcastAs()
    {
        return 'StatusBerubahEvent';
    }
}