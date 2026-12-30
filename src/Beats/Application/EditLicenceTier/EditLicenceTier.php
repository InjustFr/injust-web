<?php

declare(strict_types=1);

namespace App\Beats\Application\EditLicenceTier;

use App\Beats\Domain\LicenceTierDetails;
use Symfony\Component\Uid\Ulid;

final readonly class EditLicenceTier
{
    public function __construct(
        public Ulid $id,
        public LicenceTierDetails $details,
    ) {
    }
}
