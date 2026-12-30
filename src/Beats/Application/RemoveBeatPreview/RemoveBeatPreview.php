<?php

declare(strict_types=1);

namespace App\Beats\Application\RemoveBeatPreview;

use Symfony\Component\Uid\Ulid;

final readonly class RemoveBeatPreview
{
    public function __construct(
        public Ulid $id,
    ) {
    }
}
