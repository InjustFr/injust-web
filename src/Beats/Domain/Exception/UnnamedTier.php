<?php

declare(strict_types=1);

namespace App\Beats\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class UnnamedTier extends DomainException
{
    public function __construct()
    {
        parent::__construct('beats.unnamed_tier');
    }
}
