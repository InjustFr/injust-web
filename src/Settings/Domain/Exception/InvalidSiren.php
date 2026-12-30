<?php

declare(strict_types=1);

namespace App\Settings\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class InvalidSiren extends DomainException
{
    public function __construct(string $siren)
    {
        parent::__construct('settings.invalid_siren', ['siren' => $siren]);
    }
}
