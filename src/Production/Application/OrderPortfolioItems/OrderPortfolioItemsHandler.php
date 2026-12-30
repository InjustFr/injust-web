<?php

declare(strict_types=1);

namespace App\Production\Application\OrderPortfolioItems;

use App\Production\Application\PortfolioItemView;
use App\Production\Domain\PortfolioItemRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class OrderPortfolioItemsHandler
{
    public function __construct(
        private PortfolioItemRepository $portfolio,
        private Transaction $transaction,
    ) {
    }

    /** @return list<PortfolioItemView> */
    public function __invoke(OrderPortfolioItems $command): array
    {
        Positions::apply($command->ids, $this->portfolio->all());
        $this->transaction->commit();

        return array_map(PortfolioItemView::of(...), $this->portfolio->all());
    }
}
