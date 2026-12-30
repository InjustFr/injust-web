<?php

declare(strict_types=1);

namespace App\Music\Presentation\Api;

use App\Music\Domain\Video;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class VideoTitlePayload
{
    public function __construct(
        #[Assert\NotBlank(normalizer: 'trim')]
        #[Assert\Length(max: Video::MAX_TITLE)]
        public string $title = '',
    ) {
    }
}
