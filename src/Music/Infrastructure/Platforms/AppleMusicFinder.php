<?php

declare(strict_types=1);

namespace App\Music\Infrastructure\Platforms;

use App\Music\Application\FinderResult;
use App\Music\Application\PlatformFinder;
use App\Music\Application\ReleaseLookup;
use App\Music\Domain\Platform;
use Symfony\Component\DependencyInjection\Attribute\AsTaggedItem;

#[AsTaggedItem(priority: 30)]
final readonly class AppleMusicFinder implements PlatformFinder
{
    private const string URL = 'https://itunes.apple.com/lookup';
    private const string ALBUM = 'https://music.apple.com/album/';

    public function __construct(private PlatformApi $api)
    {
    }

    public function platform(): Platform
    {
        return Platform::AppleMusic;
    }

    public function configured(): bool
    {
        return true;
    }

    public function find(ReleaseLookup $release): FinderResult
    {
        $answer = $this->api->json('GET', self::URL, ['query' => ['upc' => $release->upc, 'entity' => 'album']]);
        $results = $answer['results'] ?? null;
        if (!\is_array($results)) {
            throw new \UnexpectedValueException('Apple answered without results.');
        }
        if ([] === $results) {
            return FinderResult::notFound();
        }
        $id = PlatformApi::at($answer, 'results.0.collectionId');

        return \is_int($id) ? FinderResult::found(self::ALBUM.$id) : throw new \UnexpectedValueException('Apple answered an album without collectionId.');
    }
}
