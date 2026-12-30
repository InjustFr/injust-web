<?php

declare(strict_types=1);

namespace App\Music\Domain;

enum LinkSource: string
{
    case Manual = 'manual';
    case Auto = 'auto';
    case Search = 'search';
}
