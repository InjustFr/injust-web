<?php

declare(strict_types=1);

namespace App\Production\Domain;

enum Pricing: string
{
    case Fixed = 'fixed';
    case Quote = 'quote';
}
