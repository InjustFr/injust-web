<?php

declare(strict_types=1);

namespace App\Beats\Application\SellBeat;

use App\Beats\Domain\BeatRepository;

final readonly class SellBeatHandler
{
    public function __construct(private BeatRepository $beats)
    {
    }

    public function __invoke(SellBeat $command): bool
    {
        $beat = $this->beats->lock($command->id);
        if (null === $beat) {
            return false;
        }
        if (null !== $beat->soldExclusivelyAt()) {
            return true;
        }
        if ($command->exclusive) {
            $beat->markSoldExclusively($command->soldAt);
        }

        return false;
    }
}
