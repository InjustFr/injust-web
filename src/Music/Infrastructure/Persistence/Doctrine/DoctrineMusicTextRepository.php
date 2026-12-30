<?php

declare(strict_types=1);

namespace App\Music\Infrastructure\Persistence\Doctrine;

use App\Music\Domain\MusicText;
use App\Music\Domain\MusicTextRepository;
use Doctrine\ORM\EntityManagerInterface;

final readonly class DoctrineMusicTextRepository implements MusicTextRepository
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function current(): MusicText
    {
        return $this->entityManager->find(MusicText::class, MusicText::ID) ?? MusicText::initial();
    }

    public function save(MusicText $text): void
    {
        $this->entityManager->persist($text);
    }
}
