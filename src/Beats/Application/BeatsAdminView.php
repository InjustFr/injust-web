<?php

declare(strict_types=1);

namespace App\Beats\Application;

final readonly class BeatsAdminView
{
    /**
     * @param list<BeatView>        $beats
     * @param list<LicenceTierView> $tiers
     */
    public function __construct(
        public BeatsTextView $page,
        public array $beats,
        public array $tiers,
    ) {
    }
}
