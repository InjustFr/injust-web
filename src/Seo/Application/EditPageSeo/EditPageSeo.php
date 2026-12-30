<?php

declare(strict_types=1);

namespace App\Seo\Application\EditPageSeo;

use App\Seo\Domain\PageKey;
use App\Shared\Domain\LocalizedText;

final readonly class EditPageSeo
{
    public function __construct(
        public PageKey $key,
        public LocalizedText $title,
        public LocalizedText $description,
    ) {
    }
}
