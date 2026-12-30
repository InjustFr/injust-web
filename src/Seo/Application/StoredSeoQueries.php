<?php

declare(strict_types=1);

namespace App\Seo\Application;

use App\Seo\Domain\PageKey;
use App\Seo\Domain\PageSeoRepository;

final readonly class StoredSeoQueries implements SeoQueries
{
    public function __construct(private PageSeoRepository $pages)
    {
    }

    public function page(PageKey $key): PageSeoView
    {
        return PageSeoView::of($this->pages->get($key));
    }

    public function all(): array
    {
        return array_map($this->page(...), PageKey::cases());
    }
}
