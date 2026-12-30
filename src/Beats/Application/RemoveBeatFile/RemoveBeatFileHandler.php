<?php

declare(strict_types=1);

namespace App\Beats\Application\RemoveBeatFile;

use App\Beats\Application\BeatView;
use App\Beats\Domain\BeatRepository;
use App\Shared\Application\Atomic;
use App\Shared\Application\PrivateFileStorage;
use App\Shared\Domain\Exception\NotFound;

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
