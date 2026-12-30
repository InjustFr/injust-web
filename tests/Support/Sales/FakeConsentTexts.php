<?php

declare(strict_types=1);

namespace App\Tests\Support\Sales;

use App\Sales\Application\ConsentTexts;
use App\Sales\Domain\ConsentKind;

final class FakeConsentTexts implements ConsentTexts
{
    public function text(ConsentKind $kind, string $locale, int $version): string
    {
        return $locale.':'.$kind->value.':v'.$version;
    }
}
