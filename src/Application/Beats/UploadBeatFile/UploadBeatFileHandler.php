<?php

declare(strict_types=1);

namespace App\Application\Beats\UploadBeatFile;

use App\Application\Atomic;
use App\Application\Beats\BeatView;
use App\Application\Beats\UploadCheck;
use App\Application\Shared\PrivateFileStorage;
use App\Domain\Beats\BeatFile;
use App\Domain\Beats\BeatRepository;
use App\Domain\Shared\Exception\NotFound;

final readonly class UploadBeatFileHandler
{
    public function __construct(
        private BeatRepository $beats,
        private UploadCheck $check,
        private PrivateFileStorage $files,
        private Atomic $atomic,
    ) {
    }

    public function __invoke(UploadBeatFile $command): BeatView
    {
        $this->beats->get($command->id);
        $this->check->deliverable($command->path, $command->deliverable);
        $stored = $this->files->store($command->path, $command->originalName);
        try {
            [$beat, $previous] = $this->atomic->atomically(function () use ($command, $stored): array {
                $beat = $this->beats->lock($command->id) ?? throw new NotFound('beat', $command->id->toBase32());

                return [$beat, $beat->useFile($command->deliverable, new BeatFile($stored->id, $stored->originalName, $stored->size, $stored->mimeType))];
            });
        } catch (\Throwable $failure) {
            $this->files->delete($stored->id);

            throw $failure;
        }
        if (null !== $previous) {
            $this->files->delete($previous->id);
        }

        return BeatView::of($beat);
    }
}
