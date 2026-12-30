<?php

declare(strict_types=1);

namespace App\Tests\Functional\Sales\Infrastructure\Persistence;

use App\Beats\Domain\Beat;
use App\Beats\Domain\BeatDetails;
use App\Beats\Domain\MusicalKey;
use App\Beats\Infrastructure\Persistence\Doctrine\DoctrineBeatRepository;
use App\Sales\Application\ConfirmPayment\ConfirmPayment;
use App\Sales\Application\ConfirmPayment\ConfirmPaymentHandler;
use App\Sales\Domain\Order;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineInvoiceRepository;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineInvoiceSequenceRepository;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineOrderRepository;
use App\Settings\Domain\SettingsRepository;
use App\Shared\Infrastructure\Persistence\Doctrine\DoctrineTransaction;
use App\Tests\Support\Sales\FakePaymentGateway;
use App\Tests\Support\Sales\RecordingSalesMails;
use App\Tests\Support\Sales\SalesExamples;
use Doctrine\ORM\EntityManagerInterface;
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

        new ConfirmPaymentHandler(new DoctrineOrderRepository($entityManager), new DoctrineInvoiceRepository($entityManager), new DoctrineInvoiceSequenceRepository($entityManager), self::getContainer()->get(SettingsRepository::class), $gateway, new RecordingSalesMails(), new MockClock('2026-11-10 10:06:00'), $transaction, $transaction, new DoctrineBeatRepository($entityManager))(new ConfirmPayment('cs_beat'));
        $entityManager->clear();

        self::assertEquals(new \DateTimeImmutable('2026-11-10 10:05:00 UTC'), $entityManager->find(Beat::class, $beat->id())?->soldExclusivelyAt());
        self::assertNull($entityManager->find(Order::class, $order->id())?->exclusiveConflictAt());
    }
}
