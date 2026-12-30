<?php

declare(strict_types=1);

namespace App\Sales\Application;

use App\Sales\Domain\ConsentKind;

interface ConsentTexts
{
    public function text(ConsentKind $kind, string $locale, int $version): string;
}
