<?php

declare(strict_types=1);

namespace App\Beats\Application;

use App\Beats\Domain\BeatRepository;
use App\Shared\Domain\Deliverable;
use Symfony\Component\Uid\Ulid;

final readonly class BeatStoredFiles
{
    public function __construct(private BeatRepository $beats)
    {
    }

    public function id(Ulid $beatId, Deliverable $deliverable): ?string
    {
        return $this->beats->find($beatId)?->file($deliverable)?->id;
    }
}
