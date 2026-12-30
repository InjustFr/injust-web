<?php

declare(strict_types=1);

namespace App\Tests\Functional\Sales\Infrastructure\Persistence;

use App\Sales\Application\RecordRefund\RecordRefund;
use App\Sales\Application\RecordRefund\RecordRefundHandler;
use App\Sales\Application\StripeRefund;
use App\Sales\Domain\CreditNote;
use App\Sales\Domain\InvoiceSequence;
use App\Sales\Domain\Order;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineCreditNoteRepository;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineInvoiceRepository;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineInvoiceSequenceRepository;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineOrderRepository;
use App\Shared\Infrastructure\Persistence\Doctrine\DoctrineTransaction;
use App\Tests\Support\Sales\DocumentExamples;
use App\Tests\Support\Sales\FakePaymentGateway;
use App\Tests\Support\Sales\RecordingSalesMails;
use App\Tests\Support\Sales\SalesExamples;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Clock\MockClock;

final class RecordRefundPersistenceTest extends KernelTestCase
{
    public function testTwoRefundsRecordedTogetherGetConsecutiveCreditNoteNumbers(): void
    {
        $entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $sequences = new DoctrineInvoiceSequenceRepository($entityManager);
        $order = SalesExamples::paid(SalesExamples::lesson(4500));
        new DoctrineOrderRepository($entityManager)->add($order);
        $transaction = new DoctrineTransaction($entityManager);
        $transaction->atomically(static fn () => new DoctrineInvoiceRepository($entityManager)->add(DocumentExamples::invoiceOf($order, $sequences->lock(2026)->next())));
        $entityManager->clear();

        new RecordRefundHandler(new DoctrineOrderRepository($entityManager), new DoctrineInvoiceRepository($entityManager), $sequences, new DoctrineCreditNoteRepository($entityManager), new FakePaymentGateway(), new RecordingSalesMails(), new MockClock('2026-11-12 09:00:00 UTC'), $transaction, $transaction)(new RecordRefund('pi_'.$order->reference(), [new StripeRefund('re_1', 1500, 'succeeded'), new StripeRefund('re_2', 1000, 'succeeded')]));
        $entityManager->clear();

        $numbers = array_map(static fn (CreditNote $note): string => $note->number(), $entityManager->getRepository(CreditNote::class)->findBy([], ['number' => 'ASC']));
        self::assertSame(['2026-0002', '2026-0003'], $numbers);
        self::assertSame(3, $entityManager->find(InvoiceSequence::class, 2026)?->last());
        self::assertSame(2500, $entityManager->find(Order::class, $order->id())?->refundedCents());
    }
}
