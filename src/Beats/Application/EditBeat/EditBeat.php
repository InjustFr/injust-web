<?php

declare(strict_types=1);

namespace App\Beats\Application\EditBeat;

use App\Beats\Domain\BeatDetails;
use Symfony\Component\Uid\Ulid;

final readonly class EditBeat
{
    public function __construct(
        public Ulid $id,
        public BeatDetails $details,
    ) {
    }
}
