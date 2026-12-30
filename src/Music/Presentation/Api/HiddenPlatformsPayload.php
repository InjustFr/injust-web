<?php

declare(strict_types=1);

namespace App\Music\Presentation\Api;

use App\Music\Domain\Platform;

final readonly class HiddenPlatformsPayload
{
    /** @param list<Platform> $platforms */
    public function __construct(
        public array $platforms = [],
    ) {
    }
}
