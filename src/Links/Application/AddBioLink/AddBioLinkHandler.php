<?php

declare(strict_types=1);

namespace App\Links\Application\AddBioLink;

use App\Links\Application\BioLinkView;
use App\Links\Domain\BioLink;
use App\Links\Domain\BioLinkRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class AddBioLinkHandler
{
    public function __construct(
        private BioLinkRepository $links,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddBioLink $command): BioLinkView
    {
        $link = BioLink::add($command->label, $command->url, $command->icon, $command->highlighted, $command->visible, Positions::next($this->links->all()));
        $this->links->add($link);
        $this->transaction->commit();

        return BioLinkView::of($link);
    }
}
