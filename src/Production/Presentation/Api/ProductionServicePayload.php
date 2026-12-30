<?php

declare(strict_types=1);

namespace App\Production\Presentation\Api;

use App\Production\Domain\Pricing;
use App\Production\Domain\ProductionServiceDetails;
use App\Production\Domain\ServiceKind;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;

final readonly class ProductionServicePayload
{
    public function __construct(
        public ServiceKind $kind,
        public Pricing $pricing,
        public Price $price,
        public LocalizedText $title = new LocalizedText(),
        public LocalizedText $description = new LocalizedText(),
        public ?int $deliveryDays = null,
        public ?int $revisions = null,
    ) {
    }

    public function details(): ProductionServiceDetails
    {
        return new ProductionServiceDetails($this->title, $this->description, $this->kind, $this->pricing, $this->price, $this->deliveryDays, $this->revisions);
    }
}
