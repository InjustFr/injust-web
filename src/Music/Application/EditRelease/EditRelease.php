<?php

declare(strict_types=1);

namespace App\Music\Application\EditRelease;

use App\Music\Domain\ReleaseDetails;
use Symfony\Component\Uid\Ulid;

final readonly class EditRelease
{
    public function __construct(
        public Ulid $id,
        public ReleaseDetails $details,
    ) {
    }
}
