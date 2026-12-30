<?php

declare(strict_types=1);

namespace App\Lessons\Application\OrderLessonOffers;

final readonly class OrderLessonOffers
{
    /** @param list<string> $ids */
    public function __construct(
        public array $ids,
    ) {
    }
}
