<?php

declare(strict_types=1);

namespace App\Contact\Application\PurgeContactMessages;

use App\Contact\Domain\ContactMessage;
use App\Contact\Domain\ContactMessageRepository;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class PurgeContactMessagesHandler
{
    public function __construct(
        private ContactMessageRepository $messages,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(PurgeContactMessages $command): void
    {
        $this->messages->removeReceivedBefore($this->clock->now()->modify(ContactMessage::RETENTION));
        $this->transaction->commit();
    }
}
