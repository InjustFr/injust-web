<?php

declare(strict_types=1);

namespace App\Music\Application\AddSocialLink;

use App\Music\Application\SocialLinkView;
use App\Music\Domain\SocialLink;
use App\Music\Domain\SocialLinkRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class AddSocialLinkHandler
{
    public function __construct(
        private SocialLinkRepository $links,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddSocialLink $command): SocialLinkView
    {
        $link = SocialLink::add($command->network, $command->url, $command->label, Positions::next($this->links->all()));
        $this->links->add($link);
        $this->transaction->commit();

        return SocialLinkView::of($link);
    }
}
