<?php

declare(strict_types=1);

namespace App\Music\Application\EditRelease;

use App\Music\Application\ReleaseView;
use App\Music\Domain\Exception\SlugTaken;
use App\Music\Domain\Exception\UpcTaken;
use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class EditReleaseHandler
{
    public function __construct(
        private ReleaseRepository $releases,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditRelease $command): ReleaseView
    {
        $release = $this->releases->get($command->id);
        if ($this->releases->slugTaken($command->details->slug, $command->id)) {
            throw new SlugTaken($command->details->slug);
        }
        if (null !== $command->details->upc && $this->releases->upcTaken($command->details->upc, $command->id)) {
            throw new UpcTaken($command->details->upc);
        }
        $release->edit($command->details);
        $this->transaction->commit();

        return ReleaseView::of($release, $this->clock->now());
    }
}
