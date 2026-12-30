<?php

declare(strict_types=1);

namespace App\Sales\Application\ExpireCheckout;

final readonly class ExpireCheckout
{
    public function __construct(public string $sessionId)
    {
    }
}
