<?php

declare(strict_types=1);

namespace App\Music\Application\OrderReleases;

use App\Music\Application\ReleaseView;
use App\Music\Domain\Release;
use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;
use Psr\Clock\ClockInterface;

final readonly class OrderReleasesHandler
{
    public function __construct(
        private ReleaseRepository $releases,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    /** @return list<ReleaseView> */
    public function __invoke(OrderReleases $command): array
    {
        Positions::apply($command->ids, $this->releases->all());
        $this->transaction->commit();
        $now = $this->clock->now();

        return array_map(static fn (Release $release): ReleaseView => ReleaseView::of($release, $now), $this->releases->all());
    }
}
