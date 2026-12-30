<?php

declare(strict_types=1);

namespace App\Music\Application\DeleteVideo;

use App\Music\Domain\VideoRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class DeleteVideoHandler
{
    public function __construct(
        private VideoRepository $videos,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(DeleteVideo $command): void
    {
        $video = $this->videos->get($command->id);
        $this->videos->remove($video);
        $this->transaction->commit();
        $this->images->discard($video->thumbnail());
    }
}
