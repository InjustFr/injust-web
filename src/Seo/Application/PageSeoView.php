<?php

declare(strict_types=1);

namespace App\Seo\Application;

use App\Seo\Domain\PageSeo;
use App\Shared\Domain\LocalizedText;

final readonly class PageSeoView
{
    private function __construct(
        public string $key,
        public LocalizedText $title,
        public LocalizedText $description,
        public ?string $image,
    ) {
    }

    public static function of(PageSeo $page): self
    {
        return new self($page->key()->value, $page->title(), $page->description(), $page->image());
    }
}
