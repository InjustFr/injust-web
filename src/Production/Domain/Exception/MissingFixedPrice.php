<?php

declare(strict_types=1);

namespace App\Production\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class MissingFixedPrice extends DomainException
{
    public function __construct()
    {
        parent::__construct('production.missing_fixed_price');
    }
}
