<?php

declare(strict_types=1);

namespace App\Music\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class UpcTaken extends DomainException
{
    public function __construct(string $upc)
    {
        parent::__construct('music.upc_taken', ['upc' => $upc]);
    }
}
