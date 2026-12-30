<?php

declare(strict_types=1);

namespace App\Sales\Application\RecordRefund;

use App\Sales\Application\CreditNoteView;
use App\Sales\Application\OrderView;
use App\Sales\Application\PaymentGateway;
use App\Sales\Application\SalesMails;
use App\Sales\Application\StripeRefund;
use App\Sales\Domain\CreditNote;
use App\Sales\Domain\CreditNoteRepository;
use App\Sales\Domain\Exception\OrderNotFound;
use App\Sales\Domain\FiscalYear;
use App\Sales\Domain\InvoiceRepository;
use App\Sales\Domain\InvoiceSequenceRepository;
use App\Sales\Domain\Order;
use App\Sales\Domain\OrderRepository;
use App\Shared\Application\Atomic;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Exception\NotFound;
use Psr\Clock\ClockInterface;

final readonly class RecordRefundHandler
{
    public function __construct(
        private OrderRepository $orders,
        private InvoiceRepository $invoices,
        private InvoiceSequenceRepository $sequences,
        private CreditNoteRepository $creditNotes,
        private PaymentGateway $gateway,
        private SalesMails $mails,
        private ClockInterface $clock,
        private Atomic $atomic,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RecordRefund $command): void
    {
        $this->atomic->atomically(fn () => $this->record($command));
        $this->atomic->atomically(fn () => $this->mail($command->paymentIntentId));
    }

    private function record(RecordRefund $command): void
    {
        $order = $this->lock($command->paymentIntentId);
        foreach ($this->refundsOf($command) as $refund) {
            if ($refund->succeeded() && null === $this->creditNotes->byRefund($refund->id)) {
                $this->credit($order, $refund);
            }
        }
    }

    /** @return list<StripeRefund> */
    private function refundsOf(RecordRefund $command): array
    {
        return [] === $command->refunds ? $this->gateway->refunds($command->paymentIntentId) : $command->refunds;
    }

    private function credit(Order $order, StripeRefund $refund): void
    {
        $order->refund($refund->amountCents);
        $invoice = $this->invoices->forOrder($order->id()) ?? throw new NotFound('invoice', $order->id()->toBase32());
        $now = $this->clock->now();
        $number = $this->sequences->lock(FiscalYear::of($now))->next();
        $this->creditNotes->add(CreditNote::issue($number, $invoice, $refund->amountCents, $refund->id, $refund->reason, $now));
        $this->transaction->commit();
    }

    private function mail(string $paymentIntentId): void
    {
        $order = $this->lock($paymentIntentId);
        foreach ($this->creditNotes->forOrder($order->id()) as $note) {
            if (null === $note->mailedAt()) {
                $this->mails->creditNote(OrderView::of($order), CreditNoteView::of($note));
                $note->mailed($this->clock->now());
                $this->transaction->commit();
            }
        }
    }

    private function lock(string $paymentIntentId): Order
    {
        return $this->orders->lockByPaymentIntent($paymentIntentId) ?? throw new OrderNotFound('payment', $paymentIntentId);
    }
}
