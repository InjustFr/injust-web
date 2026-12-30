<?php

declare(strict_types=1);

namespace App\Music\Application\RefreshReleaseLinks;

use App\Music\Application\FinderResult;
use App\Music\Application\PlatformFinder;
use App\Music\Application\RefreshReport;
use App\Music\Application\ReleaseLookup;
use App\Music\Application\ReleaseView;
use App\Music\Domain\Exception\MissingUpc;
use App\Music\Domain\Release;
use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\Atomic;
use Psr\Clock\ClockInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;

final readonly class RefreshReleaseLinksHandler
{
    /** @param iterable<PlatformFinder> $finders */
    public function __construct(
        private ReleaseRepository $releases,
        #[AutowireIterator(PlatformFinder::class)]
        private iterable $finders,
        private ClockInterface $clock,
        private LoggerInterface $logger,
        private Atomic $atomic,
    ) {
    }

    public function __invoke(RefreshReleaseLinks $command): RefreshReport
    {
        $lookup = self::lookupOf($this->releases->get($command->id)) ?? throw new MissingUpc();
        $report = [];
        $found = [];
        foreach ($this->finders as $finder) {
            $result = $this->lookup($finder, $lookup);
            $report[$finder->platform()->value] = $result->outcome->value;
            $link = $result->link($finder->platform());
            if (null !== $link) {
                $found[] = $link;
            }
        }
        $now = $this->clock->now();
        $release = $this->atomic->atomically(function () use ($command, $lookup, $found, $now): Release {
            $release = $this->releases->lock($command->id);
            if (self::lookupOf($release) == $lookup) {
                $release->applyFoundLinks($found, $now);
            }

            return $release;
        });

        return new RefreshReport(ReleaseView::of($release, $now), $report);
    }

    private static function lookupOf(Release $release): ?ReleaseLookup
    {
        return null === $release->upc() ? null : new ReleaseLookup($release->upc(), $release->title(), $release->type());
    }

    private function lookup(PlatformFinder $finder, ReleaseLookup $release): FinderResult
    {
        if (!$finder->configured()) {
            return FinderResult::notConfigured();
        }
        try {
            return $finder->find($release);
        } catch (\Throwable $failure) {
            $this->logger->warning('Platform lookup failed.', ['platform' => $finder->platform()->value, 'exception' => $failure::class]);

            return FinderResult::failed();
        }
    }
}
