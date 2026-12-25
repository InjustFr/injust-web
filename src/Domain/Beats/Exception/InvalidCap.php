<?php

declare(strict_types=1);

namespace App\Domain\Beats\Exception;

use App\Domain\Shared\Exception\DomainException;

final class InvalidCap extends DomainException
{
    public function __construct(int $max)
    {
        parent::__construct('beats.invalid_cap', ['max' => $max]);
    }
}
