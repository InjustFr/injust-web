<?php

declare(strict_types=1);

namespace App\Settings\Domain;

enum SiteImage: string
{
    case Logo = 'logo';
    case Hero = 'hero';
}
