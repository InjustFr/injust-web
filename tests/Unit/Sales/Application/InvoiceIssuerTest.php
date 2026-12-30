<?php

declare(strict_types=1);

namespace App\Tests\Unit\Sales\Application;

use App\Sales\Application\InvoiceIssuer;
use App\Sales\Domain\Invoice;
use App\Sales\Domain\Seller;
use App\Settings\Application\SettingsView;
use App\Settings\Domain\LegalIdentity;
use App\Settings\Domain\Settings;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\VatMentions;
use App\Tests\Support\Sales\DocumentExamples;
use App\Tests\Support\Sales\InMemoryInvoices;
use App\Tests\Support\Sales\InMemoryInvoiceSequences;
use App\Tests\Support\Sales\SalesExamples;
use PHPUnit\Framework\TestCase;

final class InvoiceIssuerTest extends TestCase
{
    public function testTheSellerAndTheVatMentionComeFromTheSettings(): void
    {
        $invoice = $this->issue(self::settings('FR12443061841'));

        self::assertSame(['name' => 'Louis Injust', 'businessForm' => 'EI', 'siren' => '443061841', 'address' => '1 rue du Son, 75000 Paris', 'email' => 'louis@injust.test', 'phone' => '+33 6 00 00 00 00', 'vatNumber' => 'FR12443061841'], $invoice->seller()->toArray());
        self::assertSame('Franchise', $invoice->vatMention());
        self::assertSame('2026-0001', $invoice->number());
        self::assertEquals($invoice->seller(), Seller::fromArray($invoice->seller()->toArray()));
    }

    public function testASellerWithoutVatNumberHasNone(): void
    {
        self::assertSame('', $this->issue(self::settings(''))->seller()->vatNumber);
    }

    public function testSettingsNeverSavedStillInvoiceWithTheDefaults(): void
    {
        $invoice = $this->issue(Settings::initial());

        self::assertEquals(new Seller('', 'EI', '', '', '', ''), $invoice->seller());
        self::assertSame(VatMentions::defaults()->consumer, $invoice->vatMention());
    }

    private function issue(Settings $settings): Invoice
    {
        $invoices = new InMemoryInvoices();
        $order = SalesExamples::paid(SalesExamples::lesson());

        new InvoiceIssuer(new InMemoryInvoiceSequences(), $invoices, DocumentExamples::queries(SettingsView::of($settings)))->issue($order, new \DateTimeImmutable('2026-11-10 10:06:00'));

        self::assertSame('2026-0001', $order->invoiceNumber());

        return $invoices->invoices[0];
    }

    private static function settings(string $vatNumber): Settings
    {
        $settings = Settings::initial();
        $settings->editLegalIdentity(new LegalIdentity('Louis Injust', 'EI', '443061841', '1 rue du Son, 75000 Paris', 'louis@injust.test', '+33 6 00 00 00 00', 'Louis Injust', 'Médiateur Test', 'https://mediator.test', 'OVH SAS', 'Roubaix', '+33972101007', $vatNumber));
        $settings->editGeneral('', null, new VatMentions('Franchise', 'Reverse charge', 'Outside the EU'), new LocalizedText(), new LocalizedText(), false, '');

        return $settings;
    }
}
