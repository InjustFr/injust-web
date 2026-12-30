<?php

declare(strict_types=1);

namespace App\Settings\Infrastructure\Persistence\Doctrine;

use App\Settings\Domain\LegalDocument;
use App\Settings\Domain\LegalDocumentRepository;
use App\Settings\Domain\LegalKind;
use App\Shared\Domain\Exception\NotFound;
use Doctrine\ORM\EntityManagerInterface;

final readonly class DoctrineLegalDocumentRepository implements LegalDocumentRepository
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function add(LegalDocument $document): void
    {
        $this->entityManager->persist($document);
    }

    public function find(LegalKind $kind): ?LegalDocument
    {
        return $this->entityManager->find(LegalDocument::class, $kind);
    }

    public function get(LegalKind $kind): LegalDocument
    {
        return $this->find($kind) ?? throw new NotFound('legal_document', $kind->value);
    }

    public function all(): array
    {
        return array_values(array_filter(array_map($this->find(...), LegalKind::cases())));
    }
}
