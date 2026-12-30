<?php

declare(strict_types=1);

namespace App\Settings\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class LegalIdentityIncomplete extends DomainException
{
    public function __construct()
    {
        parent::__construct('settings.legal_identity_incomplete');
    }
}
