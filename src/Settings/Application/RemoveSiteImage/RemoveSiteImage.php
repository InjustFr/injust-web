<?php

declare(strict_types=1);

namespace App\Settings\Application\RemoveSiteImage;

use App\Settings\Domain\SiteImage;

final readonly class RemoveSiteImage
{
    public function __construct(public SiteImage $slot)
    {
    }
}
