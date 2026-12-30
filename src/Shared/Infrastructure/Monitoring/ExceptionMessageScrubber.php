<?php

declare(strict_types=1);

namespace App\Shared\Infrastructure\Monitoring;

use Doctrine\DBAL\Exception as DbalException;
use Sentry\Event;
use Symfony\Component\Mailer\Exception\ExceptionInterface as MailerException;
use Symfony\Component\Mime\Exception\ExceptionInterface as MimeException;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface as HttpClientException;

final readonly class ExceptionMessageScrubber
{
    private const array DATA_CARRIERS = [
        DbalException::class,
        \PDOException::class,
        HttpClientException::class,
        MailerException::class,
        MimeException::class,
    ];

    public function __invoke(Event $event, ?\Throwable $exception): void
    {
        if (!$this->carriesData($exception)) {
            return;
        }

        foreach ($event->getExceptions() as $bag) {
            $bag->setValue($bag->getType());
        }
        $event->setMessage('');
        $event->setExtra(array_diff_key($event->getExtra(), ['monolog.message' => true]));
    }

    private function carriesData(?\Throwable $exception): bool
    {
        for ($cause = $exception; null !== $cause; $cause = $cause->getPrevious()) {
            foreach (self::DATA_CARRIERS as $carrier) {
                if ($cause instanceof $carrier) {
                    return true;
                }
            }
        }

        return false;
    }
}
