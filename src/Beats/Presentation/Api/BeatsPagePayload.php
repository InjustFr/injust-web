<?php

declare(strict_types=1);

namespace App\Beats\Presentation\Api;

use App\Shared\Domain\LocalizedText;

final readonly class BeatsPagePayload
{
    public function __construct(
        public LocalizedText $intro = new LocalizedText(),
        public LocalizedText $faq = new LocalizedText(),
    ) {
    }
}
