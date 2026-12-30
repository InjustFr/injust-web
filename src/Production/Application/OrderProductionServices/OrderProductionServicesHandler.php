<?php

declare(strict_types=1);

namespace App\Production\Application\OrderProductionServices;

use App\Production\Application\ProductionServiceView;
use App\Production\Domain\ProductionServiceRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class OrderProductionServicesHandler
{
    public function __construct(
        private ProductionServiceRepository $services,
        private Transaction $transaction,
    ) {
    }

    /** @return list<ProductionServiceView> */
    public function __invoke(OrderProductionServices $command): array
    {
        Positions::apply($command->ids, $this->services->all());
        $this->transaction->commit();

        return array_map(ProductionServiceView::of(...), $this->services->all());
    }
}
