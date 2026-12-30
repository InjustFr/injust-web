<?php

declare(strict_types=1);

namespace App\Beats\Application\RemoveBeatCover;

use Symfony\Component\Uid\Ulid;

final readonly class RemoveBeatCover
{
    public function __construct(
        public Ulid $id,
    ) {
    }
}
