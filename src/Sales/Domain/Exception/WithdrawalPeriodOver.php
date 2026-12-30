<?php

declare(strict_types=1);

namespace App\Sales\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class WithdrawalPeriodOver extends DomainException
{
    public function __construct(\DateTimeImmutable $endDate)
    {
        parent::__construct('sales.withdrawal_period_over', ['endDate' => $endDate]);
    }
}
