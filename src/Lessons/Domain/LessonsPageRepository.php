<?php

declare(strict_types=1);

namespace App\Lessons\Domain;

interface LessonsPageRepository
{
    public function current(): LessonsPage;

    public function save(LessonsPage $page): void;
}
