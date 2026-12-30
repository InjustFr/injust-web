<?php

declare(strict_types=1);

namespace App\Music\Domain;

use App\Shared\Domain\HttpsUrl;

final readonly class FoundLink
{
    public ?string $url;

    public function __construct(public Platform $platform, ?string $url, public LinkSource $source = LinkSource::Auto)
    {
        $this->url = null === $url ? null : HttpsUrl::of($url);
    }
}
