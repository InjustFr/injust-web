<?php

declare(strict_types=1);

namespace App\Sales\Application\ConfirmPayment;

use App\Beats\Application\SellBeat\SellBeat;
use App\Beats\Application\SellBeat\SellBeatHandler;
use App\Sales\Application\InvoiceIssuer;
use App\Sales\Application\InvoiceView;
use App\Sales\Application\OrderView;
use App\Sales\Application\PaymentGateway;
use App\Sales\Application\SalesMails;
use App\Sales\Domain\Exception\OrderNotFound;
use App\Sales\Domain\InvoiceRepository;
use App\Sales\Domain\Order;
use App\Sales\Domain\OrderRepository;
use App\Shared\Application\Atomic;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Exception\NotFound;
use Psr\Clock\ClockInterface;
use Symfony\Component\Uid\Ulid;

final readonly class ConfirmPaymentHandler
{
    public function __construct(
        private OrderRepository $orders,
        private InvoiceRepository $invoices,
        private InvoiceIssuer $issuer,
        private PaymentGateway $gateway,
        private SalesMails $mails,
        private ClockInterface $clock,
        private Atomic $atomic,
        private Transaction $transaction,
        private SellBeatHandler $sellBeat,
    ) {
    }

    public function __invoke(ConfirmPayment $command): void
    {
        $this->atomic->atomically(fn () => $this->record($command->sessionId));
        if ($this->atomic->atomically(fn (): bool => $this->confirm($command->sessionId))) {
            $this->atomic->atomically(fn () => $this->noticeConflict($command->sessionId));
        }
    }

    private function record(string $sessionId): void
    {
        $order = $this->lock($sessionId);
        if ($order->pay($this->gateway->paymentDetails($sessionId))) {
            $now = $this->clock->now();
            $this->issuer->issue($order, $now);
            $this->sellBeat($order, $now);
        }
    }

    private function sellBeat(Order $order, \DateTimeImmutable $now): void
    {
        $beat = $order->licence()?->beat;
        if (null !== $beat && ($this->sellBeat)(new SellBeat(Ulid::fromString($beat->beatId), $beat->exclusive, $order->paidAt() ?? $now))) {
            $order->flagExclusiveConflict($now);
        }
    }

    private function confirm(string $sessionId): bool
    {
        $order = $this->lock($sessionId);
        if ($order->needsConfirmation()) {
            $invoice = $this->invoices->forOrder($order->id()) ?? throw new NotFound('invoice', $order->id()->toBase32());
            $this->mails->confirmation(OrderView::of($order), InvoiceView::of($invoice));
            $order->confirmationSent($this->clock->now());
            $this->transaction->commit();
        }

        return $order->needsConflictNotice();
    }

    private function noticeConflict(string $sessionId): void
    {
        $order = $this->lock($sessionId);
        if ($order->needsConflictNotice()) {
            $this->mails->exclusiveConflict(OrderView::of($order));
            $order->conflictNoticeSent($this->clock->now());
            $this->transaction->commit();
        }
    }

    private function lock(string $sessionId): Order
    {
        return $this->orders->lockBySession($sessionId) ?? throw new OrderNotFound('session', $sessionId);
    }
}
