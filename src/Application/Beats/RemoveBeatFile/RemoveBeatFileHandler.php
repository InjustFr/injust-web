<?php

declare(strict_types=1);

namespace App\Application\Beats\RemoveBeatFile;

use App\Application\Atomic;
use App\Application\Beats\BeatView;
use App\Application\Shared\PrivateFileStorage;
use App\Domain\Beats\BeatRepository;
use App\Domain\Shared\Exception\NotFound;

final readonly class RemoveBeatFileHandler
{
    public function __construct(
        private BeatRepository $beats,
        private PrivateFileStorage $files,
        private Atomic $atomic,
    ) {
    }

    public function __invoke(RemoveBeatFile $command): BeatView
    {
        [$beat, $previous] = $this->atomic->atomically(function () use ($command): array {
            $beat = $this->beats->lock($command->id) ?? throw new NotFound('beat', $command->id->toBase32());

            return [$beat, $beat->removeFile($command->deliverable)];
        });
        if (null !== $previous) {
            $this->files->delete($previous->id);
        }

        return BeatView::of($beat);
    }
}
