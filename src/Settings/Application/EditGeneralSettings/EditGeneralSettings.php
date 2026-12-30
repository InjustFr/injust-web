<?php

declare(strict_types=1);

namespace App\Settings\Application\EditGeneralSettings;

use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\VatMentions;

final readonly class EditGeneralSettings
{
    public function __construct(
        public string $contactEmail,
        public ?string $bookingUrl,
        public VatMentions $vatMentions,
        public LocalizedText $seoTitle,
        public LocalizedText $seoDescription,
        public bool $searchIndexing,
        public string $googleSiteVerification,
    ) {
    }
}
