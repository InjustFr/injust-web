<?php

declare(strict_types=1);

namespace App\Music\Application\OrderSocialLinks;

final readonly class OrderSocialLinks
{
    /** @param list<string> $ids */
    public function __construct(
        public array $ids,
    ) {
    }
}
