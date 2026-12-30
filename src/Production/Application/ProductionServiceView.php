<?php

declare(strict_types=1);

namespace App\Production\Application;

use App\Production\Domain\Pricing;
use App\Production\Domain\ProductionService;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;

final readonly class ProductionServiceView
{
    private function __construct(
        public string $id,
        public string $kind,
        public LocalizedText $title,
        public LocalizedText $description,
        public string $pricing,
        public Price $price,
        public ?int $deliveryDays,
        public ?int $revisions,
        public int $position,
    ) {
    }

    public static function of(ProductionService $service): self
    {
        $details = $service->details();

        return new self($service->id()->toBase32(), $details->kind->value, $details->title, $details->description, $details->pricing->value, $details->price, $details->deliveryDays, $details->revisions, $service->position());
    }

    public function sellsAtFixedPrice(): bool
    {
        return Pricing::Fixed->value === $this->pricing;
    }
}
