<?php

declare(strict_types=1);

namespace App\Sales\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class InvalidRefundAmount extends DomainException
{
    public function __construct(int $remainingCents)
    {
        parent::__construct('sales.invalid_refund_amount', ['remaining' => $remainingCents / 100]);
    }
}
