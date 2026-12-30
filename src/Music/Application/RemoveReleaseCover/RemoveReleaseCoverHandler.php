<?php

declare(strict_types=1);

namespace App\Music\Application\RemoveReleaseCover;

use App\Music\Application\ReleaseView;
use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class RemoveReleaseCoverHandler
{
    public function __construct(
        private ReleaseRepository $releases,
        private Images $images,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RemoveReleaseCover $command): ReleaseView
    {
        $release = $this->releases->get($command->id);
        $previous = $release->removeCover();
        $this->transaction->commit();
        $this->images->discard($previous);

        return ReleaseView::of($release, $this->clock->now());
    }
}
