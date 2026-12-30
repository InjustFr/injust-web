<?php

declare(strict_types=1);

namespace App\Beats\Application;

use App\Shared\Domain\LocalizedText;

final readonly class BeatsPageView
{
    /**
     * @param list<BeatView>        $beats
     * @param list<LicenceTierView> $tiers
     */
    public function __construct(
        public LocalizedText $intro,
        public LocalizedText $faq,
        public array $beats,
        public array $tiers,
    ) {
    }
}
