<?php

declare(strict_types=1);

namespace App\Contact\Application\SendContactMessage;

use App\Contact\Domain\ContactTopic;

final readonly class SendContactMessage
{
    public function __construct(
        public string $name,
        public string $email,
        public ContactTopic $topic,
        public string $body,
        public string $locale,
        public ?string $offerRef = null,
    ) {
    }
}
