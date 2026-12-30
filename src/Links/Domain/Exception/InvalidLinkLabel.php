<?php

declare(strict_types=1);

namespace App\Links\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class InvalidLinkLabel extends DomainException
{
    public function __construct(int $max)
    {
        parent::__construct('links.invalid_label', ['max' => $max]);
    }
}
