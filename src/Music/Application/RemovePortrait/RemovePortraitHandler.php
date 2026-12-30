<?php

declare(strict_types=1);

namespace App\Music\Application\RemovePortrait;

use App\Music\Application\MusicTextView;
use App\Music\Domain\MusicTextRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class RemovePortraitHandler
{
    public function __construct(
        private MusicTextRepository $texts,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RemovePortrait $command): MusicTextView
    {
        $text = $this->texts->current();
        $previous = $text->removePortrait();
        $this->transaction->commit();
        $this->images->discard($previous);

        return MusicTextView::of($text);
    }
}
