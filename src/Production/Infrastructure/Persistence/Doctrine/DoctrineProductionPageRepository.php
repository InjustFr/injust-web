<?php

declare(strict_types=1);

namespace App\Production\Infrastructure\Persistence\Doctrine;

use App\Production\Domain\ProductionPage;
use App\Production\Domain\ProductionPageRepository;
use Doctrine\ORM\EntityManagerInterface;

final readonly class DoctrineProductionPageRepository implements ProductionPageRepository
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function current(): ProductionPage
    {
        return $this->entityManager->find(ProductionPage::class, ProductionPage::ID) ?? ProductionPage::initial();
    }

    public function save(ProductionPage $page): void
    {
        $this->entityManager->persist($page);
    }
}
