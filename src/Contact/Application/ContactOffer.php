<?php

declare(strict_types=1);

namespace App\Contact\Application;

final readonly class ContactOffer
{
    public function __construct(
        public string $id,
        public string $label,
    ) {
    }
}
