<?php

declare(strict_types=1);

namespace App\Shared\Application\SetImageFocus;

use App\Shared\Application\ImageFocusView;
use App\Shared\Application\ImageStorage;
use App\Shared\Application\ResizedImage;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Exception\NotFound;
use App\Shared\Domain\ImageFocusRepository;

final readonly class SetImageFocusHandler
{
    public function __construct(
        private ImageFocusRepository $focuses,
        private ImageStorage $storage,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(SetImageFocus $command): ImageFocusView
    {
        if (null === $this->storage->path($command->image.'.'.ResizedImage::EXTENSION)) {
            throw new NotFound('image', $command->image);
        }
        $focus = $this->focuses->get($command->image);
        $focus->moveTo($command->x, $command->y);
        if ($focus->isCentered()) {
            $this->focuses->remove($focus);
        } else {
            $this->focuses->save($focus);
        }
        $this->transaction->commit();

        return ImageFocusView::of($focus);
    }
}
