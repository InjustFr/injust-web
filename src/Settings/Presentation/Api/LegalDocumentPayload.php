<?php

declare(strict_types=1);

namespace App\Settings\Presentation\Api;

use App\Shared\Domain\LocalizedText;

final readonly class LegalDocumentPayload
{
    public function __construct(public LocalizedText $body = new LocalizedText())
    {
    }
}
