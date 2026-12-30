<?php

declare(strict_types=1);

namespace App\Shared\Domain\Exception;

final class InvalidUrl extends DomainException
{
    public function __construct(string $url)
    {
        parent::__construct('shared.invalid_url', ['url' => $url]);
    }
}
