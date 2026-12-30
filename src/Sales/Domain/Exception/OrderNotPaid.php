<?php

declare(strict_types=1);

namespace App\Sales\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class OrderNotPaid extends DomainException
{
    public function __construct(string $reference)
    {
        parent::__construct('sales.order_not_paid', ['reference' => $reference]);
    }
}
