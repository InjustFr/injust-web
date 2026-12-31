<?php

declare(strict_types=1);

namespace App\Sales\Application\StartCheckout;

use App\Sales\Application\CheckoutProducts;
use App\Sales\Application\ProductTypeSettings;
use App\Sales\Domain\Exception\CheckoutClosed;
use App\Sales\Domain\Exception\LicenceChanged;
use App\Sales\Domain\Exception\PriceChanged;
use App\Sales\Domain\Exception\ProductUnavailable;
use App\Sales\Domain\Exception\SectionClosed;
use App\Sales\Domain\Exception\TermsChanged;
use App\Sales\Domain\LicenceSnapshot;
use App\Sales\Domain\LicensedBeat;
use App\Sales\Domain\Purchasable;
use App\Sales\Domain\Terms;
use App\Settings\Application\SettingsQueries;
use App\Settings\Domain\LegalKind;

final readonly class CheckoutChecks
{
    public function __construct(
        private SettingsQueries $settings,
        private CheckoutProducts $products,
        private DocumentSnapshot $snapshot,
    ) {
    }

    public function check(StartCheckout $command): CheckedCheckout
    {
        $product = $this->product($command);
        if ($product->price->cents !== $command->priceCents) {
            throw new PriceChanged($product->price->cents);
        }
        $terms = $this->terms($command);

        return new CheckedCheckout($product, $terms, null === $product->beat ? null : $this->licence($command, $product->beat));
    }

    private function product(StartCheckout $command): Purchasable
    {
        $settings = $this->settings->current();
        if (!$settings->onlineCheckout) {
            throw new CheckoutClosed();
        }
        if (!$settings->isEnabled(ProductTypeSettings::sectionOf($command->productType))) {
            throw new SectionClosed();
        }

        return $this->products->find($command->productType, $command->productId, $command->locale, $command->tierId) ?? throw new ProductUnavailable();
    }

    private function terms(StartCheckout $command): Terms
    {
        $cgv = $this->settings->legalDocument(ProductTypeSettings::termsOf($command->productType));
        if ($cgv->version !== $command->cgvVersion) {
            throw new TermsChanged();
        }

        return $this->snapshot->of($cgv);
    }

    private function licence(StartCheckout $command, LicensedBeat $beat): LicenceSnapshot
    {
        $licence = $this->settings->legalDocument(LegalKind::Licence);
        if ($licence->version !== $command->licenceVersion) {
            throw new LicenceChanged();
        }

        return new LicenceSnapshot($beat, $this->snapshot->of($licence));
    }
}
