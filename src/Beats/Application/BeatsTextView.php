<?php

declare(strict_types=1);

namespace App\Beats\Application;

use App\Beats\Domain\BeatsPage;
use App\Shared\Domain\LocalizedText;

final readonly class BeatsTextView
{
    private function __construct(
        public LocalizedText $intro,
        public LocalizedText $faq,
    ) {
    }

    public static function of(BeatsPage $page): self
    {
        return new self($page->intro(), $page->faq());
    }
}
