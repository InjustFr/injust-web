<?php

declare(strict_types=1);

namespace App\Beats\Application\EditBeatsPage;

use App\Shared\Domain\LocalizedText;

final readonly class EditBeatsPage
{
    public function __construct(
        public LocalizedText $intro,
        public LocalizedText $faq,
    ) {
    }
}
