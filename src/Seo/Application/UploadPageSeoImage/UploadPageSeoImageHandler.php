<?php

declare(strict_types=1);

namespace App\Seo\Application\UploadPageSeoImage;

use App\Seo\Application\PageSeoView;
use App\Seo\Domain\PageSeoRepository;
use App\Shared\Application\ImageResizer;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class UploadPageSeoImageHandler
{
    public function __construct(
        private PageSeoRepository $pages,
        private ImageResizer $resizer,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(UploadPageSeoImage $command): PageSeoView
    {
        $image = $this->images->store($this->resizer->resize($command->path));

        $page = $this->pages->get($command->key);
        $previous = $page->useImage($image);
        $this->pages->save($page);
        $this->transaction->commit();
        $this->images->discard($previous);

        return PageSeoView::of($page);
    }
}
