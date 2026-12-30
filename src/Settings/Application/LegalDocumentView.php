<?php

declare(strict_types=1);

namespace App\Settings\Application;

use App\Settings\Domain\LegalDocument;
use App\Settings\Domain\LegalKind;
use App\Shared\Domain\LocalizedText;

final readonly class LegalDocumentView
{
    public function __construct(
        public LegalKind $kind,
        public LocalizedText $body,
        public int $version,
        public \DateTimeImmutable $updatedAt,
    ) {
    }

    public static function of(LegalDocument $document): self
    {
        return new self($document->kind(), $document->body(), $document->version(), $document->updatedAt());
    }
}
