<?php

declare(strict_types=1);

namespace App\Production\Application\EditProductionPage;

use App\Shared\Domain\LocalizedText;

final readonly class EditProductionPage
{
    public function __construct(
        public LocalizedText $intro,
        public LocalizedText $process,
        public LocalizedText $faq,
    ) {
    }
}
