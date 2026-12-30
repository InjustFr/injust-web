<?php

declare(strict_types=1);

namespace App\Settings\Application;

use App\Settings\Domain\LegalKind;

interface SettingsQueries
{
    public function current(): SettingsView;

    public function legalDocument(LegalKind $kind): LegalDocumentView;

    /** @return list<LegalDocumentView> */
    public function legalDocuments(): array;
}
