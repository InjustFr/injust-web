<?php

declare(strict_types=1);

namespace App\Settings\Application\SwitchOnlineCheckout;

use App\Settings\Application\SettingsView;
use App\Settings\Domain\SettingsRepository;
use App\Shared\Application\Transaction;

final readonly class SwitchOnlineCheckoutHandler
{
    public function __construct(
        private SettingsRepository $settings,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(SwitchOnlineCheckout $command): SettingsView
    {
        $settings = $this->settings->current();
        $command->enabled ? $settings->enableOnlineCheckout() : $settings->disableOnlineCheckout();
        $this->settings->save($settings);
        $this->transaction->commit();

        return SettingsView::of($settings);
    }
}
