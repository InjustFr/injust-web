<?php

declare(strict_types=1);

namespace App\Production\Application\RemovePortfolioCover;

use App\Production\Application\PortfolioItemView;
use App\Production\Domain\PortfolioItemRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class RemovePortfolioCoverHandler
{
    public function __construct(
        private PortfolioItemRepository $portfolio,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RemovePortfolioCover $command): PortfolioItemView
    {
        $item = $this->portfolio->get($command->id);
        $previous = $item->removeCover();
        $this->transaction->commit();
        $this->images->discard($previous);

        return PortfolioItemView::of($item);
    }
}
