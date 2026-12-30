<?php

declare(strict_types=1);

namespace App\Beats\Presentation\Api;

use App\Beats\Domain\LicenceTierDetails;
use App\Shared\Domain\Deliverable;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;

final readonly class LicenceTierPayload
{
    /** @param list<Deliverable> $deliverables */
    public function __construct(
        public Price $price,
        public LocalizedText $name = new LocalizedText(),
        public LocalizedText $summary = new LocalizedText(),
        public array $deliverables = [],
        public bool $exclusive = false,
        public ?int $streamCap = null,
        public ?int $copyCap = null,
        public ?int $videoCap = null,
    ) {
    }

    public function details(): LicenceTierDetails
    {
        return new LicenceTierDetails($this->name, $this->price, $this->summary, $this->deliverables, $this->exclusive, $this->streamCap, $this->copyCap, $this->videoCap);
    }
}
