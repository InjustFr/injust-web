<?php

declare(strict_types=1);

namespace App\Tests\Unit\Shared\Infrastructure\Storage;

use App\Shared\Domain\Exception\UnsupportedImage;
use App\Shared\Infrastructure\Storage\GdImageResizer;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class GdImageResizerTest extends TestCase
{
    public function testALargeImageShrinksToWebp(): void
    {
        $image = new GdImageResizer()->resize(__DIR__.'/../../../../Fixtures/large-fern.png', 400);

        self::assertSame(400, max($image->width, $image->height));
        self::assertStringStartsWith('RIFF', $image->bytes);
    }

    #[DataProvider('acceptedImages')]
    public function testAnAcceptedImageComesOutAsWebpWithItsSize(\Closure $write, bool $palette): void
    {
        $source = $palette ? imagecreate(40, 20) : imagecreatetruecolor(40, 20);
        imagecolorallocate($source, 30, 90, 60);
        $path = (string) tempnam(sys_get_temp_dir(), 'resize');
        self::assertTrue($write($source, $path));

        try {
            $image = new GdImageResizer()->resize($path, 400);
        } finally {
            unlink($path);
        }

        $size = getimagesizefromstring($image->bytes);
        self::assertNotFalse($size);
        self::assertSame([40, 20, \IMAGETYPE_WEBP], [$size[0], $size[1], $size[2]]);
        self::assertSame([40, 20], [$image->width, $image->height]);
    }

    /**
     * @return iterable<string, array{\Closure(\GdImage, string): bool, bool}>
     */
    public static function acceptedImages(): iterable
    {
        yield 'JPEG' => [imagejpeg(...), false];
        yield 'PNG' => [imagepng(...), false];
        yield 'WebP' => [imagewebp(...), false];
        yield 'AVIF' => [imageavif(...), false];
        yield 'palette PNG' => [imagepng(...), true];
    }

    public function testAFileThatIsNotAnImageIsRefused(): void
    {
        $this->expectException(UnsupportedImage::class);

        new GdImageResizer()->resize(__DIR__.'/../../../../Fixtures/not-an-image.png');
    }
}
