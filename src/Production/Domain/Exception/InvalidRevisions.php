<?php

declare(strict_types=1);

namespace App\Production\Domain\Exception;

use App\Production\Domain\ProductionServiceDetails;
use App\Shared\Domain\Exception\DomainException;

final class InvalidRevisions extends DomainException
{
    public function __construct()
    {
        parent::__construct('production.invalid_revisions', ['min' => 0, 'max' => ProductionServiceDetails::MAX_REVISIONS]);
    }
}
