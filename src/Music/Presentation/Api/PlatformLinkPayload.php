<?php

declare(strict_types=1);

namespace App\Music\Presentation\Api;

use App\Music\Domain\LinkSource;
use App\Music\Domain\Platform;

final readonly class PlatformLinkPayload
{
    public function __construct(
        public Platform $platform = Platform::Other,
        public string $url = '',
        public LinkSource $source = LinkSource::Manual,
    ) {
    }
}
