<?php

declare(strict_types=1);

namespace App\Music\Application;

final readonly class RefreshReport
{
    /** @param array<string, string> $report */
    public function __construct(
        public ReleaseView $release,
        public array $report,
    ) {
    }
}
