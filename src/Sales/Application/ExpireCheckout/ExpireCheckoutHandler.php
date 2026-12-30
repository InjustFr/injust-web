<?php

declare(strict_types=1);

namespace App\Sales\Application\ExpireCheckout;

use App\Sales\Domain\Exception\OrderNotFound;
use App\Sales\Domain\OrderRepository;
use App\Shared\Application\Atomic;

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
