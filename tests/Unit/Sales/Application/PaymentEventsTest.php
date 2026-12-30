<?php

declare(strict_types=1);

namespace App\Tests\Unit\Sales\Application;

use App\Sales\Application\ExpireCheckout\ExpireCheckout;
use App\Sales\Application\ExpireCheckout\ExpireCheckoutHandler;
use App\Sales\Domain\Exception\OrderNotFound;
use App\Sales\Domain\OrderStatus;
use App\Tests\Support\Sales\InMemoryOrders;
use App\Tests\Support\Sales\Journal;
use App\Tests\Support\Sales\RecordingTransaction;
use App\Tests\Support\Sales\SalesExamples;
use PHPUnit\Framework\TestCase;

final class PaymentEventsTest extends TestCase
{
    public function testAnAbandonedCheckoutExpiresItsOrder(): void
    {
        $journal = new Journal();
        $orders = new InMemoryOrders($journal);
        $order = SalesExamples::order();
        $order->attachSession('cs_1');
        $orders->add($order);

        new ExpireCheckoutHandler($orders, new RecordingTransaction($journal))(new ExpireCheckout('cs_1'));

        self::assertSame(OrderStatus::Expired, $order->status());
        self::assertSame(['begin', 'lock order cs_1', 'end'], $journal->entries);
    }

    public function testAnUnknownCheckoutIsReported(): void
    {
        $this->expectExceptionObject(new OrderNotFound('session', 'cs_x'));

        new ExpireCheckoutHandler(new InMemoryOrders(), new RecordingTransaction(new Journal()))(new ExpireCheckout('cs_x'));
    }
}
