<?php

declare(strict_types=1);

namespace App\Sales\Application;

use App\Sales\Domain\PaymentDetails;

interface PaymentGateway
{
    public function startCheckout(CheckoutRequest $request): CheckoutSession;

    public function paymentDetails(string $sessionId): PaymentDetails;

    public function refund(string $paymentIntentId, int $amountCents, string $idempotencyKey, ?string $reason): StripeRefund;

    /** @return list<StripeRefund> */
    public function refunds(string $paymentIntentId): array;
}
