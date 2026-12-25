<?php

declare(strict_types=1);

namespace App\Domain\Shared\Exception;

final class PriceTooHigh extends DomainException
{
    public function __construct(int $maxCents)
    {
        parent::__construct('shared.price_too_high', ['max' => $maxCents / 100]);
    }
}
