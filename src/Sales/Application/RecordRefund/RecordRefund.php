<?php

declare(strict_types=1);

namespace App\Sales\Application\RecordRefund;

use App\Sales\Application\StripeRefund;

final readonly class RecordRefund
{
    /** @param list<StripeRefund> $refunds */
    public function __construct(
        public string $paymentIntentId,
        public array $refunds = [],
    ) {
    }
}
