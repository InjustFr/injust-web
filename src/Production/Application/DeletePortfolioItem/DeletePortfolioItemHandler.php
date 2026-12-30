<?php

declare(strict_types=1);

namespace App\Production\Application\DeletePortfolioItem;

use App\Production\Domain\PortfolioItemRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class DeletePortfolioItemHandler
{
    public function __construct(
        private PortfolioItemRepository $portfolio,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(DeletePortfolioItem $command): void
    {
        $item = $this->portfolio->get($command->id);
        $this->portfolio->remove($item);
        $this->transaction->commit();
        $this->images->discard($item->cover());
    }
}
