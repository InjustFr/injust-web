<?php

declare(strict_types=1);

namespace App\Contact\Application;

use App\Beats\Application\BeatsQueries;
use App\Contact\Domain\ContactTopic;
use App\Lessons\Application\LessonsQueries;
use App\Production\Application\ProductionQueries;

final readonly class ContactOffers
{
    public function __construct(
        private LessonsQueries $lessons,
        private ProductionQueries $production,
        private BeatsQueries $beats,
    ) {
    }

    public function find(ContactTopic $topic, string $ref, string $locale): ?ContactOffer
    {
        if (ContactTopic::Beats === $topic) {
            $beat = $this->beats->beat($ref);

            return null === $beat ? null : new ContactOffer($beat->id, $beat->title);
        }
        $offer = match ($topic) {
            ContactTopic::Lessons => $this->lessons->offer($ref),
            ContactTopic::Production => $this->production->service($ref),
            default => null,
        };

        return null === $offer ? null : new ContactOffer($offer->id, $offer->title->in($locale));
    }
}
