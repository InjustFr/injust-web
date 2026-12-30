<?php

declare(strict_types=1);

namespace App\Settings\Application\EditGeneralSettings;

use App\Settings\Application\SettingsView;
use App\Settings\Domain\SettingsRepository;
use App\Shared\Application\Transaction;

final readonly class EditGeneralSettingsHandler
{
    public function __construct(
        private SettingsRepository $settings,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditGeneralSettings $command): SettingsView
    {
        $settings = $this->settings->current();
        $settings->editGeneral($command->contactEmail, $command->bookingUrl, $command->vatMentions, $command->seoTitle, $command->seoDescription, $command->searchIndexing, $command->googleSiteVerification);
        $this->settings->save($settings);
        $this->transaction->commit();

        return SettingsView::of($settings);
    }
}
