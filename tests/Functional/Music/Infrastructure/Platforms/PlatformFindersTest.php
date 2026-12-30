<?php

declare(strict_types=1);

namespace App\Tests\Functional\Music\Infrastructure\Platforms;

use App\Music\Application\MusicQueries;
use App\Music\Application\PlatformFinder;
use App\Music\Application\RefreshReleaseLinks\RefreshReleaseLinksHandler;
use App\Music\Domain\Platform;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class PlatformFindersTest extends KernelTestCase
{
    /**
     * @param class-string $service
     */
    #[DataProvider('users')]
    public function testEveryFinderReachesTheReleaseSearchInOrder(string $service): void
    {
        $user = self::getContainer()->get($service);
        $finders = new \ReflectionProperty($user, 'finders')->getValue($user);
        self::assertIsIterable($finders);

        $platforms = [];
        foreach ($finders as $finder) {
            self::assertInstanceOf(PlatformFinder::class, $finder);
            $platforms[] = $finder->platform();
        }

        self::assertSame([Platform::Spotify, Platform::AppleMusic, Platform::Deezer, Platform::Tidal, Platform::YoutubeMusic, Platform::Youtube], $platforms);
    }

    /**
     * @return iterable<string, array{class-string}>
     */
    public static function users(): iterable
    {
        yield 'refresh' => [RefreshReleaseLinksHandler::class];
        yield 'admin queries' => [MusicQueries::class];
    }
}
