<?php

declare(strict_types=1);

namespace App\Tests\Unit\Sales\Application;

use App\Beats\Application\BeatStoredFiles;
use App\Beats\Domain\Beat;
use App\Beats\Domain\BeatDetails;
use App\Beats\Domain\BeatFile;
use App\Beats\Domain\BeatRepository;
use App\Beats\Domain\MusicalKey;
use App\Sales\Application\Downloads;
use App\Sales\Application\OrderView;
use App\Sales\Application\SalesQueries;
use App\Shared\Application\PrivateFileStorage;
use App\Shared\Domain\Deliverable;
use App\Shared\Domain\Exception\NotFound;
use App\Tests\Support\Sales\SalesExamples;
use PHPUnit\Framework\TestCase;

final class DownloadsTest extends TestCase
{
    public function testOnlyAnExistingBeatOrderHasDownloads(): void
    {
        $beat = OrderView::of(SalesExamples::order(SalesExamples::beat()));
        $lesson = OrderView::of(SalesExamples::order());
        $sales = self::createStub(SalesQueries::class);
        $sales->method('order')->willReturnCallback(static fn (string $id): ?OrderView => [$beat->id => $beat, $lesson->id => $lesson][$id] ?? null);
        $withStems = Beat::add(new BeatDetails('Riot', 'riot', 90, MusicalKey::AMinor, [], true), 0);
        $withStems->useFile(Deliverable::Stems, new BeatFile('01JCSTEMS00000000000000000', 'stems.zip', 1, 'application/zip'));
        $beats = self::createStub(BeatRepository::class);
        $beats->method('find')->willReturn($withStems);
        $downloads = new Downloads($sales, new BeatStoredFiles($beats), self::createStub(PrivateFileStorage::class));

        self::assertSame($beat, $downloads->order($beat->id));
        self::assertNull($downloads->order($lesson->id));
        self::assertNull($downloads->order('unknown'));
        self::assertNull($downloads->file($lesson, Deliverable::Mp3));
        self::assertNull($downloads->file($beat, Deliverable::Stems));
    }

    public function testADeletedBeatOrAFileNoLongerOnTheBeatNeverReachesTheStorage(): void
    {
        $order = OrderView::of(SalesExamples::order(SalesExamples::beat()));
        $beat = Beat::add(new BeatDetails('Riot', 'riot', 90, MusicalKey::AMinor, [], true), 0);
        $beat->useFile(Deliverable::Mp3, new BeatFile('01JCMP3000000000000000000A', 'a.mp3', 1, 'audio/mpeg'));
        $beats = self::createStub(BeatRepository::class);
        $beats->method('find')->willReturnOnConsecutiveCalls(null, $beat);
        $storage = $this->createMock(PrivateFileStorage::class);
        $storage->expects($this->never())->method('path');
        $downloads = new Downloads(self::createStub(SalesQueries::class), new BeatStoredFiles($beats), $storage);

        self::assertNull($downloads->file($order, Deliverable::Mp3));
        self::assertNull($downloads->file($order, Deliverable::Wav));
    }

    public function testAFileMissingFromTheStorageIsNoFile(): void
    {
        $beat = Beat::add(new BeatDetails('Riot', 'riot', 90, MusicalKey::AMinor, [], true), 0);
        $beat->useFile(Deliverable::Mp3, new BeatFile('01JCMP3000000000000000000A', 'a.mp3', 1, 'audio/mpeg'));
        $beats = self::createStub(BeatRepository::class);
        $beats->method('find')->willReturn($beat);
        $storage = self::createStub(PrivateFileStorage::class);
        $storage->method('path')->willThrowException(new NotFound('file', '01JCMP3000000000000000000A'));
        $downloads = new Downloads(self::createStub(SalesQueries::class), new BeatStoredFiles($beats), $storage);

        self::assertNull($downloads->file(OrderView::of(SalesExamples::order(SalesExamples::beat())), Deliverable::Mp3));
    }
}
