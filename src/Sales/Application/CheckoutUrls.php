<?php

declare(strict_types=1);

namespace App\Sales\Application;

interface CheckoutUrls
{
    public function success(string $orderId, string $locale): string;

    public function cancel(string $orderId, string $locale): string;
}
