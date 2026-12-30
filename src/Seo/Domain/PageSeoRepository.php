<?php

declare(strict_types=1);

namespace App\Seo\Domain;

interface PageSeoRepository
{
    public function get(PageKey $key): PageSeo;

    public function save(PageSeo $page): void;
}
