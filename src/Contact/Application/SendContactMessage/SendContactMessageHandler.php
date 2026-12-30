<?php

declare(strict_types=1);

namespace App\Contact\Application\SendContactMessage;

use App\Contact\Application\ContactMails;
use App\Contact\Application\ContactMessageView;
use App\Contact\Application\ContactOffers;
use App\Contact\Domain\ContactMessage;
use App\Contact\Domain\ContactMessageRepository;
use App\Settings\Application\SettingsQueries;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class SendContactMessageHandler
{
    public function __construct(
        private ContactMessageRepository $messages,
        private ContactOffers $offers,
        private SettingsQueries $settings,
        private ContactMails $mails,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(SendContactMessage $command): ContactMessageView
    {
        $offer = $this->offers->find($command->topic, $command->offerRef ?? '', $command->locale);
        $message = ContactMessage::receive($command->name, $command->email, $command->topic, $command->body, $command->locale, $this->clock->now(), $offer?->id, $offer?->label);
        $this->messages->add($message);
        $this->transaction->commit();

        $view = ContactMessageView::of($message);
        $recipient = $this->settings->current()->contactEmail;
        if ('' !== $recipient) {
            $this->mails->notify($recipient, $view);
        }
        $this->mails->acknowledge($view);

        return $view;
    }
}
