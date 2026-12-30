<?php

declare(strict_types=1);

namespace App\Beats\Application\UploadBeatCover;

use App\Beats\Application\BeatView;
use App\Beats\Domain\BeatRepository;
use App\Shared\Application\ImageResizer;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class UploadBeatCoverHandler
{
    public function __construct(
        private BeatRepository $beats,
        private ImageResizer $resizer,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(UploadBeatCover $command): BeatView
    {
        $beat = $this->beats->get($command->id);
        $image = $this->images->store($this->resizer->resize($command->path));
        $previous = $beat->useCover($image);
        $this->transaction->commit();
        $this->images->discard($previous);

        return BeatView::of($beat);
    }
}
