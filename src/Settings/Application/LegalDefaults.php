<?php

declare(strict_types=1);

namespace App\Settings\Application;

use App\Settings\Domain\LegalKind;
use App\Shared\Domain\LocalizedText;

interface LegalDefaults
{
    public function body(LegalKind $kind): LocalizedText;
}
