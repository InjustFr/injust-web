<?php

declare(strict_types=1);

namespace App\Contact\Application\DeleteMessage;

use Symfony\Component\Uid\Ulid;

final readonly class DeleteMessage
{
    public function __construct(
        public Ulid $id,
    ) {
    }
}
