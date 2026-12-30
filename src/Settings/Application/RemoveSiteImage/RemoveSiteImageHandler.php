<?php

declare(strict_types=1);

namespace App\Settings\Application\RemoveSiteImage;

use App\Settings\Application\SettingsView;
use App\Settings\Domain\SettingsRepository;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class RemoveSiteImageHandler
{
    public function __construct(
        private SettingsRepository $settings,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(RemoveSiteImage $command): SettingsView
    {
        $settings = $this->settings->current();
        $previous = $settings->removeImage($command->slot);
        $this->transaction->commit();
        $this->images->discard($previous);

        return SettingsView::of($settings);
    }
}
