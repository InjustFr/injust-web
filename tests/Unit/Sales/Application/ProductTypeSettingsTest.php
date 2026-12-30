<?php

declare(strict_types=1);

namespace App\Tests\Unit\Sales\Application;

use App\Lessons\Domain\LessonFormat;
use App\Sales\Application\ProductTypeSettings;
use App\Sales\Domain\Order;
use App\Sales\Domain\ProductType;
use App\Settings\Domain\LegalKind;
use App\Settings\Domain\Section;
use PHPUnit\Framework\TestCase;

final class ProductTypeSettingsTest extends TestCase
{
    public function testEachTypeHasItsOwnTermsOfSaleAndSection(): void
    {
        self::assertSame([LegalKind::CgvLessons, LegalKind::CgvProduction, LegalKind::CgvBeats], array_map(ProductTypeSettings::termsOf(...), ProductType::cases()));
        self::assertSame([Section::Lessons, Section::Production, Section::Beats], array_map(ProductTypeSettings::sectionOf(...), ProductType::cases()));
    }

    public function testTheOnlineFormatOfAnOrderIsTheOneOfLessons(): void
    {
        self::assertSame(LessonFormat::Online->value, new \ReflectionClassConstant(Order::class, 'ONLINE_FORMAT')->getValue());
    }
}
