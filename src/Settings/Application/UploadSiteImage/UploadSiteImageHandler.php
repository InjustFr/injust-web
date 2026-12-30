<?php

declare(strict_types=1);

namespace App\Settings\Application\UploadSiteImage;

use App\Settings\Application\SettingsView;
use App\Settings\Domain\SettingsRepository;
use App\Settings\Domain\SiteImage;
use App\Shared\Application\ImageResizer;
use App\Shared\Application\Images;
use App\Shared\Application\Transaction;

final readonly class UploadSiteImageHandler
{
    private const int HERO_SIDE = 3200;

    private const array HERO_VARIANT_SIDES = [800, 1600];

    public function __construct(
        private SettingsRepository $settings,
        private ImageResizer $resizer,
        private Images $images,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(UploadSiteImage $command): SettingsView
    {
        $image = SiteImage::Hero === $command->slot ? $this->storeHero($command->path) : $this->images->store($this->resizer->resize($command->path));

        $settings = $this->settings->current();
        $previous = $settings->useImage($command->slot, $image);
        $this->settings->save($settings);
        $this->transaction->commit();
        $this->images->discard($previous);

        return SettingsView::of($settings);
    }

    private function storeHero(string $path): string
    {
        $hero = $this->resizer->resize($path, self::HERO_SIDE);
        $variants = [];
        foreach (self::HERO_VARIANT_SIDES as $side) {
            $variant = $this->resizer->resize($path, $side);
            if ($variant->width < $hero->width) {
                $variants[] = $variant;
            }
        }

        return $this->images->store($hero, ...$variants);
    }
}
