<?php

declare(strict_types=1);

namespace App\Music\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class MissingUpc extends DomainException
{
    public function __construct()
    {
        parent::__construct('music.missing_upc');
    }
}
