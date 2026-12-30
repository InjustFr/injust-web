<?php

declare(strict_types=1);

namespace App\Production\Application\EditPortfolioItem;

use App\Production\Application\PortfolioItemView;
use App\Production\Domain\PortfolioItemRepository;
use App\Shared\Application\Transaction;

final readonly class EditPortfolioItemHandler
{
    public function __construct(
        private PortfolioItemRepository $portfolio,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditPortfolioItem $command): PortfolioItemView
    {
        $item = $this->portfolio->get($command->id);
        $item->edit($command->details);
        $this->transaction->commit();

        return PortfolioItemView::of($item);
    }
}
