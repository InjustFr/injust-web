<?php

declare(strict_types=1);

namespace App\Tests\Functional\Persistence\Music;

use App\Application\Music\FinderResult;
use App\Application\Music\PlatformFinder;
use App\Application\Music\RefreshReleaseLinks\RefreshReleaseLinks;
use App\Application\Music\RefreshReleaseLinks\RefreshReleaseLinksHandler;
use App\Domain\Music\Platform;
use App\Domain\Music\PlatformLink;
use App\Domain\Music\Release;
use App\Domain\Music\ReleaseDetails;
use App\Domain\Music\ReleaseType;
use App\Domain\Shared\Exception\NotFound;
use App\Domain\Shared\LocalizedText;
use App\Infrastructure\Persistence\Doctrine\DoctrineTransaction;
use App\Infrastructure\Persistence\Doctrine\Music\DoctrineReleaseRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\NullLogger;
use Symfony\Bridge\Doctrine\Types\UlidType;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Clock\MockClock;

final class RefreshReleaseLinksPersistenceTest extends KernelTestCase
{
    private EntityManagerInterface $entityManager;

    private Release $release;

    protected function setUp(): void
    {
        $this->entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $this->release = Release::draft(new ReleaseDetails('White Men are the Issue', null, ReleaseType::Single, new \DateTimeImmutable('2026-06-01'), new LocalizedText(), [], [], null, null, '701518909440'), 0);
        $this->entityManager->persist($this->release);
        $this->entityManager->flush();
    }

    public function testALinkTypedWhileThePlatformsAnswerIsKept(): void
    {
        $this->refreshWhile(['links' => [['platform' => 'bandcamp', 'url' => 'https://injust.bandcamp.com/track/typed', 'source' => 'manual']]]);

        self::assertSame(['bandcamp', 'spotify'], $this->storedPlatforms());
    }

    public function testLinksFoundForAUpcChangedMeanwhileAreLeftOut(): void
    {
        $this->refreshWhile(['upc' => '012345678905']);

        self::assertSame([], $this->storedPlatforms());
        self::assertNull($this->stored()->linksCheckedAt());
    }

    public function testAReleaseDeletedBeforeItIsLockedIsNotFound(): void
    {
        $this->entityManager->getConnection()->delete('music_release', ['id' => $this->release->id()], ['id' => UlidType::NAME]);

        $this->expectException(NotFound::class);

        new DoctrineTransaction($this->entityManager)->atomically(fn (): Release => new DoctrineReleaseRepository($this->entityManager)->lock($this->release->id()));
    }

    /** @param array<string, mixed> $edit */
    private function refreshWhile(array $edit): void
    {
        $finder = self::createStub(PlatformFinder::class);
        $finder->method('platform')->willReturn(Platform::Spotify);
        $finder->method('configured')->willReturn(true);
        $finder->method('find')->willReturnCallback(function () use ($edit): FinderResult {
            $this->entityManager->getConnection()->update('music_release', $edit, ['id' => $this->release->id()], ['id' => UlidType::NAME] + (isset($edit['links']) ? ['links' => 'json'] : []));

            return FinderResult::found('https://open.spotify.com/album/x');
        });

        new RefreshReleaseLinksHandler(new DoctrineReleaseRepository($this->entityManager), [$finder], new MockClock('2026-11-10 09:00:00 UTC'), new NullLogger(), new DoctrineTransaction($this->entityManager))(new RefreshReleaseLinks($this->release->id()));
    }

    /** @return list<string> */
    private function storedPlatforms(): array
    {
        return array_map(static fn (PlatformLink $link): string => $link->platform->value, $this->stored()->links());
    }

    private function stored(): Release
    {
        $this->entityManager->clear();

        return new DoctrineReleaseRepository($this->entityManager)->get($this->release->id());
    }
}
