<?php

declare(strict_types=1);

namespace App\Sales\Application;

use App\Settings\Application\LegalDocumentView;

interface SalesDocuments
{
    public function invoicePdf(InvoiceView $invoice): string;

    public function creditNotePdf(CreditNoteView $creditNote): string;

    public function legalPdf(LegalDocumentView $document, string $locale): string;

    public function licence(OrderView $order): string;
}
