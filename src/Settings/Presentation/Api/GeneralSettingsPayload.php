<?php

declare(strict_types=1);

namespace App\Settings\Presentation\Api;

use App\Settings\Domain\Settings;
use App\Shared\Domain\LocalizedText;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class GeneralSettingsPayload
{
    public function __construct(
        #[Assert\Email]
        #[Assert\Length(max: Settings::MAX_TEXT)]
        public string $contactEmail = '',
        #[Assert\Length(max: Settings::MAX_TEXT)]
        public ?string $bookingUrl = null,
        #[Assert\Valid]
        public VatMentionsPayload $vatMentions = new VatMentionsPayload(),
        public LocalizedText $seoTitle = new LocalizedText(),
        public LocalizedText $seoDescription = new LocalizedText(),
        public bool $searchIndexing = false,
        public string $googleSiteVerification = '',
    ) {
    }
}
