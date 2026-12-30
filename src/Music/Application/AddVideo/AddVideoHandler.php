<?php

declare(strict_types=1);

namespace App\Music\Application\AddVideo;

use App\Music\Application\VideoThumbnails;
use App\Music\Application\VideoView;
use App\Music\Domain\Video;
use App\Music\Domain\VideoRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class AddVideoHandler
{
    public function __construct(
        private VideoRepository $videos,
        private VideoThumbnails $thumbnails,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddVideo $command): VideoView
    {
        $video = Video::add($command->youtubeId, $command->title, $this->thumbnail($command), Positions::next($this->videos->all()));
        $this->videos->add($video);
        $this->transaction->commit();

        return VideoView::of($video);
    }

    private function thumbnail(AddVideo $command): ?string
    {
        $image = $this->thumbnails->fetch($command->youtubeId);

        return null === $image ? null : $this->images->store($image);
    }
}
