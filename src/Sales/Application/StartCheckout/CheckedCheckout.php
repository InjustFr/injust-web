<?php

declare(strict_types=1);

namespace App\Sales\Application\StartCheckout;

use App\Sales\Domain\LicenceSnapshot;
use App\Sales\Domain\Purchasable;
use App\Sales\Domain\Terms;

final readonly class CheckedCheckout
{
    public function __construct(
        public Purchasable $product,
        public Terms $terms,
        public ?LicenceSnapshot $licence = null,
    ) {
    }
}
