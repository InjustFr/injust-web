<?php

declare(strict_types=1);

namespace App\Production\Application\DeleteProductionService;

use App\Production\Domain\ProductionServiceRepository;
use App\Shared\Application\Transaction;

final readonly class DeleteProductionServiceHandler
{
    public function __construct(
        private ProductionServiceRepository $services,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(DeleteProductionService $command): void
    {
        $this->services->remove($this->services->get($command->id));
        $this->transaction->commit();
    }
}
