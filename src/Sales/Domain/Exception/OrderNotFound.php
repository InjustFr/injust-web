<?php

declare(strict_types=1);

namespace App\Sales\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class OrderNotFound extends DomainException
{
    public function __construct(string $by, string $id)
    {
        parent::__construct('sales.order_not_found', ['by' => $by, 'id' => $id]);
    }
}
