<?php

declare(strict_types=1);

namespace App\Settings\Application\SwitchOnlineCheckout;

final readonly class SwitchOnlineCheckout
{
    public function __construct(public bool $enabled)
    {
    }
}
