<?php

declare(strict_types=1);

namespace App\Lessons\Application;

use App\Lessons\Domain\LessonOffer;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;

final readonly class LessonOfferView
{
    private function __construct(
        public string $id,
        public LocalizedText $title,
        public LocalizedText $description,
        public string $kind,
        public int $sessions,
        public string $format,
        public int $minutes,
        public Price $price,
        public int $position,
    ) {
    }

    public static function of(LessonOffer $offer): self
    {
        $details = $offer->details();

        return new self($offer->id()->toBase32(), $details->title, $details->description, $details->kind->value, $details->sessions, $details->format->value, $details->minutes, $details->price, $offer->position());
    }
}
