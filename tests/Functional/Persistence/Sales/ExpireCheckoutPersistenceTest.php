<?php

declare(strict_types=1);

namespace App\Tests\Functional\Persistence\Sales;

use App\Application\Sales\ExpireCheckout\ExpireCheckout;
use App\Application\Sales\ExpireCheckout\ExpireCheckoutHandler;
use App\Domain\Sales\OrderStatus;
use App\Infrastructure\Persistence\Doctrine\DoctrineTransaction;
use App\Infrastructure\Persistence\Doctrine\Sales\DoctrineOrderRepository;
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
