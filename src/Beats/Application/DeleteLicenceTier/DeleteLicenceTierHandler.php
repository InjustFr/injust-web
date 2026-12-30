<?php

declare(strict_types=1);

namespace App\Beats\Application\DeleteLicenceTier;

use App\Beats\Domain\LicenceTierRepository;
use App\Shared\Application\Transaction;

final readonly class DeleteLicenceTierHandler
{
    public function __construct(
        private LicenceTierRepository $tiers,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(DeleteLicenceTier $command): void
    {
        $this->tiers->remove($this->tiers->get($command->id));
        $this->transaction->commit();
    }
}
