<?php

declare(strict_types=1);

namespace App\Tests\Unit\Shared\Infrastructure\Monitoring;

use App\Shared\Domain\Exception\NegativePrice;
use App\Shared\Infrastructure\Monitoring\ErrorEventFilter;
use App\Tests\Support\DriverFailure;
use Doctrine\DBAL\Exception\ConnectionException;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Sentry\Event;
use Sentry\EventHint;
use Sentry\ExceptionDataBag;
use Symfony\Component\HttpClient\Exception\TransportException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\HttpKernel\Exception\ServiceUnavailableHttpException;
use Symfony\Component\Mailer\Exception\TransportException as MailerException;
use Symfony\Component\Mime\Exception\RfcComplianceException;
use Symfony\Component\Security\Core\Exception\AccessDeniedException;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Core\Exception\LogoutException;

final class ErrorEventFilterTest extends TestCase
{
    /**
     * @return iterable<string, array{\Throwable}>
     */
    public static function expected(): iterable
    {
        yield 'domain' => [new NegativePrice(-1)];
        yield 'not found' => [new NotFoundHttpException()];
        yield 'forbidden' => [new AccessDeniedHttpException()];
        yield 'access denied' => [new AccessDeniedException()];
        yield 'authentication' => [new AuthenticationException()];
        yield 'logout' => [new LogoutException()];
        yield 'unique violation' => [new UniqueConstraintViolationException(new DriverFailure('duplicate key (email)=(someone@example.com)', '23505'), null)];
    }

    #[DataProvider('expected')]
    public function testItDropsWhatTheApplicationAnswersItself(\Throwable $exception): void
    {
        self::assertNull((new ErrorEventFilter())(Event::createEvent(), EventHint::fromArray(['exception' => $exception])));
    }

    public function testItKeepsAServerFailure(): void
    {
        $event = Event::createEvent();

        self::assertSame($event, (new ErrorEventFilter())($event, EventHint::fromArray(['exception' => new ServiceUnavailableHttpException()])));
    }

    /**
     * @return iterable<string, array{\Throwable}>
     */
    public static function carryingData(): iterable
    {
        yield 'database' => [new ConnectionException(new DriverFailure('password=secret', '08006'), null)];
        yield 'raw PDO' => [new \PDOException('Key (email)=(someone@example.com)')];
        yield 'http client' => [new TransportException('https://shop.example/?token=abc')];
        yield 'mailer' => [new MailerException('550 someone@example.com refused')];
        yield 'mime' => [new RfcComplianceException('Email "someone@" does not comply')];
        yield 'cause' => [new \RuntimeException('wrapped someone@example.com', 0, new MailerException('550 someone@example.com'))];
    }

    #[DataProvider('carryingData')]
    public function testItSendsAFailureCarryingDataWithoutItsMessages(\Throwable $exception): void
    {
        $event = Event::createEvent();
        $bags = [new ExceptionDataBag($exception)];
        if (null !== $exception->getPrevious()) {
            $bags[] = new ExceptionDataBag($exception->getPrevious());
        }
        $event->setExceptions($bags);
        $event->setMessage('Failed for someone@example.com');
        $event->setExtra(['monolog.channel' => 'app', 'monolog.message' => 'Failed for someone@example.com']);

        $sent = (new ErrorEventFilter())($event, EventHint::fromArray(['exception' => $exception]));

        self::assertSame($event, $sent);
        foreach ($sent->getExceptions() as $bag) {
            self::assertSame($bag->getType(), $bag->getValue());
        }
        self::assertSame('', $sent->getMessage());
        self::assertSame(['monolog.channel' => 'app'], $sent->getExtra());
    }

    public function testItKeepsTheMessageOfAnOtherFailure(): void
    {
        $exception = new \LogicException('broken invariant');
        $event = Event::createEvent();
        $event->setExceptions([new ExceptionDataBag($exception)]);

        (new ErrorEventFilter())($event, EventHint::fromArray(['exception' => $exception]));

        self::assertSame('broken invariant', $event->getExceptions()[0]->getValue());
    }

    public function testItSendsALogWithoutItsContextAndExtras(): void
    {
        $event = Event::createEvent();
        $event->setExtra(['monolog.channel' => 'app', 'monolog.message' => 'Sync failed', 'monolog.context' => ['email' => 'someone@example.com'], 'monolog.extra' => ['token' => 'abc'], 'Full command' => 'app:mail someone@example.com']);

        (new ErrorEventFilter())($event);

        self::assertSame(['monolog.channel' => 'app', 'monolog.message' => 'Sync failed'], $event->getExtra());
    }

    public function testItSendsNoUserNorAnythingOfTheRequestButItsMethodAndPath(): void
    {
        $event = Event::createEvent();
        $event->setUser(\Sentry\UserDataBag::createFromArray(['id' => 1, 'email' => 'someone@example.com', 'ip_address' => '10.0.0.1']));
        $event->setRequest([
            'method' => 'POST',
            'url' => 'https://injustmusic.com/contact?code=secret',
            'headers' => ['Authorization' => ['Bearer x']],
            'cookies' => ['session' => 'x'],
            'data' => ['email' => 'someone@example.com'],
            'query_string' => 'code=secret',
            'env' => ['REMOTE_ADDR' => '10.0.0.1'],
        ]);

        (new ErrorEventFilter())($event);

        self::assertNull($event->getUser());
        self::assertSame(['method' => 'POST', 'url' => 'https://injustmusic.com/contact'], $event->getRequest());
    }
}
