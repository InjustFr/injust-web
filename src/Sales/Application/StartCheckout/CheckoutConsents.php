<?php

declare(strict_types=1);

namespace App\Sales\Application\StartCheckout;

use App\Sales\Application\ConsentTexts;
use App\Sales\Domain\Consent;
use App\Sales\Domain\ConsentKind;

final readonly class CheckoutConsents
{
    public function __construct(
        private ConsentTexts $consentTexts,
    ) {
    }

    /** @return list<Consent> */
    public function of(StartCheckout $command, int $cgvVersion, ?int $licenceVersion, \DateTimeImmutable $now): array
    {
        $consents = [];
        foreach ($command->productType->requiredConsents() as $kind) {
            if (\in_array($kind->value, $command->acceptedConsents, true)) {
                $consents[] = new Consent($kind, $this->consentTexts->text($kind, $command->locale, ConsentKind::Licence === $kind ? $licenceVersion ?? $cgvVersion : $cgvVersion), $now);
            }
        }

        return $consents;
    }
}
