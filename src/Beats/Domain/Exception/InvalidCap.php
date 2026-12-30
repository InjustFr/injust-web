<?php

declare(strict_types=1);

namespace App\Beats\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class InvalidCap extends DomainException
{
    public function __construct(int $max)
    {
        parent::__construct('beats.invalid_cap', ['max' => $max]);
    }
}
