<?php

declare(strict_types=1);

namespace App\Beats\Application\SellBeat;

use Symfony\Component\Uid\Ulid;

final readonly class SellBeat
{
    public function __construct(
        public Ulid $id,
        public bool $exclusive,
        public \DateTimeImmutable $soldAt,
    ) {
    }
}
