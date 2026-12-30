<?php

declare(strict_types=1);

namespace App\Music\Application\AddRelease;

use App\Music\Domain\ReleaseDetails;

final readonly class AddRelease
{
    public function __construct(
        public ReleaseDetails $details,
    ) {
    }
}
