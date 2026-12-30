<?php

declare(strict_types=1);

namespace App\Tests\Functional\Music\Presentation\Web\Listen;

use App\Music\Application\AddRelease\AddRelease;
use App\Music\Application\AddRelease\AddReleaseHandler;
use App\Music\Application\RefreshReleaseLinks\RefreshReleaseLinks;
use App\Music\Application\RefreshReleaseLinks\RefreshReleaseLinksHandler;
use App\Music\Domain\PlatformLink;
use App\Music\Domain\ReleaseDetails;
use App\Music\Domain\ReleaseType;
use App\Shared\Domain\LocalizedText;
use Symfony\Component\Uid\Ulid;

trait ListensToReleases
{
    /** @param list<PlatformLink> $links */
    private static function release(string $title = 'White Men are the Issue', ?string $upc = null, array $links = [], string $date = '2026-06-01', ReleaseType $type = ReleaseType::Single, ?string $smartLinkUrl = null): string
    {
        return self::getContainer()->get(AddReleaseHandler::class)(new AddRelease(new ReleaseDetails($title, null, $type, new \DateTimeImmutable($date), new LocalizedText(), [], $links, $smartLinkUrl, null, $upc)))->id;
    }

    private static function refresh(string $id): void
    {
        self::getContainer()->get(RefreshReleaseLinksHandler::class)(new RefreshReleaseLinks(Ulid::fromString($id)));
    }
}
