<?php

declare(strict_types=1);

namespace App\Lessons\Application\DeleteLessonOffer;

use App\Lessons\Domain\LessonOfferRepository;
use App\Shared\Application\Transaction;

final readonly class DeleteLessonOfferHandler
{
    public function __construct(
        private LessonOfferRepository $offers,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(DeleteLessonOffer $command): void
    {
        $this->offers->remove($this->offers->get($command->id));
        $this->transaction->commit();
    }
}
