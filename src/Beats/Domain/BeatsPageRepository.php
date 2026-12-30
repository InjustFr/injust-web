<?php

declare(strict_types=1);

namespace App\Beats\Domain;

interface BeatsPageRepository
{
    public function current(): BeatsPage;

    public function save(BeatsPage $page): void;
}
