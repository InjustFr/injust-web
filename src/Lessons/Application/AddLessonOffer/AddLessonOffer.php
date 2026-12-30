<?php

declare(strict_types=1);

namespace App\Lessons\Application\AddLessonOffer;

use App\Lessons\Domain\LessonOfferDetails;

final readonly class AddLessonOffer
{
    public function __construct(
        public LessonOfferDetails $details,
    ) {
    }
}
