<?php

declare(strict_types=1);

namespace App\Lessons\Application\EditLessonOffer;

use App\Lessons\Domain\LessonOfferDetails;
use Symfony\Component\Uid\Ulid;

final readonly class EditLessonOffer
{
    public function __construct(
        public Ulid $id,
        public LessonOfferDetails $details,
    ) {
    }
}
