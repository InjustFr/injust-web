<?php

declare(strict_types=1);

namespace App\Lessons\Presentation\Api;

use App\Shared\Domain\LocalizedText;

final readonly class LessonsPagePayload
{
    public function __construct(
        public LocalizedText $intro = new LocalizedText(),
        public LocalizedText $faq = new LocalizedText(),
    ) {
    }
}
