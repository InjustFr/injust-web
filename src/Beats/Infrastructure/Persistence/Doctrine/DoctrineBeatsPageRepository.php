<?php

declare(strict_types=1);

namespace App\Beats\Infrastructure\Persistence\Doctrine;

use App\Beats\Domain\BeatsPage;
use App\Beats\Domain\BeatsPageRepository;
use Doctrine\ORM\EntityManagerInterface;

final readonly class DoctrineBeatsPageRepository implements BeatsPageRepository
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function current(): BeatsPage
    {
        return $this->entityManager->find(BeatsPage::class, BeatsPage::ID) ?? BeatsPage::initial();
    }

    public function save(BeatsPage $page): void
    {
        $this->entityManager->persist($page);
    }
}
