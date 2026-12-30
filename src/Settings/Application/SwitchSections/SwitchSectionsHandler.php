<?php

declare(strict_types=1);

namespace App\Settings\Application\SwitchSections;

use App\Settings\Application\SettingsView;
use App\Settings\Domain\SettingsRepository;
use App\Shared\Application\Transaction;

final readonly class SwitchSectionsHandler
{
    public function __construct(
        private SettingsRepository $settings,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(SwitchSections $command): SettingsView
    {
        $settings = $this->settings->current();
        $settings->switchSections($command->lessons, $command->production, $command->beats);
        $this->settings->save($settings);
        $this->transaction->commit();

        return SettingsView::of($settings);
    }
}
