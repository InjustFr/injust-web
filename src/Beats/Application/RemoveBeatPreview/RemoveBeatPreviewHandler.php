<?php

declare(strict_types=1);

namespace App\Beats\Application\RemoveBeatPreview;

use App\Beats\Application\BeatView;
use App\Beats\Domain\BeatRepository;
use App\Shared\Application\AudioStorage;
use App\Shared\Application\Transaction;

final readonly class RemoveBeatPreviewHandler
{
    public function __construct(
        private BeatRepository $beats,
        private AudioStorage $audio,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RemoveBeatPreview $command): BeatView
    {
        $beat = $this->beats->get($command->id);
        $previous = $beat->removePreview();
        $this->transaction->commit();
        if (null !== $previous) {
            $this->audio->delete($previous->id);
        }

        return BeatView::of($beat);
    }
}
