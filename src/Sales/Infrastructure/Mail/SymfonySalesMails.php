<?php

declare(strict_types=1);

namespace App\Sales\Infrastructure\Mail;

use App\Sales\Application\CreditNoteView;
use App\Sales\Application\DownloadLinks;
use App\Sales\Application\InvoiceView;
use App\Sales\Application\OrderView;
use App\Sales\Application\ProductTypeSettings;
use App\Sales\Application\SalesDocuments;
use App\Sales\Application\SalesMails;
use App\Sales\Application\WithdrawalRequestView;
use App\Sales\Domain\ProductType;
use App\Settings\Application\LegalDocumentView;
use App\Settings\Application\SettingsQueries;
use Symfony\Bridge\Twig\Mime\TemplatedEmail;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Address;
use Symfony\Contracts\Translation\TranslatorInterface;

final readonly class SymfonySalesMails implements SalesMails
{
    public function __construct(
        private MailerInterface $mailer,
        private TranslatorInterface $translator,
        private SettingsQueries $settings,
        private SalesDocuments $documents,
        private DownloadLinks $links,
        #[Autowire(env: 'MAILER_SENDER')]
        private string $sender,
        #[Autowire(param: 'kernel.default_locale')]
        private string $ownerLocale,
    ) {
    }

    public function confirmation(OrderView $order, InvoiceView $invoice): void
    {
        $settings = $this->settings->current();
        $terms = new LegalDocumentView(ProductTypeSettings::termsOf(ProductType::from($order->productType)), $order->terms->body, $order->terms->version, $order->terms->publishedAt);
        $contactEmail = $this->contactEmail();

        $email = new TemplatedEmail()
            ->from(Address::create($this->sender))
            ->to($order->email)
            ->replyTo($contactEmail)
            ->subject($this->translator->trans('sales.confirmation.subject', ['reference' => $order->reference], 'emails', $order->locale))
            ->htmlTemplate('email/sales/confirmation.html.twig')
            ->textTemplate('email/sales/confirmation.txt.twig')
            ->context([
                'order' => $order,
                'paidAt' => $invoice->paidAt,
                'bookingUrl' => $settings->bookingUrl,
                'contactEmail' => $contactEmail,
                'mediatorName' => $settings->legal->mediatorName,
                'mediatorUrl' => $settings->legal->mediatorUrl,
                'downloads' => $this->links->forOrder($order),
            ])
            ->locale($order->locale)
            ->attach($this->documents->invoicePdf($invoice), 'Facture-'.$invoice->number.'.pdf', 'application/pdf')
            ->attach($this->documents->legalPdf($terms, $order->locale), 'CGV-'.$terms->version.'.pdf', 'application/pdf');
        if (null !== $order->licence) {
            $email->attach($this->documents->licence($order), 'Licence-'.$order->reference.'.pdf', 'application/pdf');
        }

        $this->mailer->send($email);
    }

    public function exclusiveConflict(OrderView $order): void
    {
        $this->mailer->send(new TemplatedEmail()
            ->from(Address::create($this->sender))
            ->to($this->contactEmail())
            ->replyTo($order->email)
            ->subject($this->translator->trans('sales.exclusive_conflict.subject', ['reference' => $order->reference, 'product' => $order->productLabel], 'emails', $this->ownerLocale))
            ->textTemplate('email/sales/exclusive_conflict.txt.twig')
            ->context(['order' => $order])
            ->locale($this->ownerLocale));
    }

    public function withdrawalAcknowledgement(OrderView $order, WithdrawalRequestView $withdrawal): void
    {
        $this->mailer->send(new TemplatedEmail()
            ->from(Address::create($this->sender))
            ->to($withdrawal->email)
            ->replyTo($this->contactEmail())
            ->subject($this->translator->trans('sales.withdrawal_acknowledgement.subject', ['reference' => $order->reference], 'emails', $withdrawal->locale))
            ->htmlTemplate('email/sales/withdrawal_acknowledgement.html.twig')
            ->textTemplate('email/sales/withdrawal_acknowledgement.txt.twig')
            ->context(['order' => $order, 'withdrawal' => $withdrawal])
            ->locale($withdrawal->locale));
    }

    public function withdrawalNotice(OrderView $order, WithdrawalRequestView $withdrawal): void
    {
        $this->mailer->send(new TemplatedEmail()
            ->from(Address::create($this->sender))
            ->to($this->contactEmail())
            ->replyTo($withdrawal->email)
            ->subject($this->translator->trans('sales.withdrawal_notice.subject', ['reference' => $order->reference, 'product' => $order->productLabel], 'emails', $this->ownerLocale))
            ->textTemplate('email/sales/withdrawal_notice.txt.twig')
            ->context(['order' => $order, 'withdrawal' => $withdrawal])
            ->locale($this->ownerLocale));
    }

    private function contactEmail(): string
    {
        $settings = $this->settings->current();

        return '' === $settings->contactEmail ? $settings->legal->email : $settings->contactEmail;
    }

    public function creditNote(OrderView $order, CreditNoteView $creditNote): void
    {
        $settings = $this->settings->current();

        $this->mailer->send(new TemplatedEmail()
            ->from(Address::create($this->sender))
            ->to($order->email)
            ->replyTo('' === $settings->contactEmail ? $settings->legal->email : $settings->contactEmail)
            ->subject($this->translator->trans('sales.credit_note.subject', ['number' => $creditNote->number, 'reference' => $order->reference], 'emails', $order->locale))
            ->htmlTemplate('email/sales/credit_note.html.twig')
            ->textTemplate('email/sales/credit_note.txt.twig')
            ->context(['order' => $order, 'creditNote' => $creditNote])
            ->locale($order->locale)
            ->attach($this->documents->creditNotePdf($creditNote), 'Avoir-'.$creditNote->number.'.pdf', 'application/pdf'));
    }
}
