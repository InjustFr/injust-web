<?php

declare(strict_types=1);

namespace App\Production\Domain;

interface ProductionPageRepository
{
    public function current(): ProductionPage;

    public function save(ProductionPage $page): void;
}
