<?php

declare(strict_types=1);

namespace App\Production\Domain\Exception;

use App\Production\Domain\PortfolioItemDetails;
use App\Shared\Domain\Exception\DomainException;

final class InvalidYear extends DomainException
{
    public function __construct()
    {
        parent::__construct('production.invalid_year', ['min' => PortfolioItemDetails::MIN_YEAR, 'max' => PortfolioItemDetails::MAX_YEAR]);
    }
}
