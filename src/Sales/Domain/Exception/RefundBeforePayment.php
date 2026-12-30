<?php

declare(strict_types=1);

namespace App\Sales\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class RefundBeforePayment extends DomainException
{
    public function __construct(string $reference)
    {
        parent::__construct('sales.refund_before_payment', ['reference' => $reference]);
    }
}
