<?php

declare(strict_types=1);

namespace App\Sales\Application\RequestWithdrawal;

use App\Sales\Application\OrderView;
use App\Sales\Application\SalesMails;
use App\Sales\Application\WithdrawalRequestView;
use App\Sales\Domain\Exception\NoMatchingOrder;
use App\Sales\Domain\Order;
use App\Sales\Domain\OrderRepository;
use App\Sales\Domain\WithdrawalRequest;
use App\Sales\Domain\WithdrawalRequestRepository;
use App\Shared\Application\Atomic;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;
use Psr\Log\LoggerInterface;

final readonly class RequestWithdrawalHandler
{
    public function __construct(
        private OrderRepository $orders,
        private WithdrawalRequestRepository $withdrawals,
        private SalesMails $mails,
        private ClockInterface $clock,
        private Atomic $atomic,
        private Transaction $transaction,
        private LoggerInterface $logger,
    ) {
    }

    public function __invoke(RequestWithdrawal $command): WithdrawalRequestView
    {
        [$order, $request] = $this->atomic->atomically(fn (): array => $this->withdraw($command));
        try {
            $this->mails->withdrawalAcknowledgement(OrderView::of($order, $request), WithdrawalRequestView::of($request));
            $request->acknowledged($this->clock->now());
            $this->transaction->commit();
        } catch (\Exception $failure) {
            $this->unsent('acknowledgement', $order, $failure);
        }
        try {
            $this->mails->withdrawalNotice(OrderView::of($order, $request), WithdrawalRequestView::of($request));
        } catch (\Exception $failure) {
            $this->unsent('notice', $order, $failure);
        }

        return WithdrawalRequestView::of($request);
    }

    private function unsent(string $mail, Order $order, \Exception $failure): void
    {
        $this->logger->error('The withdrawal {mail} of order {reference} was not sent: {error}', ['mail' => $mail, 'reference' => $order->reference(), 'error' => $failure::class]);
    }

    /** @return array{Order, WithdrawalRequest} */
    private function withdraw(RequestWithdrawal $command): array
    {
        $order = $this->orders->lockByReference(strtoupper(trim($command->reference)));
        if (null === $order || !$order->belongsTo($command->email)) {
            throw new NoMatchingOrder();
        }
        $now = $this->clock->now();
        $order->withdraw($now);
        $request = WithdrawalRequest::receive($order, $command->email, $command->name, $command->reason, $command->locale, $now);
        $this->withdrawals->add($request);
        $this->transaction->commit();

        return [$order, $request];
    }
}
