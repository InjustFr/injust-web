<?php

declare(strict_types=1);

namespace App\Production\Application\AddProductionService;

use App\Production\Application\ProductionServiceView;
use App\Production\Domain\ProductionService;
use App\Production\Domain\ProductionServiceRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Positions;

final readonly class AddProductionServiceHandler
{
    public function __construct(
        private ProductionServiceRepository $services,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(AddProductionService $command): ProductionServiceView
    {
        $service = ProductionService::add($command->details, Positions::next($this->services->all()));
        $this->services->add($service);
        $this->transaction->commit();

        return ProductionServiceView::of($service);
    }
}
