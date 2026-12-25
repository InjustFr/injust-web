<?php

declare(strict_types=1);

namespace App\Domain\Lessons;

enum OfferKind: string
{
    public const int MAX_SESSIONS = 100;

    case Single = 'single';
    case Pack = 'pack';

    public function allows(int $sessions): bool
    {
        return self::Single === $this ? 1 === $sessions : $sessions >= 2 && $sessions <= self::MAX_SESSIONS;
    }
}
