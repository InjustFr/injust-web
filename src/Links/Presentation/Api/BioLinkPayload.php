<?php

declare(strict_types=1);

namespace App\Links\Presentation\Api;

use App\Links\Domain\BioLink;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\SocialNetwork;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class BioLinkPayload
{
    public function __construct(
        public LocalizedText $label = new LocalizedText(),
        #[Assert\Length(max: BioLink::MAX_URL)]
        public string $url = '',
        public ?SocialNetwork $icon = null,
        public bool $highlighted = false,
        public bool $visible = true,
    ) {
    }
}
