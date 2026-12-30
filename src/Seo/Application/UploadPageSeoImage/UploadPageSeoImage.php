<?php

declare(strict_types=1);

namespace App\Seo\Application\UploadPageSeoImage;

use App\Seo\Domain\PageKey;

final readonly class UploadPageSeoImage
{
    public function __construct(
        public PageKey $key,
        public string $path,
    ) {
    }
}
