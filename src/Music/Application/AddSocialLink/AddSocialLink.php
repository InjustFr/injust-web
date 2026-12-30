<?php

declare(strict_types=1);

namespace App\Music\Application\AddSocialLink;

use App\Shared\Domain\SocialNetwork;

final readonly class AddSocialLink
{
    public function __construct(
        public SocialNetwork $network,
        public string $url,
        public ?string $label,
    ) {
    }
}
