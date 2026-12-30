<?php

declare(strict_types=1);

namespace App\Links\Application\CountBioLinkClick;

use App\Links\Domain\BioLinkRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Exception\NotFound;

final readonly class CountBioLinkClickHandler
{
    public function __construct(
        private BioLinkRepository $links,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(CountBioLinkClick $command): string
    {
        $url = $this->links->countClick($command->id) ?? throw new NotFound('bio_link', $command->id->toBase32());
        $this->transaction->commit();

        return $url;
    }
}
