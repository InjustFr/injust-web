<?php

declare(strict_types=1);

namespace App\Beats\Application\DeleteBeat;

use App\Beats\Domain\BeatRepository;
use App\Shared\Application\AudioStorage;
use App\Shared\Application\Images;
use App\Shared\Application\PrivateFileStorage;
use App\Shared\Application\Transaction;

final readonly class DeleteBeatHandler
{
    public function __construct(
        private BeatRepository $beats,
        private PrivateFileStorage $files,
        private AudioStorage $audio,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(DeleteBeat $command): void
    {
        $beat = $this->beats->get($command->id);
        $this->beats->remove($beat);
        $this->transaction->commit();
        foreach ($beat->files() as $file) {
            $this->files->delete($file->id);
        }
        if (null !== $beat->preview()) {
            $this->audio->delete($beat->preview()->id);
        }
        $this->images->discard($beat->cover());
    }
}
