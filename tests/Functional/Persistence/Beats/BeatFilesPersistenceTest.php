<?php

declare(strict_types=1);

namespace App\Tests\Functional\Persistence\Beats;

use App\Application\Beats\RemoveBeatFile\RemoveBeatFile;
use App\Application\Beats\RemoveBeatFile\RemoveBeatFileHandler;
use App\Application\Beats\UploadBeatFile\UploadBeatFile;
use App\Application\Beats\UploadBeatFile\UploadBeatFileHandler;
use App\Application\Beats\UploadCheck;
use App\Application\Shared\PrivateFileStorage;
use App\Application\Shared\StoredFile;
use App\Domain\Beats\Beat;
use App\Domain\Beats\BeatDetails;
use App\Domain\Beats\BeatFile;
use App\Domain\Beats\Deliverable;
use App\Domain\Beats\MusicalKey;
use App\Infrastructure\Persistence\Doctrine\Beats\DoctrineBeatRepository;
use App\Infrastructure\Persistence\Doctrine\DoctrineTransaction;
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
