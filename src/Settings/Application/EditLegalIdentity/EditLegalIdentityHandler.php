<?php

declare(strict_types=1);

namespace App\Settings\Application\EditLegalIdentity;

use App\Settings\Application\SettingsView;
use App\Settings\Domain\LegalIdentity;
use App\Settings\Domain\SettingsRepository;
use App\Shared\Application\Transaction;

final readonly class EditLegalIdentityHandler
{
    public function __construct(
        private SettingsRepository $settings,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditLegalIdentity $command): SettingsView
    {
        $settings = $this->settings->current();
        $settings->editLegalIdentity(new LegalIdentity(
            $command->name,
            $command->businessForm,
            $command->siren,
            $command->address,
            $command->email,
            $command->phone,
            $command->publicationDirector,
            $command->mediatorName,
            $command->mediatorUrl,
            $command->hostName,
            $command->hostAddress,
            $command->hostPhone,
            $command->vatNumber,
        ));
        $this->settings->save($settings);
        $this->transaction->commit();

        return SettingsView::of($settings);
    }
}
