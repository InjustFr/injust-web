<?php

declare(strict_types=1);

namespace App\Beats\Application\EditBeat;

use App\Beats\Application\BeatView;
use App\Beats\Domain\BeatRepository;
use App\Beats\Domain\Exception\BeatSlugTaken;
use App\Shared\Application\Transaction;

final readonly class EditBeatHandler
{
    public function __construct(
        private BeatRepository $beats,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditBeat $command): BeatView
    {
        $beat = $this->beats->get($command->id);
        if ($this->beats->slugTaken($command->details->slug, $command->id)) {
            throw new BeatSlugTaken($command->details->slug);
        }
        $beat->edit($command->details);
        $this->transaction->commit();

        return BeatView::of($beat);
    }
}
