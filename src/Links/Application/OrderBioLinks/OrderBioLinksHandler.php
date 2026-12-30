<?php

declare(strict_types=1);

namespace App\Links\Application\OrderBioLinks;

use App\Links\Application\BioLinkView;
use App\Links\Domain\BioLinkRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class OrderBioLinksHandler
{
    public function __construct(
        private BioLinkRepository $links,
        private Transaction $transaction,
    ) {
    }

    /** @return list<BioLinkView> */
    public function __invoke(OrderBioLinks $command): array
    {
        Positions::apply($command->ids, $this->links->all());
        $this->transaction->commit();

        return array_map(BioLinkView::of(...), $this->links->all());
    }
}
