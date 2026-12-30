<?php

declare(strict_types=1);

namespace App\Production\Application\AddProductionService;

use App\Production\Domain\ProductionServiceDetails;

final readonly class AddProductionService
{
    public function __construct(
        public ProductionServiceDetails $details,
    ) {
    }
}
