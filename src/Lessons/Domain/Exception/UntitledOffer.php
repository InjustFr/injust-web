<?php

declare(strict_types=1);

namespace App\Lessons\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class UntitledOffer extends DomainException
{
    public function __construct()
    {
        parent::__construct('lessons.untitled_offer');
    }
}
