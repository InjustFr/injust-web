<?php

declare(strict_types=1);

namespace App\Links\Application\EditBioLink;

use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\SocialNetwork;
use Symfony\Component\Uid\Ulid;

final readonly class EditBioLink
{
    public function __construct(
        public Ulid $id,
        public LocalizedText $label,
        public string $url,
        public ?SocialNetwork $icon,
        public bool $highlighted,
        public bool $visible,
    ) {
    }
}
