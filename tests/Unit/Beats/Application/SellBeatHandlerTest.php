<?php

declare(strict_types=1);

namespace App\Tests\Unit\Beats\Application;

use App\Beats\Application\SellBeat\SellBeat;
use App\Beats\Application\SellBeat\SellBeatHandler;
use App\Beats\Domain\Beat;
use App\Beats\Domain\BeatDetails;
use App\Beats\Domain\MusicalKey;
use App\Tests\Support\Sales\InMemoryBeats;
use App\Tests\Support\Sales\Journal;
use PHPUnit\Framework\TestCase;

final class SellBeatHandlerTest extends TestCase
{
    private Journal $journal;

    private InMemoryBeats $beats;

    private Beat $beat;

    protected function setUp(): void
    {
        $this->journal = new Journal();
        $this->beats = new InMemoryBeats($this->journal);
        $this->beat = Beat::add(new BeatDetails('Riot', 'riot', 90, MusicalKey::AMinor, [], true), 0);
        $this->beats->add($this->beat);
    }

    public function testAnExclusiveSaleLocksTheBeatAndMarksItSold(): void
    {
        self::assertFalse($this->sell(true, '2026-11-10 10:05:00'));

        self::assertEquals(new \DateTimeImmutable('2026-11-10 10:05:00'), $this->beat->soldExclusivelyAt());
        self::assertSame(['lock beat '.$this->beat->id()->toBase32()], $this->journal->entries);
    }

    public function testANonExclusiveSaleLeavesTheBeatOnSale(): void
    {
        self::assertFalse($this->sell(false, '2026-11-10 10:05:00'));

        self::assertNull($this->beat->soldExclusivelyAt());
    }

    public function testABeatAlreadySoldExclusivelyKeepsItsFirstDate(): void
    {
        $this->sell(true, '2026-11-09 10:00:00');

        self::assertTrue($this->sell(true, '2026-11-10 10:05:00'));
        self::assertTrue($this->sell(false, '2026-11-10 10:05:00'));
        self::assertEquals(new \DateTimeImmutable('2026-11-09 10:00:00'), $this->beat->soldExclusivelyAt());
    }

    public function testADeletedBeatWasNotSold(): void
    {
        $this->beats->remove($this->beat);

        self::assertFalse($this->sell(true, '2026-11-10 10:05:00'));
        self::assertNull($this->beat->soldExclusivelyAt());
    }

    private function sell(bool $exclusive, string $at): bool
    {
        return new SellBeatHandler($this->beats)(new SellBeat($this->beat->id(), $exclusive, new \DateTimeImmutable($at)));
    }
}
