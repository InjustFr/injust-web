<?php

declare(strict_types=1);

namespace App\Contact\Application\MarkMessageHandled;

use Symfony\Component\Uid\Ulid;

final readonly class MarkMessageHandled
{
    public function __construct(
        public Ulid $id,
        public bool $handled,
    ) {
    }
}
