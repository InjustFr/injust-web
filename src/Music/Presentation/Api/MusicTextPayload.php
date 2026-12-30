<?php

declare(strict_types=1);

namespace App\Music\Presentation\Api;

use App\Shared\Domain\LocalizedText;

final readonly class MusicTextPayload
{
    /** @param list<string> $hooks */
    public function __construct(
        public LocalizedText $tagline = new LocalizedText(),
        public LocalizedText $manifesto = new LocalizedText(),
        public LocalizedText $bio = new LocalizedText(),
        public array $hooks = [],
    ) {
    }
}
