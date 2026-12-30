<?php

declare(strict_types=1);

namespace App\Tests\Unit\Shared\Infrastructure\Storage;

use App\Shared\Application\ResizedImage;
use App\Shared\Infrastructure\Storage\LocalImageStorage;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Uid\Ulid;

final class LocalImageStorageTest extends TestCase
{
    private string $directory;

    protected function setUp(): void
    {
        $this->directory = sys_get_temp_dir().'/images-'.bin2hex(random_bytes(4));
    }

    protected function tearDown(): void
    {
        new Filesystem()->remove($this->directory);
    }

    public function testAStoredImageCanBeFoundAndDeleted(): void
    {
        $storage = new LocalImageStorage($this->directory);

        $file = $storage->store(new Ulid(), new ResizedImage('webp', 1, 1));

        self::assertSame($this->directory.'/'.$file, $storage->path($file));
        $storage->delete($file);
        self::assertNull($storage->path($file));
    }

    public function testVariantsAreListedByWidthAndDeletedWithTheirImage(): void
    {
        $storage = new LocalImageStorage($this->directory);
        $id = new Ulid();
        $file = $storage->store($id, new ResizedImage('webp', 2000, 1500));

        $variant = $storage->storeVariant($id, new ResizedImage('webp', 1600, 1200));
        $storage->storeVariant($id, new ResizedImage('webp', 800, 600));

        self::assertSame($id->toBase32().'-1600.webp', $variant);
        self::assertSame($this->directory.'/'.$variant, $storage->path($variant));
        self::assertSame([800, 1600], $storage->widths($id->toBase32()));
        self::assertSame([], $storage->widths(new Ulid()->toBase32()));
        $storage->delete($file);
        self::assertSame([], $storage->widths($id->toBase32()));
        self::assertNull($storage->path($variant));
    }

    public function testANameOutsideThePatternIsNeverResolved(): void
    {
        new Filesystem()->dumpFile($this->directory.'/secret.webp', 'x');

        self::assertNull(new LocalImageStorage($this->directory)->path('secret.webp'));
    }
}
