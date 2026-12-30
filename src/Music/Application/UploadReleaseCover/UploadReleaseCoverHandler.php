<?php

declare(strict_types=1);

namespace App\Music\Application\UploadReleaseCover;

use App\Music\Application\ReleaseView;
use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\ImageResizer;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class UploadReleaseCoverHandler
{
    public function __construct(
        private ReleaseRepository $releases,
        private ImageResizer $resizer,
        private Images $images,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(UploadReleaseCover $command): ReleaseView
    {
        $release = $this->releases->get($command->id);
        $image = $this->images->store($this->resizer->resize($command->path));
        $previous = $release->useCover($image);
        $this->transaction->commit();
        $this->images->discard($previous);

        return ReleaseView::of($release, $this->clock->now());
    }
}
