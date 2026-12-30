<?php

declare(strict_types=1);

namespace App\Tests\Unit\Sales\Domain;

use App\Sales\Domain\ConsentKind;
use App\Sales\Domain\ProductType;
use App\Settings\Domain\LegalKind;
use App\Settings\Domain\Section;
use PHPUnit\Framework\TestCase;

final class ProductTypeTest extends TestCase
{
    public function testServicesNeedTheTermsAnEarlyStartAndThePayProRataAcknowledgement(): void
    {
        self::assertSame([ConsentKind::Terms, ConsentKind::EarlyStart, ConsentKind::ProRata], ProductType::Lesson->requiredConsents());
        self::assertSame([ConsentKind::Terms, ConsentKind::EarlyStart, ConsentKind::ProRata], ProductType::Production->requiredConsents());
    }

    public function testABeatNeedsTheTermsTheDigitalWaiverAndTheLicence(): void
    {
        self::assertSame([ConsentKind::Terms, ConsentKind::DigitalWaiver, ConsentKind::Licence], ProductType::Beat->requiredConsents());
    }

    public function testEachTypeHasItsOwnTermsOfSaleAndSection(): void
    {
        self::assertSame([LegalKind::CgvLessons, LegalKind::CgvProduction, LegalKind::CgvBeats], array_map(static fn (ProductType $type): LegalKind => $type->cgvKind(), ProductType::cases()));
        self::assertSame([Section::Lessons, Section::Production, Section::Beats], array_map(static fn (ProductType $type): Section => $type->section(), ProductType::cases()));
    }
}
