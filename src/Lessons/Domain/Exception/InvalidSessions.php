<?php

declare(strict_types=1);

namespace App\Lessons\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class InvalidSessions extends DomainException
{
    public function __construct(string $kind, int $max)
    {
        parent::__construct('lessons.invalid_sessions', ['kind' => $kind, 'max' => $max]);
    }
}
