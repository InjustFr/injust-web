<?php

declare(strict_types=1);

namespace App\Sales\Application\ResendWithdrawalAcknowledgement;

use App\Sales\Application\OrderView;
use App\Sales\Application\SalesMails;
use App\Sales\Application\WithdrawalRequestView;
use App\Sales\Domain\OrderRepository;
use App\Sales\Domain\WithdrawalRequestRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Exception\NotFound;
use Psr\Clock\ClockInterface;

final readonly class ResendWithdrawalAcknowledgementHandler
{
    public function __construct(
        private OrderRepository $orders,
        private WithdrawalRequestRepository $withdrawals,
        private SalesMails $mails,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(ResendWithdrawalAcknowledgement $command): void
    {
        $order = $this->orders->get($command->orderId);
        $request = $this->withdrawals->forOrder($order->id()) ?? throw new NotFound('withdrawal', $order->id()->toBase32());
        $this->mails->withdrawalAcknowledgement(OrderView::of($order, $request), WithdrawalRequestView::of($request));
        $request->acknowledged($this->clock->now());
        $this->transaction->commit();
    }
}
