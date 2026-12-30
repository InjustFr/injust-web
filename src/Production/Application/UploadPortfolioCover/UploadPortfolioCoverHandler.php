<?php

declare(strict_types=1);

namespace App\Production\Application\UploadPortfolioCover;

use App\Production\Application\PortfolioItemView;
use App\Production\Domain\PortfolioItemRepository;
use App\Shared\Application\ImageResizer;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class UploadPortfolioCoverHandler
{
    public function __construct(
        private PortfolioItemRepository $portfolio,
        private ImageResizer $resizer,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(UploadPortfolioCover $command): PortfolioItemView
    {
        $item = $this->portfolio->get($command->id);
        $image = $this->images->store($this->resizer->resize($command->path));
        $previous = $item->useCover($image);
        $this->transaction->commit();
        $this->images->discard($previous);

        return PortfolioItemView::of($item);
    }
}
