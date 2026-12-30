<?php

declare(strict_types=1);

namespace App\Music\Application\RenameVideo;

use App\Music\Application\VideoView;
use App\Music\Domain\VideoRepository;
use App\Shared\Application\Transaction;

final readonly class RenameVideoHandler
{
    public function __construct(
        private VideoRepository $videos,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RenameVideo $command): VideoView
    {
        $video = $this->videos->get($command->id);
        $video->rename($command->title);
        $this->transaction->commit();

        return VideoView::of($video);
    }
}
