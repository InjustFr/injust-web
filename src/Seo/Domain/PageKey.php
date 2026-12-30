<?php

declare(strict_types=1);

namespace App\Seo\Domain;

enum PageKey: string
{
    case Lessons = 'lessons';
    case Production = 'production';
    case Contact = 'contact';
}
