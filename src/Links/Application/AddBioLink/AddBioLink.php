<?php

declare(strict_types=1);

namespace App\Links\Application\AddBioLink;

use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\SocialNetwork;

final readonly class AddBioLink
{
    public function __construct(
        public LocalizedText $label,
        public string $url,
        public ?SocialNetwork $icon,
        public bool $highlighted,
        public bool $visible,
    ) {
    }
}
