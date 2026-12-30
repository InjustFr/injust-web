<?php

declare(strict_types=1);

namespace App\Production\Application\AddPortfolioItem;

use App\Production\Domain\PortfolioItemDetails;

final readonly class AddPortfolioItem
{
    public function __construct(
        public PortfolioItemDetails $details,
    ) {
    }
}
