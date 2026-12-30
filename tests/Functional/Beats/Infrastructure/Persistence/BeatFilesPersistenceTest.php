<?php

declare(strict_types=1);

namespace App\Tests\Functional\Beats\Infrastructure\Persistence;

use App\Beats\Application\RemoveBeatFile\RemoveBeatFile;
use App\Beats\Application\RemoveBeatFile\RemoveBeatFileHandler;
use App\Beats\Application\UploadBeatFile\UploadBeatFile;
use App\Beats\Application\UploadBeatFile\UploadBeatFileHandler;
use App\Beats\Application\UploadCheck;
use App\Beats\Domain\Beat;
use App\Beats\Domain\BeatDetails;
use App\Beats\Domain\BeatFile;
use App\Beats\Domain\MusicalKey;
use App\Beats\Infrastructure\Persistence\Doctrine\DoctrineBeatRepository;
use App\Shared\Application\PrivateFileStorage;
use App\Shared\Application\StoredFile;
use App\Shared\Domain\Deliverable;
use App\Shared\Infrastructure\Persistence\Doctrine\DoctrineTransaction;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bridge\Doctrine\Types\UlidType;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class BeatFilesPersistenceTest extends KernelTestCase
{
    private EntityManagerInterface $entityManager;

    private Beat $beat;

    protected function setUp(): void
    {
        $this->entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $this->beat = Beat::add(new BeatDetails('Riot', null, 140, MusicalKey::AMinor), 0);
        $this->entityManager->persist($this->beat);
        $this->entityManager->flush();
    }

    public function testTwoFilesUploadedAtTheSameTimeAreBothKept(): void
    {
        $files = self::createStub(PrivateFileStorage::class);
        $files->method('store')->willReturnCallback(function (): StoredFile {
            $this->anotherRequestStores(['mp3' => self::file('mp3')]);

            return new StoredFile('wav', 'Riot.wav', 12, 'audio/x-wav');
        });
        $upload = (string) tempnam(sys_get_temp_dir(), 'beat');
        file_put_contents($upload, "RIFF\x24\x00\x00\x00WAVEfmt ");

        new UploadBeatFileHandler(new DoctrineBeatRepository($this->entityManager), new UploadCheck(['wav' => 100]), $files, new DoctrineTransaction($this->entityManager))(new UploadBeatFile($this->beat->id(), Deliverable::Wav, $upload, 'Riot.wav'));

        unlink($upload);
        self::assertSame(['mp3', 'wav'], $this->storedFiles());
    }

    public function testAFileUploadedWhileAnotherIsRemovedIsKept(): void
    {
        $this->beat->useFile(Deliverable::Mp3, BeatFile::fromArray(self::file('mp3')));
        $this->entityManager->flush();
        $this->anotherRequestStores(['mp3' => self::file('mp3'), 'wav' => self::file('wav')]);

        new RemoveBeatFileHandler(new DoctrineBeatRepository($this->entityManager), self::createStub(PrivateFileStorage::class), new DoctrineTransaction($this->entityManager))(new RemoveBeatFile($this->beat->id(), Deliverable::Mp3));

        self::assertSame(['wav'], $this->storedFiles());
    }

    /** @return array{id: string, originalName: string, size: int, mimeType: string} */
    private static function file(string $id): array
    {
        return ['id' => $id, 'originalName' => 'Riot.'.$id, 'size' => 12, 'mimeType' => 'audio/mpeg'];
    }

    /** @param array<string, array{id: string, originalName: string, size: int, mimeType: string}> $files */
    private function anotherRequestStores(array $files): void
    {
        $this->entityManager->getConnection()->update('beat', ['files' => $files], ['id' => $this->beat->id()], ['files' => 'json', 'id' => UlidType::NAME]);
    }

    /** @return list<string> */
    private function storedFiles(): array
    {
        $this->entityManager->clear();
        $names = array_map(static fn (BeatFile $file): string => $file->id, new DoctrineBeatRepository($this->entityManager)->get($this->beat->id())->files());
        sort($names);

        return $names;
    }
}
