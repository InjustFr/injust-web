<?php

declare(strict_types=1);

namespace App\Sales\Application;

final readonly class DownloadLink
{
    public function __construct(
        public string $deliverable,
        public string $url,
        public \DateTimeImmutable $expiresAt,
    ) {
    }
}
