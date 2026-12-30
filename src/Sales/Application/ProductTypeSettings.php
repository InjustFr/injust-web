<?php

declare(strict_types=1);

namespace App\Sales\Application;

use App\Sales\Domain\ProductType;
use App\Settings\Domain\LegalKind;
use App\Settings\Domain\Section;

final class ProductTypeSettings
{
    public static function termsOf(ProductType $type): LegalKind
    {
        return match ($type) {
            ProductType::Lesson => LegalKind::CgvLessons,
            ProductType::Production => LegalKind::CgvProduction,
            ProductType::Beat => LegalKind::CgvBeats,
        };
    }

    public static function sectionOf(ProductType $type): Section
    {
        return match ($type) {
            ProductType::Lesson => Section::Lessons,
            ProductType::Production => Section::Production,
            ProductType::Beat => Section::Beats,
        };
    }
}
