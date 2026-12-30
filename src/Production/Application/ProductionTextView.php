<?php

declare(strict_types=1);

namespace App\Production\Application;

use App\Production\Domain\ProductionPage;
use App\Shared\Domain\LocalizedText;

final readonly class ProductionTextView
{
    private function __construct(
        public LocalizedText $intro,
        public LocalizedText $process,
        public LocalizedText $faq,
    ) {
    }

    public static function of(ProductionPage $page): self
    {
        return new self($page->intro(), $page->process(), $page->faq());
    }
}
