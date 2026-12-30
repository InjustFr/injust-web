<?php

declare(strict_types=1);

namespace App\Lessons\Application\EditLessonOffer;

use App\Lessons\Application\LessonOfferView;
use App\Lessons\Domain\LessonOfferRepository;
use App\Shared\Application\Transaction;

final readonly class EditLessonOfferHandler
{
    public function __construct(
        private LessonOfferRepository $offers,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditLessonOffer $command): LessonOfferView
    {
        $offer = $this->offers->get($command->id);
        $offer->edit($command->details);
        $this->transaction->commit();

        return LessonOfferView::of($offer);
    }
}
