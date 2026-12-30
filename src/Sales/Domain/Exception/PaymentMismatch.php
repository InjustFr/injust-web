<?php

declare(strict_types=1);

namespace App\Sales\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class PaymentMismatch extends DomainException
{
    public function __construct(string $reference)
    {
        parent::__construct('sales.payment_mismatch', ['reference' => $reference]);
    }
}
