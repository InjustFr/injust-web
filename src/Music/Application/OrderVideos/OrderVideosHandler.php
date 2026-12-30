<?php

declare(strict_types=1);

namespace App\Music\Application\OrderVideos;

use App\Music\Application\VideoView;
use App\Music\Domain\VideoRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class OrderVideosHandler
{
    public function __construct(
        private VideoRepository $videos,
        private Transaction $transaction,
    ) {
    }

    /** @return list<VideoView> */
    public function __invoke(OrderVideos $command): array
    {
        Positions::apply($command->ids, $this->videos->all());
        $this->transaction->commit();

        return array_map(VideoView::of(...), $this->videos->all());
    }
}
