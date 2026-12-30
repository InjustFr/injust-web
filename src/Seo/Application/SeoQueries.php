<?php

declare(strict_types=1);

namespace App\Seo\Application;

use App\Seo\Domain\PageKey;

interface SeoQueries
{
    public function page(PageKey $key): PageSeoView;

    /** @return list<PageSeoView> */
    public function all(): array;
}
