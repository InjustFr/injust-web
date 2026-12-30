<?php

declare(strict_types=1);

namespace App\Beats\Application\AddLicenceTier;

use App\Beats\Application\LicenceTierView;
use App\Beats\Domain\Exception\OneExclusiveTier;
use App\Beats\Domain\LicenceTier;
use App\Beats\Domain\LicenceTierRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class AddLicenceTierHandler
{
    public function __construct(
        private LicenceTierRepository $tiers,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddLicenceTier $command): LicenceTierView
    {
        if ($command->details->exclusive && $this->tiers->exclusiveTaken(null)) {
            throw new OneExclusiveTier();
        }
        $tier = LicenceTier::add($command->details, Positions::next($this->tiers->all()));
        $this->tiers->add($tier);
        $this->transaction->commit();

        return LicenceTierView::of($tier);
    }
}
