<?php

declare(strict_types=1);

namespace App\Lessons\Presentation\Api;

use App\Lessons\Domain\LessonFormat;
use App\Lessons\Domain\LessonOfferDetails;
use App\Lessons\Domain\OfferKind;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;

final readonly class LessonOfferPayload
{
    public function __construct(
        public OfferKind $kind,
        public int $sessions,
        public LessonFormat $format,
        public int $minutes,
        public Price $price,
        public LocalizedText $title = new LocalizedText(),
        public LocalizedText $description = new LocalizedText(),
    ) {
    }

    public function details(): LessonOfferDetails
    {
        return new LessonOfferDetails($this->title, $this->description, $this->kind, $this->sessions, $this->format, $this->minutes, $this->price);
    }
}
