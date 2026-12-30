<?php

declare(strict_types=1);

namespace App\Lessons\Application\AddLessonOffer;

use App\Lessons\Application\LessonOfferView;
use App\Lessons\Domain\LessonOffer;
use App\Lessons\Domain\LessonOfferRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class AddLessonOfferHandler
{
    public function __construct(
        private LessonOfferRepository $offers,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddLessonOffer $command): LessonOfferView
    {
        $offer = LessonOffer::add($command->details, Positions::next($this->offers->all()));
        $this->offers->add($offer);
        $this->transaction->commit();

        return LessonOfferView::of($offer);
    }
}
