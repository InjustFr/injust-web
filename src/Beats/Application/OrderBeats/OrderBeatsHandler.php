<?php

declare(strict_types=1);

namespace App\Beats\Application\OrderBeats;

use App\Beats\Application\BeatView;
use App\Beats\Domain\BeatRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class OrderBeatsHandler
{
    public function __construct(
        private BeatRepository $beats,
        private Transaction $transaction,
    ) {
    }

    /** @return list<BeatView> */
    public function __invoke(OrderBeats $command): array
    {
        Positions::apply($command->ids, $this->beats->all());
        $this->transaction->commit();

        return array_map(BeatView::of(...), $this->beats->all());
    }
}
