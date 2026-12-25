<?php

declare(strict_types=1);

namespace App\Application\Sales\ExpireCheckout;

use App\Application\Atomic;
use App\Domain\Sales\Exception\OrderNotFound;
use App\Domain\Sales\OrderRepository;

final readonly class ExpireCheckoutHandler
{
    public function __construct(
        private OrderRepository $orders,
        private Atomic $atomic,
    ) {
    }

    public function __invoke(ExpireCheckout $command): void
    {
        $this->atomic->atomically(function () use ($command): void {
            ($this->orders->lockBySession($command->sessionId) ?? throw new OrderNotFound('session', $command->sessionId))->expire();
        });
    }
}
