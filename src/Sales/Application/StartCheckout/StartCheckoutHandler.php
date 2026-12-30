<?php

declare(strict_types=1);

namespace App\Sales\Application\StartCheckout;

use App\Sales\Application\CheckoutRequest;
use App\Sales\Application\CheckoutSession;
use App\Sales\Application\CheckoutUrls;
use App\Sales\Application\PaymentGateway;
use App\Sales\Domain\Exception\PaymentUnavailable;
use App\Sales\Domain\Order;
use App\Sales\Domain\OrderRepository;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class StartCheckoutHandler
{
    public function __construct(
        private CheckoutChecks $checks,
        private CheckoutConsents $consents,
        private CheckoutUrls $urls,
        private OrderRepository $orders,
        private PaymentGateway $gateway,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(StartCheckout $command): CheckoutStarted
    {
        $checked = $this->checks->check($command);
        $order = $this->place($command, $checked);
        $this->orders->add($order);
        $this->transaction->commit();

        $session = $this->openPaymentPage($order);
        $order->attachSession($session->id);
        $this->transaction->commit();

        return new CheckoutStarted($order->id()->toBase32(), $session->url);
    }

    private function place(StartCheckout $command, CheckedCheckout $checked): Order
    {
        $now = $this->clock->now();
        $licence = $checked->licence;
        $consents = $this->consents->of($command, $checked->terms->version, $licence?->terms->version, $now);

        return null === $licence
            ? Order::place($checked->product, $command->locale, $command->email, $consents, $checked->terms, $now)
            : Order::placeBeat($checked->product, $licence, $command->locale, $command->email, $consents, $checked->terms, $now);
    }

    private function openPaymentPage(Order $order): CheckoutSession
    {
        $id = $order->id()->toBase32();
        try {
            return $this->gateway->startCheckout(new CheckoutRequest(
                $id,
                $order->reference(),
                $order->productLabel(),
                $order->price()->cents,
                Order::CURRENCY,
                $order->locale(),
                '' === $order->email() ? null : $order->email(),
                $this->urls->success($id, $order->locale()),
                $this->urls->cancel($id, $order->locale()),
            ));
        } catch (\RuntimeException) {
            $order->expire();
            $this->transaction->commit();
            throw new PaymentUnavailable();
        }
    }
}
