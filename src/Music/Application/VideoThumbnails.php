<?php

declare(strict_types=1);

namespace App\Music\Application;

use App\Music\Domain\YoutubeId;
use App\Shared\Application\ResizedImage;

interface VideoThumbnails
{
    public function fetch(YoutubeId $id): ?ResizedImage;
}
