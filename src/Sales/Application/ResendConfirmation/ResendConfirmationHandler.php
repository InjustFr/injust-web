<?php

declare(strict_types=1);

namespace App\Sales\Application\ResendConfirmation;

use App\Sales\Application\InvoiceView;
use App\Sales\Application\OrderView;
use App\Sales\Application\SalesMails;
use App\Sales\Domain\Exception\OrderNotPaid;
use App\Sales\Domain\InvoiceRepository;
use App\Sales\Domain\OrderRepository;
use App\Sales\Domain\OrderStatus;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Exception\NotFound;
use Psr\Clock\ClockInterface;

final readonly class ResendConfirmationHandler
{
    public function __construct(
        private OrderRepository $orders,
        private InvoiceRepository $invoices,
        private SalesMails $mails,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(ResendConfirmation $command): void
    {
        $order = $this->orders->get($command->orderId);
        if (OrderStatus::Paid !== $order->status()) {
            throw new OrderNotPaid($order->reference());
        }
        $invoice = $this->invoices->forOrder($order->id()) ?? throw new NotFound('invoice', $order->id()->toBase32());
        $this->mails->confirmation(OrderView::of($order), InvoiceView::of($invoice));
        $order->confirmationSent($this->clock->now());
        $this->transaction->commit();
    }
}
