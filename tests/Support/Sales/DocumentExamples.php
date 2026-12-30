<?php

declare(strict_types=1);

namespace App\Tests\Support\Sales;

use App\Sales\Application\InvoiceView;
use App\Sales\Application\OrderView;
use App\Sales\Domain\Customer;
use App\Sales\Domain\Invoice;
use App\Sales\Domain\Order;
use App\Sales\Domain\Purchasable;
use App\Sales\Domain\Seller;
use App\Settings\Application\LegalDocumentView;
use App\Settings\Application\SettingsQueries;
use App\Settings\Application\SettingsView;
use App\Settings\Domain\LegalDocument;
use App\Settings\Domain\LegalIdentity;
use App\Settings\Domain\LegalKind;
use App\Settings\Domain\Settings;
use App\Shared\Domain\Exception\NotFound;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\VatMentions;

final class DocumentExamples
{
    public static function identity(string $vatNumber = ''): LegalIdentity
    {
        return new LegalIdentity('Louis Injust', 'EI', '443061841', "1 rue du Son\n75000 Paris", 'louis@injust.test', '+33600000000', 'Louis Injust', 'Médiateur Test', 'https://mediator.test', 'OVH SAS', 'Roubaix', '+33972101007', $vatNumber);
    }

    public static function seller(string $vatNumber = ''): Seller
    {
        $identity = self::identity($vatNumber);

        return new Seller($identity->name, $identity->businessForm, $identity->siren, $identity->address, $identity->email, $identity->phone, $identity->vatNumber);
    }

    public static function settings(?string $bookingUrl = null, string $contactEmail = 'hello@injust.test', string $vatNumber = ''): SettingsView
    {
        $settings = Settings::initial();
        $settings->editLegalIdentity(self::identity($vatNumber));
        $settings->editGeneral($contactEmail, $bookingUrl, VatMentions::defaults(), new LocalizedText(), new LocalizedText(), false, '');

        return SettingsView::of($settings);
    }

    public static function document(LegalKind $kind = LegalKind::CgvLessons, string $fr = "# CGV\n\nVendeur : {name}, SIREN {siren}.", string $en = "# Terms\n\nSeller: {name}, SIREN {siren}.", int $edits = 0): LegalDocumentView
    {
        $document = LegalDocument::draft($kind, new LocalizedText($fr, $en), new \DateTimeImmutable('2026-11-01 09:00:00 Europe/Paris'));
        for ($edit = 0; $edit < $edits; ++$edit) {
            $document->edit(new LocalizedText($fr, $en), new \DateTimeImmutable('2026-11-02 09:00:00 Europe/Paris'));
        }

        return LegalDocumentView::of($document);
    }

    /** @param list<LegalDocumentView> $documents */
    public static function queries(SettingsView $settings, array $documents = []): SettingsQueries
    {
        return new class($settings, $documents) implements SettingsQueries {
            /** @param list<LegalDocumentView> $documents */
            public function __construct(private readonly SettingsView $settings, private readonly array $documents)
            {
            }

            public function current(): SettingsView
            {
                return $this->settings;
            }

            public function legalDocument(LegalKind $kind): LegalDocumentView
            {
                foreach ($this->documents as $document) {
                    if ($kind === $document->kind) {
                        return $document;
                    }
                }
                throw new NotFound('legal document', $kind->value);
            }

            public function legalDocuments(): array
            {
                return $this->documents;
            }
        };
    }

    public static function paidOrder(?Purchasable $product = null, ?Customer $customer = null, string $locale = 'fr'): Order
    {
        $order = SalesExamples::order($product, '2026-11-10 10:00:00', $locale);
        $order->attachSession('cs_test');
        $order->pay(SalesExamples::payment($order, $customer, '2026-11-10 10:05:00'));
        $order->invoiced('2026-0007');

        return $order;
    }

    public static function invoice(Order $order): InvoiceView
    {
        return InvoiceView::of(self::invoiceOf($order));
    }

    public static function invoiceOf(Order $order, string $number = '2026-0007'): Invoice
    {
        return Invoice::issue($number, $order, self::seller(), VatMentions::defaults(), new \DateTimeImmutable('2026-11-10 10:06:00'));
    }

    public static function orderView(Order $order): OrderView
    {
        return OrderView::of($order);
    }
}
