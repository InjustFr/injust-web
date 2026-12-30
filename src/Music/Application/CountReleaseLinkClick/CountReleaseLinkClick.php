<?php

declare(strict_types=1);

namespace App\Music\Application\CountReleaseLinkClick;

use App\Music\Domain\Platform;

final readonly class CountReleaseLinkClick
{
    public function __construct(
        public string $slug,
        public Platform $platform,
    ) {
    }
}
