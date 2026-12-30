<?php

declare(strict_types=1);

namespace App\Lessons\Application\EditLessonsPage;

use App\Shared\Domain\LocalizedText;

final readonly class EditLessonsPage
{
    public function __construct(
        public LocalizedText $intro,
        public LocalizedText $faq,
    ) {
    }
}
