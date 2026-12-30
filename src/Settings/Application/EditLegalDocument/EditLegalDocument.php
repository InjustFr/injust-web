<?php

declare(strict_types=1);

namespace App\Settings\Application\EditLegalDocument;

use App\Settings\Domain\LegalKind;
use App\Shared\Domain\LocalizedText;

final readonly class EditLegalDocument
{
    public function __construct(
        public LegalKind $kind,
        public LocalizedText $body,
    ) {
    }
}
