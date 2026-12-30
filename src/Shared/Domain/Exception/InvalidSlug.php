<?php

declare(strict_types=1);

namespace App\Shared\Domain\Exception;

final class InvalidSlug extends DomainException
{
    public function __construct(string $slug)
    {
        parent::__construct('music.invalid_slug', ['slug' => $slug]);
    }
}
