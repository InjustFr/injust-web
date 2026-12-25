<?php

declare(strict_types=1);

namespace App\Application\Music\RefreshReleaseLinks;

use App\Application\Atomic;
use App\Application\Music\FinderResult;
use App\Application\Music\PlatformFinder;
use App\Application\Music\RefreshReport;
use App\Application\Music\ReleaseLookup;
use App\Application\Music\ReleaseView;
use App\Domain\Music\Exception\MissingUpc;
use App\Domain\Music\Release;
use App\Domain\Music\ReleaseRepository;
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
