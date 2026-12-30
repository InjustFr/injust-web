<?php

declare(strict_types=1);

namespace App\Music\Application\UploadPortrait;

use App\Music\Application\MusicTextView;
use App\Music\Domain\MusicTextRepository;
use App\Shared\Application\ImageResizer;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class UploadPortraitHandler
{
    public function __construct(
        private MusicTextRepository $texts,
        private ImageResizer $resizer,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(UploadPortrait $command): MusicTextView
    {
        $image = $this->images->store($this->resizer->resize($command->path));
        $text = $this->texts->current();
        $previous = $text->usePortrait($image);
        $this->texts->save($text);
        $this->transaction->commit();
        $this->images->discard($previous);

        return MusicTextView::of($text);
    }
}
