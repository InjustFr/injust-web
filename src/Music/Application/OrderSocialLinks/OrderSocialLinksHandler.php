<?php

declare(strict_types=1);

namespace App\Music\Application\OrderSocialLinks;

use App\Music\Application\SocialLinkView;
use App\Music\Domain\SocialLinkRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class OrderSocialLinksHandler
{
    public function __construct(
        private SocialLinkRepository $links,
        private Transaction $transaction,
    ) {
    }

    /** @return list<SocialLinkView> */
    public function __invoke(OrderSocialLinks $command): array
    {
        Positions::apply($command->ids, $this->links->all());
        $this->transaction->commit();

        return array_map(SocialLinkView::of(...), $this->links->all());
    }
}
