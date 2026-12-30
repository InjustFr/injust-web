<?php

declare(strict_types=1);

namespace App\Beats\Application\AddLicenceTier;

use App\Beats\Domain\LicenceTierDetails;

final readonly class AddLicenceTier
{
    public function __construct(
        public LicenceTierDetails $details,
    ) {
    }
}
