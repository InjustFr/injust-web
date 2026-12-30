<?php

declare(strict_types=1);

namespace App\Settings\Presentation\Api;

final readonly class CheckoutPayload
{
    public function __construct(public bool $enabled = false)
    {
    }
}
