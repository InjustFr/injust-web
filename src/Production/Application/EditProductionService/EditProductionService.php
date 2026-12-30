<?php

declare(strict_types=1);

namespace App\Production\Application\EditProductionService;

use App\Production\Domain\ProductionServiceDetails;
use Symfony\Component\Uid\Ulid;

final readonly class EditProductionService
{
    public function __construct(
        public Ulid $id,
        public ProductionServiceDetails $details,
    ) {
    }
}
