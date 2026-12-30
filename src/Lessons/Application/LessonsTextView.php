<?php

declare(strict_types=1);

namespace App\Lessons\Application;

use App\Lessons\Domain\LessonsPage;
use App\Shared\Domain\LocalizedText;

final readonly class LessonsTextView
{
    private function __construct(
        public LocalizedText $intro,
        public LocalizedText $faq,
    ) {
    }

    public static function of(LessonsPage $page): self
    {
        return new self($page->intro(), $page->faq());
    }
}
