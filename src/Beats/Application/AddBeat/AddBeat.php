<?php

declare(strict_types=1);

namespace App\Beats\Application\AddBeat;

use App\Beats\Domain\BeatDetails;

final readonly class AddBeat
{
    public function __construct(
        public BeatDetails $details,
    ) {
    }
}
