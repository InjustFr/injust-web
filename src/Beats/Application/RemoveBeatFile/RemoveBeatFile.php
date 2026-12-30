<?php

declare(strict_types=1);

namespace App\Beats\Application\RemoveBeatFile;

use App\Shared\Domain\Deliverable;
use Symfony\Component\Uid\Ulid;

final readonly class RemoveBeatFile
{
    public function __construct(
        public Ulid $id,
        public Deliverable $deliverable,
    ) {
    }
}
