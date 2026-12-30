<?php

declare(strict_types=1);

namespace App\Music\Presentation\Api;

final readonly class FeaturedPayload
{
    public function __construct(public bool $featured = false)
    {
    }
}
