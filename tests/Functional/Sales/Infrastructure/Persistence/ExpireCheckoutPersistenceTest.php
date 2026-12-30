<?php

declare(strict_types=1);

namespace App\Tests\Functional\Sales\Infrastructure\Persistence;

use App\Sales\Application\ExpireCheckout\ExpireCheckout;
use App\Sales\Application\ExpireCheckout\ExpireCheckoutHandler;
use App\Sales\Domain\OrderStatus;
use App\Sales\Infrastructure\Persistence\Doctrine\DoctrineOrderRepository;
use App\Shared\Infrastructure\Persistence\Doctrine\DoctrineTransaction;
use App\Tests\Support\Sales\SalesExamples;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bridge\Doctrine\Types\UlidType;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class ExpireCheckoutPersistenceTest extends KernelTestCase
{
    public function testAnOrderPaidMeanwhileStaysPaid(): void
    {
        $entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $orders = new DoctrineOrderRepository($entityManager);
        $order = SalesExamples::order();
        $order->attachSession('cs_race');
        $orders->add($order);
        $entityManager->flush();
        $entityManager->getConnection()->update('sales_order', ['status' => 'paid'], ['id' => $order->id()], ['id' => UlidType::NAME]);

        new ExpireCheckoutHandler($orders, new DoctrineTransaction($entityManager))(new ExpireCheckout('cs_race'));

        $entityManager->clear();
        self::assertSame(OrderStatus::Paid, $orders->get($order->id())->status());
    }
}
