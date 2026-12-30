<?php

declare(strict_types=1);

namespace App\Production\Application\AddPortfolioItem;

use App\Production\Application\PortfolioItemView;
use App\Production\Domain\PortfolioItem;
use App\Production\Domain\PortfolioItemRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class AddPortfolioItemHandler
{
    public function __construct(
        private PortfolioItemRepository $portfolio,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddPortfolioItem $command): PortfolioItemView
    {
        $item = PortfolioItem::add($command->details, Positions::next($this->portfolio->all()));
        $this->portfolio->add($item);
        $this->transaction->commit();

        return PortfolioItemView::of($item);
    }
}
