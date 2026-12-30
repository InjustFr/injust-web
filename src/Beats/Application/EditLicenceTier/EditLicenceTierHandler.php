<?php

declare(strict_types=1);

namespace App\Beats\Application\EditLicenceTier;

use App\Beats\Application\LicenceTierView;
use App\Beats\Domain\Exception\OneExclusiveTier;
use App\Beats\Domain\LicenceTierRepository;
use App\Shared\Application\Transaction;

final readonly class EditLicenceTierHandler
{
    public function __construct(
        private LicenceTierRepository $tiers,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditLicenceTier $command): LicenceTierView
    {
        $tier = $this->tiers->get($command->id);
        if ($command->details->exclusive && $this->tiers->exclusiveTaken($command->id)) {
            throw new OneExclusiveTier();
        }
        $tier->edit($command->details);
        $this->transaction->commit();

        return LicenceTierView::of($tier);
    }
}
