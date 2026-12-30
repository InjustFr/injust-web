<?php

declare(strict_types=1);

namespace App\Sales\Application;

use App\Sales\Domain\FiscalYear;
use App\Sales\Domain\Invoice;
use App\Sales\Domain\InvoiceRepository;
use App\Sales\Domain\InvoiceSequenceRepository;
use App\Sales\Domain\Order;
use App\Sales\Domain\Seller;
use App\Settings\Application\SettingsQueries;

final readonly class InvoiceIssuer
{
    public function __construct(
        private InvoiceSequenceRepository $sequences,
        private InvoiceRepository $invoices,
        private SettingsQueries $settings,
    ) {
    }

    public function issue(Order $order, \DateTimeImmutable $now): void
    {
        $settings = $this->settings->current();
        $number = $this->sequences->lock(FiscalYear::of($now))->next();
        $order->invoiced($number);
        $legal = $settings->legal;
        $seller = new Seller($legal->name, $legal->businessForm, $legal->siren, $legal->address, $legal->email, $legal->phone, $legal->vatNumber);
        $this->invoices->add(Invoice::issue($number, $order, $seller, $settings->vatMentions, $now));
    }
}
