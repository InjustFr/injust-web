<?php

declare(strict_types=1);

namespace App\Sales\Domain;

enum ProductType: string
{
    case Lesson = 'lesson';
    case Production = 'production';
    case Beat = 'beat';

    /** @return list<ConsentKind> */
    public function requiredConsents(): array
    {
        return self::Beat === $this
            ? [ConsentKind::Terms, ConsentKind::DigitalWaiver, ConsentKind::Licence]
            : [ConsentKind::Terms, ConsentKind::EarlyStart, ConsentKind::ProRata];
    }
}
