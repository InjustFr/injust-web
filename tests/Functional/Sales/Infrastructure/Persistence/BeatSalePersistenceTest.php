<?php

declare(strict_types=1);

namespace App\Tests\Functional\Sales\Infrastructure\Persistence;

use App\Beats\Application\SellBeat\SellBeatHandler;
use App\Beats\Domain\Beat;
use App\Beats\Domain\BeatDetails;
use App\Beats\Domain\MusicalKey;
use App\Beats\Infrastructure\Persistence\Doctrine\DoctrineBeatRepository;
use App\Sales\Application\ConfirmPayment\ConfirmPayment;
use App\Sales\Application\ConfirmPayment\ConfirmPaymentHandler;
use App\Sales\Application\InvoiceIssuer;
use App\Sales\Domain\Invoice;
use App\Sales\Domain\InvoiceSequence;
use App\Sales\Domain\Order;
use App\Sales\Domain\OrderStatus;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineInvoiceRepository;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineInvoiceSequenceRepository;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineOrderRepository;
use App\Settings\Application\SettingsQueries;
use App\Shared\Application\Atomic;
use App\Shared\Infrastructure\Persistence\Doctrine\DoctrineTransaction;
use App\Tests\Support\Sales\FakePaymentGateway;
use App\Tests\Support\Sales\RecordingSalesMails;
use App\Tests\Support\Sales\SalesExamples;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Clock\MockClock;

final class BeatSalePersistenceTest extends KernelTestCase
{
    public function testTheLicenceSnapshotAndTheConflictAreStored(): void
    {
        $entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $order = SalesExamples::paid(SalesExamples::beat(4900, true));
        $order->flagExclusiveConflict(new \DateTimeImmutable('2026-11-10 10:06:00 UTC'));
        $entityManager->persist($order);
        $entityManager->flush();
        $entityManager->clear();

        $stored = $entityManager->find(Order::class, $order->id());

        self::assertEquals($order->licence(), $stored?->licence());
        self::assertEquals(new \DateTimeImmutable('2026-11-10 10:06:00 UTC'), $stored?->exclusiveConflictAt());
        self::assertNull(SalesExamples::order()->licence());
    }

    public function testAnExclusiveSaleIsStoredOnTheLockedBeat(): void
    {
        $entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $beat = Beat::add(new BeatDetails('Riot', 'riot', 90, MusicalKey::AMinor, [], true), 0);
        $entityManager->persist($beat);
        $order = SalesExamples::order(SalesExamples::beat(49900, true, $beat->id()->toBase32()));
        $order->attachSession('cs_beat');
        $entityManager->persist($order);
        $entityManager->flush();
        $gateway = new FakePaymentGateway();
        $gateway->payments['cs_beat'] = SalesExamples::payment($order, paidAt: '2026-11-10 10:05:00 UTC');
        $transaction = new DoctrineTransaction($entityManager);

        new ConfirmPaymentHandler(new DoctrineOrderRepository($entityManager), new DoctrineInvoiceRepository($entityManager), new InvoiceIssuer(new DoctrineInvoiceSequenceRepository($entityManager), new DoctrineInvoiceRepository($entityManager), self::getContainer()->get(SettingsQueries::class)), $gateway, new RecordingSalesMails(), new MockClock('2026-11-10 10:06:00'), $transaction, $transaction, new SellBeatHandler(new DoctrineBeatRepository($entityManager)))(new ConfirmPayment('cs_beat'));
        $entityManager->clear();

        self::assertEquals(new \DateTimeImmutable('2026-11-10 10:05:00 UTC'), $entityManager->find(Beat::class, $beat->id())?->soldExclusivelyAt());
        self::assertNull($entityManager->find(Order::class, $order->id())?->exclusiveConflictAt());
    }

    public function testAFailureAfterTheBeatIsMarkedKeepsNothing(): void
    {
        $entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $beat = Beat::add(new BeatDetails('Riot', 'riot', 90, MusicalKey::AMinor, [], true), 0);
        $entityManager->persist($beat);
        $order = SalesExamples::order(SalesExamples::beat(49900, true, $beat->id()->toBase32()));
        $order->attachSession('cs_beat');
        $entityManager->persist($order);
        $entityManager->flush();
        $gateway = new FakePaymentGateway();
        $gateway->payments['cs_beat'] = SalesExamples::payment($order);
        $transaction = new DoctrineTransaction($entityManager);
        $failing = new readonly class($transaction, $entityManager) implements Atomic {
            public function __construct(private Atomic $atomic, private EntityManagerInterface $entityManager)
            {
            }

            public function atomically(callable $work): mixed
            {
                return $this->atomic->atomically(function () use ($work): never {
                    $work();
                    $this->entityManager->flush();
                    throw new \RuntimeException('After the beat is marked.');
                });
            }
        };
        $mails = new RecordingSalesMails();

        try {
            new ConfirmPaymentHandler(new DoctrineOrderRepository($entityManager), new DoctrineInvoiceRepository($entityManager), new InvoiceIssuer(new DoctrineInvoiceSequenceRepository($entityManager), new DoctrineInvoiceRepository($entityManager), self::getContainer()->get(SettingsQueries::class)), $gateway, $mails, new MockClock('2026-11-10 10:06:00'), $failing, $transaction, new SellBeatHandler(new DoctrineBeatRepository($entityManager)))(new ConfirmPayment('cs_beat'));
            self::fail('The failure was swallowed.');
        } catch (\RuntimeException $failure) {
            self::assertSame('After the beat is marked.', $failure->getMessage());
        }
        $entityManager = self::getContainer()->get(ManagerRegistry::class)->resetManager();
        self::assertInstanceOf(EntityManagerInterface::class, $entityManager);

        $stored = $entityManager->find(Order::class, $order->id());
        self::assertNull($entityManager->find(Beat::class, $beat->id())?->soldExclusivelyAt());
        self::assertSame([OrderStatus::Pending, null], [$stored?->status(), $stored?->invoiceNumber()]);
        self::assertCount(0, $entityManager->getRepository(Invoice::class)->findAll());
        self::assertNull($entityManager->find(InvoiceSequence::class, 2026));
        self::assertSame([], $mails->sent);
    }
}
