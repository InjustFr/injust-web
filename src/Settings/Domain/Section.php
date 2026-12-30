<?php

declare(strict_types=1);

namespace App\Settings\Domain;

enum Section: string
{
    case Lessons = 'lessons';
    case Production = 'production';
    case Beats = 'beats';
}
