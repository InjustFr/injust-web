<?php

declare(strict_types=1);

namespace App\Lessons\Application\OrderLessonOffers;

use App\Lessons\Application\LessonOfferView;
use App\Lessons\Domain\LessonOfferRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class OrderLessonOffersHandler
{
    public function __construct(
        private LessonOfferRepository $offers,
        private Transaction $transaction,
    ) {
    }

    /** @return list<LessonOfferView> */
    public function __invoke(OrderLessonOffers $command): array
    {
        Positions::apply($command->ids, $this->offers->all());
        $this->transaction->commit();

        return array_map(LessonOfferView::of(...), $this->offers->all());
    }
}
