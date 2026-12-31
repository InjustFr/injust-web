<?php

declare(strict_types=1);

namespace App\Sales\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class PriceChanged extends DomainException
{
    public function __construct(int $currentCents)
    {
        parent::__construct('sales.price_changed', ['price' => $currentCents / 100]);
    }
}
