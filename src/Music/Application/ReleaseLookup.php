<?php

declare(strict_types=1);

namespace App\Music\Application;

use App\Music\Domain\ReleaseType;

final readonly class ReleaseLookup
{
    public function __construct(
        public string $upc,
        public string $title,
        public ReleaseType $type,
    ) {
    }
}
