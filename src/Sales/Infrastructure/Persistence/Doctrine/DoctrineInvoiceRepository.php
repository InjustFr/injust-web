<?php

declare(strict_types=1);

namespace App\Sales\Infrastructure\Persistence\Doctrine;

use App\Sales\Domain\Invoice;
use App\Sales\Domain\InvoiceRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Uid\Ulid;

final readonly class DoctrineInvoiceRepository implements InvoiceRepository
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function add(Invoice $invoice): void
    {
        $this->entityManager->persist($invoice);
    }

    public function forOrder(Ulid $orderId): ?Invoice
    {
        return $this->entityManager->getRepository(Invoice::class)->findOneBy(['orderId' => $orderId, 'creditedInvoiceNumber' => null]);
    }
}
