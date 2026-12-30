<?php

declare(strict_types=1);

namespace App\Production\Application\EditProductionService;

use App\Production\Application\ProductionServiceView;
use App\Production\Domain\ProductionServiceRepository;
use App\Shared\Application\Transaction;

final readonly class EditProductionServiceHandler
{
    public function __construct(
        private ProductionServiceRepository $services,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditProductionService $command): ProductionServiceView
    {
        $service = $this->services->get($command->id);
        $service->edit($command->details);
        $this->transaction->commit();

        return ProductionServiceView::of($service);
    }
}
