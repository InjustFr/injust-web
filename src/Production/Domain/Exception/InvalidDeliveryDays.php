<?php

declare(strict_types=1);

namespace App\Production\Domain\Exception;

use App\Production\Domain\ProductionServiceDetails;
use App\Shared\Domain\Exception\DomainException;

final class InvalidDeliveryDays extends DomainException
{
    public function __construct()
    {
        parent::__construct('production.invalid_delivery_days', ['min' => ProductionServiceDetails::MIN_DELIVERY_DAYS, 'max' => ProductionServiceDetails::MAX_DELIVERY_DAYS]);
    }
}
