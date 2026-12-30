<?php

declare(strict_types=1);

namespace App\Music\Domain;

use App\Shared\Domain\HttpsUrl;

final readonly class PlatformLink
{
    public Platform $platform;
    public string $url;

    public function __construct(Platform $platform, string $url, public LinkSource $source = LinkSource::Manual)
    {
        $this->platform = $platform;
        $this->url = HttpsUrl::of($url);
    }
}
