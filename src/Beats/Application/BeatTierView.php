<?php

declare(strict_types=1);

namespace App\Beats\Application;

final readonly class BeatTierView
{
    public function __construct(
        public LicenceTierView $tier,
        public bool $purchasable,
    ) {
    }
}
