<?php

declare(strict_types=1);

namespace App\Beats\Application\RemoveBeatCover;

use App\Beats\Application\BeatView;
use App\Beats\Domain\BeatRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class RemoveBeatCoverHandler
{
    public function __construct(
        private BeatRepository $beats,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RemoveBeatCover $command): BeatView
    {
        $beat = $this->beats->get($command->id);
        $previous = $beat->removeCover();
        $this->transaction->commit();
        $this->images->discard($previous);

        return BeatView::of($beat);
    }
}
