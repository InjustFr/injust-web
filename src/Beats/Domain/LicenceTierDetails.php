<?php

declare(strict_types=1);

namespace App\Beats\Domain;

use App\Beats\Domain\Exception\InvalidCap;
use App\Beats\Domain\Exception\MissingDeliverables;
use App\Beats\Domain\Exception\MissingTierPrice;
use App\Beats\Domain\Exception\UnnamedTier;
use App\Shared\Domain\Deliverable;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;

final readonly class LicenceTierDetails
{
    public const int MAX_CAP = 1_000_000_000;

    /** @var list<Deliverable> */
    public array $deliverables;

    /** @param list<Deliverable> $deliverables */
    public function __construct(
        public LocalizedText $name,
        public Price $price,
        public LocalizedText $summary,
        array $deliverables,
        public bool $exclusive = false,
        public ?int $streamCap = null,
        public ?int $copyCap = null,
        public ?int $videoCap = null,
    ) {
        if ($name->isEmpty()) {
            throw new UnnamedTier();
        }
        if (0 === $price->cents) {
            throw new MissingTierPrice();
        }
        if ([] === $deliverables) {
            throw new MissingDeliverables();
        }
        if ([] !== array_filter([$streamCap, $copyCap, $videoCap], static fn (?int $cap): bool => null !== $cap && ($cap < 1 || $cap > self::MAX_CAP))) {
            throw new InvalidCap(self::MAX_CAP);
        }
        $this->deliverables = array_values(array_filter(Deliverable::cases(), static fn (Deliverable $deliverable): bool => \in_array($deliverable, $deliverables, true)));
    }
}
