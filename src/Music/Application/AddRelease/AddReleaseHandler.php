<?php

declare(strict_types=1);

namespace App\Music\Application\AddRelease;

use App\Music\Application\ReleaseView;
use App\Music\Domain\Exception\SlugTaken;
use App\Music\Domain\Exception\UpcTaken;
use App\Music\Domain\Release;
use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;
use Psr\Clock\ClockInterface;

final readonly class AddReleaseHandler
{
    public function __construct(
        private ReleaseRepository $releases,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddRelease $command): ReleaseView
    {
        if ($this->releases->slugTaken($command->details->slug, null)) {
            throw new SlugTaken($command->details->slug);
        }
        if (null !== $command->details->upc && $this->releases->upcTaken($command->details->upc, null)) {
            throw new UpcTaken($command->details->upc);
        }
        $release = Release::draft($command->details, Positions::next($this->releases->all()));
        $this->releases->add($release);
        $this->transaction->commit();

        return ReleaseView::of($release, $this->clock->now());
    }
}
