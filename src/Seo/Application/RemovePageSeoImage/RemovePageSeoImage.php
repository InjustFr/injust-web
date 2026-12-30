<?php

declare(strict_types=1);

namespace App\Seo\Application\RemovePageSeoImage;

use App\Seo\Domain\PageKey;

final readonly class RemovePageSeoImage
{
    public function __construct(public PageKey $key)
    {
    }
}
