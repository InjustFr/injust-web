<?php

declare(strict_types=1);

namespace App\Settings\Application\UploadSiteImage;

use App\Settings\Domain\SiteImage;

final readonly class UploadSiteImage
{
    public function __construct(
        public SiteImage $slot,
        public string $path,
    ) {
    }
}
