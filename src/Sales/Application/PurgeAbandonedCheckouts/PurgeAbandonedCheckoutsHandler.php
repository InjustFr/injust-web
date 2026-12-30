<?php

declare(strict_types=1);

namespace App\Sales\Application\PurgeAbandonedCheckouts;

use App\Sales\Domain\Order;
use App\Sales\Domain\OrderRepository;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class PurgeAbandonedCheckoutsHandler
{
    public function __construct(
        private OrderRepository $orders,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(PurgeAbandonedCheckouts $command): void
    {
        $this->orders->removeExpiredBefore($this->clock->now()->modify(Order::ABANDONED_RETENTION));
        $this->transaction->commit();
    }
}
