<?php

declare(strict_types=1);

namespace App\Music\Application\HideReleasePlatforms;

use App\Music\Application\ReleaseView;
use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class HideReleasePlatformsHandler
{
    public function __construct(
        private ReleaseRepository $releases,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(HideReleasePlatforms $command): ReleaseView
    {
        $release = $this->releases->get($command->id);
        $release->hidePlatforms($command->platforms);
        $this->transaction->commit();

        return ReleaseView::of($release, $this->clock->now());
    }
}
