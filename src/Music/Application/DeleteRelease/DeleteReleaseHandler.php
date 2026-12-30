<?php

declare(strict_types=1);

namespace App\Music\Application\DeleteRelease;

use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class DeleteReleaseHandler
{
    public function __construct(
        private ReleaseRepository $releases,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(DeleteRelease $command): void
    {
        $release = $this->releases->get($command->id);
        $this->releases->remove($release);
        $this->transaction->commit();
        $this->images->discard($release->cover());
    }
}
