<?php

declare(strict_types=1);

namespace App\Sales\Application;

final readonly class CountryTotal
{
    public function __construct(
        public string $country,
        public string $productType,
        public int $amountCents,
        public int $count,
    ) {
    }
}
