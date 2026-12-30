<?php

declare(strict_types=1);

namespace App\Music\Application\EditSocialLink;

use App\Shared\Domain\SocialNetwork;
use Symfony\Component\Uid\Ulid;

final readonly class EditSocialLink
{
    public function __construct(
        public Ulid $id,
        public SocialNetwork $network,
        public string $url,
        public ?string $label,
    ) {
    }
}
