<?php

declare(strict_types=1);

namespace App\Beats\Application;

use App\Beats\Domain\BeatFile;

final readonly class BeatFileView
{
    private function __construct(
        public string $originalName,
        public int $size,
    ) {
    }

    public static function of(?BeatFile $file): ?self
    {
        return null === $file ? null : new self($file->originalName, $file->size);
    }
}
