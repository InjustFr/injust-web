<?php

declare(strict_types=1);

namespace App\Music\Application\AddVideo;

use App\Music\Domain\YoutubeId;

final readonly class AddVideo
{
    public function __construct(
        public YoutubeId $youtubeId,
        public string $title,
    ) {
    }
}
