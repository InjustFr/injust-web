<?php

declare(strict_types=1);

namespace App\Music\Application\DeleteVideo;

use Symfony\Component\Uid\Ulid;

final readonly class DeleteVideo
{
    public function __construct(
        public Ulid $id,
    ) {
    }
}
