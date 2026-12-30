<?php

declare(strict_types=1);

namespace App\Tests\Unit\Shared\Infrastructure\Monitoring;

use App\Sales\Presentation\Web\Download\DownloadLinkExpired;
use App\Sales\Presentation\Web\Download\ExpiredDownloadPage;
use App\Shared\Domain\Exception\NegativePrice;
use App\Shared\Domain\Exception\NotFound;
use App\Shared\Infrastructure\Monitoring\ErrorEventFilter;
use App\Shared\Presentation\Api\DomainExceptionListener;
use App\Site\Presentation\ErrorPageLocale;
use PHPUnit\Framework\TestCase;
use Sentry\Event;
use Sentry\EventHint;
use Symfony\Component\Finder\Finder;

final class ErrorEventFilterGuardTest extends TestCase
{
    public function testEveryExceptionListenerIsAccountedFor(): void
    {
        $listeners = [];
        foreach ((new Finder())->files()->in(__DIR__.'/../../../../../src')->name('*.php')->contains('/KernelEvents::EXCEPTION|ExceptionEvent|kernel\.exception|onKernelException/') as $file) {
            $listeners[] = basename($file->getFilename(), '.php');
        }
        sort($listeners);

        $known = array_map(static fn (string $class): string => substr($class, (int) strrpos($class, '\\') + 1), array_keys(self::answered()));
        sort($known);

        self::assertSame($known, $listeners, 'a kernel.exception listener is new: list the exceptions it answers with a status under 500 in answered() so ErrorEventFilter drops them');
    }

    public function testErrorTrackingDropsEveryExceptionAnsweredUnder500(): void
    {
        foreach (self::answered() as $listener => $exceptions) {
            foreach ($exceptions as $exception) {
                self::assertNull(
                    (new ErrorEventFilter())(Event::createEvent(), EventHint::fromArray(['exception' => $exception])),
                    $listener.' answers '.$exception::class.' itself: the filter must drop it',
                );
            }
        }
    }

    /**
     * @return array<class-string, list<\Throwable>>
     */
    private static function answered(): array
    {
        return [
            DomainExceptionListener::class => [new NegativePrice(-1), new NotFound('beat', 'x')],
            ExpiredDownloadPage::class => [new DownloadLinkExpired('INJ-1', new \RuntimeException())],
            ErrorPageLocale::class => [],
        ];
    }
}
