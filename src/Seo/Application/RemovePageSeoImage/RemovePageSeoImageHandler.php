<?php

declare(strict_types=1);

namespace App\Seo\Application\RemovePageSeoImage;

use App\Seo\Application\PageSeoView;
use App\Seo\Domain\PageSeoRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class RemovePageSeoImageHandler
{
    public function __construct(
        private PageSeoRepository $pages,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RemovePageSeoImage $command): PageSeoView
    {
        $page = $this->pages->get($command->key);
        $previous = $page->removeImage();
        $this->transaction->commit();
        $this->images->discard($previous);

        return PageSeoView::of($page);
    }
}
