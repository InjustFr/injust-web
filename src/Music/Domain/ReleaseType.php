<?php

declare(strict_types=1);

namespace App\Music\Domain;

enum ReleaseType: string
{
    case Single = 'single';
    case Ep = 'ep';
    case Album = 'album';
}
