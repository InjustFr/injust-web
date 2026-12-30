<?php

declare(strict_types=1);

namespace App\Beats\Application\AddBeat;

use App\Beats\Application\BeatView;
use App\Beats\Domain\Beat;
use App\Beats\Domain\BeatRepository;
use App\Beats\Domain\Exception\BeatSlugTaken;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class AddBeatHandler
{
    public function __construct(
        private BeatRepository $beats,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddBeat $command): BeatView
    {
        if ($this->beats->slugTaken($command->details->slug, null)) {
            throw new BeatSlugTaken($command->details->slug);
        }
        $beat = Beat::add($command->details, Positions::next($this->beats->all()));
        $this->beats->add($beat);
        $this->transaction->commit();

        return BeatView::of($beat);
    }
}
