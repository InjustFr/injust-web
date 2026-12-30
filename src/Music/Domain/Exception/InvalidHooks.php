<?php

declare(strict_types=1);

namespace App\Music\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class InvalidHooks extends DomainException
{
    public function __construct(int $max, int $length)
    {
        parent::__construct('music.invalid_hooks', ['max' => $max, 'length' => $length]);
    }
}
