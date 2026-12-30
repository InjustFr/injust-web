<?php

declare(strict_types=1);

namespace App\Sales\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class WithdrawalNotAllowed extends DomainException
{
    public function __construct(string $reference)
    {
        parent::__construct('sales.withdrawal_not_allowed', ['reference' => $reference]);
    }
}
