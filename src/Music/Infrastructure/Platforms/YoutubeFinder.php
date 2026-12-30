<?php

declare(strict_types=1);

namespace App\Music\Infrastructure\Platforms;

use App\Music\Application\FinderResult;
use App\Music\Application\PlatformFinder;
use App\Music\Application\ReleaseLookup;
use App\Music\Domain\LinkSource;
use App\Music\Domain\Platform;
use App\Music\Domain\ReleaseType;

final readonly class YoutubeFinder implements PlatformFinder
{
    private const string MUSIC = 'https://music.youtube.com/watch?v=';
    private const string VIDEO = 'https://www.youtube.com/watch?v=';
    private const string PLAYLIST = 'https://www.youtube.com/playlist?list=';

    public function __construct(private YoutubeTracks $tracks, private Platform $platform)
    {
    }

    public function platform(): Platform
    {
        return $this->platform;
    }

    public function configured(): bool
    {
        return $this->tracks->configured();
    }

    public function find(ReleaseLookup $release): FinderResult
    {
        $id = $this->tracks->trackOf($release);
        if (null === $id) {
            return FinderResult::notFound();
        }

        if (Platform::YoutubeMusic === $this->platform) {
            return FinderResult::found(self::MUSIC.$id, LinkSource::Search);
        }
        $album = ReleaseType::Single === $release->type ? null : $this->tracks->albumOf($id);

        return FinderResult::found(null === $album ? self::VIDEO.$id : self::PLAYLIST.$album, LinkSource::Search);
    }
}
