<?php

declare(strict_types=1);

namespace App\Production\Presentation\Api;

use App\Shared\Domain\LocalizedText;

final readonly class ProductionPagePayload
{
    public function __construct(
        public LocalizedText $intro = new LocalizedText(),
        public LocalizedText $process = new LocalizedText(),
        public LocalizedText $faq = new LocalizedText(),
    ) {
    }
}
