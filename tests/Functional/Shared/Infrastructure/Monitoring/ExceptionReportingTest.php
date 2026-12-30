<?php

declare(strict_types=1);

namespace App\Tests\Functional\Shared\Infrastructure\Monitoring;

use App\Shared\Domain\Exception\NegativePrice;
use App\Shared\Domain\Exception\NotFound;
use App\Tests\Support\FakeErrorTransport;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\RunInSeparateProcess;
use Sentry\Event;
use Sentry\SentrySdk;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\ArgvInput;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Output\NullOutput;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

final class ExceptionReportingTest extends WebTestCase
{
    private const string DSN = 'https://public@glitchtip.test/1';

    protected function tearDown(): void
    {
        $this->setEnvironment('SENTRY_DSN', null);
        $this->setEnvironment('SENTRY_RELEASE', null);
        parent::tearDown();
    }

    public function testAnUnhandledExceptionIsCapturedOnceWithItsRelease(): void
    {
        $this->setEnvironment('SENTRY_DSN', self::DSN);
        $this->setEnvironment('SENTRY_RELEASE', 'v2026.12.17.1000');
        $client = self::createClient();

        $this->requestFailingWith($client, new \RuntimeException('boom'));

        self::assertResponseStatusCodeSame(500);
        $events = $this->events();
        self::assertCount(1, $events);
        self::assertSame('v2026.12.17.1000', $events[0]->getRelease());
        self::assertSame(\RuntimeException::class, $events[0]->getExceptions()[0]->getType());
    }

    #[RunInSeparateProcess]
    public function testNothingLeavesTheRequestTheUserOrTheStackVariables(): void
    {
        ini_set('zend.exception_ignore_args', '0');
        $this->setEnvironment('SENTRY_DSN', self::DSN);
        $client = self::createClient();

        $this->requestFailingWith($client, new \RuntimeException('boom'), ['Cookie' => 'secret=1', 'Authorization' => 'Bearer x'], '/contact?code=secret');

        $event = $this->events()[0];
        $request = $event->getRequest();
        self::assertSame([], array_intersect_key($request, array_flip(['headers', 'cookies', 'data', 'query_string', 'env'])));
        self::assertIsString($request['url']);
        self::assertStringNotContainsString('?', $request['url']);
        self::assertNull($event->getUser());
        self::assertSame([], $event->getBreadcrumbs());
        $frames = $event->getExceptions()[0]->getStacktrace()?->getFrames() ?? [];
        self::assertNotSame([], $frames);
        foreach ($frames as $frame) {
            self::assertSame([], $frame->getVars());
        }
    }

    public function testAFailingCommandIsReportedWithItsNameNotItsArguments(): void
    {
        $this->setEnvironment('SENTRY_DSN', self::DSN);
        self::bootKernel();
        self::assertNotNull(self::$kernel);
        $application = new Application(self::$kernel);
        $application->setAutoExit(false);
        $command = new Command('app:boom');
        $command->addArgument('email', InputArgument::REQUIRED);
        $command->setCode(static fn (): never => throw new \RuntimeException('boom'));
        $application->addCommand($command);

        $application->run(new ArgvInput(['console', 'app:boom', 'someone@example.com']), new NullOutput());

        $events = $this->events();
        self::assertCount(1, $events);
        self::assertSame('app:boom', $events[0]->getTags()['console.command']);
        self::assertArrayNotHasKey('Full command', $events[0]->getExtra());
    }

    /**
     * @return iterable<string, array{\Throwable, int}>
     */
    public static function expectedFailures(): iterable
    {
        yield 'domain exception' => [new NegativePrice(-1), 422];
        yield 'not found' => [new NotFound('beat', 'x'), 404];
    }

    #[DataProvider('expectedFailures')]
    public function testAnAnsweredFailureIsNotReported(\Throwable $exception, int $status): void
    {
        $this->setEnvironment('SENTRY_DSN', self::DSN);
        $client = self::createClient();

        $this->requestFailingWith($client, $exception);

        self::assertResponseStatusCodeSame($status);
        self::assertSame([], $this->events());
    }

    public function testNothingIsSentWithAnEmptyDsn(): void
    {
        $this->setEnvironment('SENTRY_DSN', '');
        $client = self::createClient();

        $this->requestFailingWith($client, new \RuntimeException('boom'));

        self::assertResponseStatusCodeSame(500);
        self::assertNull(SentrySdk::getClient()->getOptions()->getDsn());
    }

    /**
     * @param array<string, string> $server
     */
    private function requestFailingWith(KernelBrowser $client, \Throwable $exception, array $server = [], string $uri = '/contact'): void
    {
        self::getContainer()->get('event_dispatcher')->addListener(KernelEvents::REQUEST, static function (RequestEvent $event) use ($exception): void {
            if ($event->isMainRequest() && null === $event->getRequest()->attributes->get('_exception')) {
                throw $exception;
            }
        }, 1000);

        $client->request('GET', $uri, server: array_combine(
            array_map(static fn (string $name): string => 'HTTP_'.strtoupper($name), array_keys($server)),
            $server,
        ));
    }

    /**
     * @return list<Event>
     */
    private function events(): array
    {
        return self::getContainer()->get(FakeErrorTransport::class)->events();
    }

    private function setEnvironment(string $name, ?string $value): void
    {
        if (null === $value) {
            unset($_ENV[$name], $_SERVER[$name]);
            putenv($name);

            return;
        }

        $_ENV[$name] = $_SERVER[$name] = $value;
        putenv($name.'='.$value);
    }
}
