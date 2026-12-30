<?php

declare(strict_types=1);

namespace App\Beats\Application\OrderLicenceTiers;

use App\Beats\Application\LicenceTierView;
use App\Beats\Domain\LicenceTierRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class OrderLicenceTiersHandler
{
    public function __construct(
        private LicenceTierRepository $tiers,
        private Transaction $transaction,
    ) {
    }

    /** @return list<LicenceTierView> */
    public function __invoke(OrderLicenceTiers $command): array
    {
        Positions::apply($command->ids, $this->tiers->all());
        $this->transaction->commit();

        return array_map(LicenceTierView::of(...), $this->tiers->all());
    }
}
