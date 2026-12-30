<?php

declare(strict_types=1);

namespace App\Seo\Presentation\Api;

use App\Shared\Domain\LocalizedText;

final readonly class PageSeoPayload
{
    public function __construct(
        public LocalizedText $title = new LocalizedText(),
        public LocalizedText $description = new LocalizedText(),
    ) {
    }
}
