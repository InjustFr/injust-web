<?php

declare(strict_types=1);

namespace App\Music\Domain\Exception;

use App\Music\Domain\Platform;
use App\Shared\Domain\Exception\DomainException;

final class DuplicatePlatform extends DomainException
{
    public function __construct(Platform $platform)
    {
        parent::__construct('music.duplicate_platform', ['platform' => $platform->value]);
    }
}
