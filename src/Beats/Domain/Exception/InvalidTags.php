<?php

declare(strict_types=1);

namespace App\Beats\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class InvalidTags extends DomainException
{
    public function __construct(int $max, int $length)
    {
        parent::__construct('beats.invalid_tags', ['max' => $max, 'length' => $length]);
    }
}
