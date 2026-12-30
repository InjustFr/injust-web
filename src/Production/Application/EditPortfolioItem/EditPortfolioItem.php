<?php

declare(strict_types=1);

namespace App\Production\Application\EditPortfolioItem;

use App\Production\Domain\PortfolioItemDetails;
use Symfony\Component\Uid\Ulid;

final readonly class EditPortfolioItem
{
    public function __construct(
        public Ulid $id,
        public PortfolioItemDetails $details,
    ) {
    }
}
