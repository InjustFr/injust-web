<?php

declare(strict_types=1);

namespace App\Tests\Unit\Sales\Domain;

use App\Sales\Domain\Exception\CheckoutClosed;
use App\Sales\Domain\Exception\MissingConsent;
use App\Sales\Domain\Exception\NoMatchingOrder;
use App\Sales\Domain\Exception\OrderNotFound;
use App\Sales\Domain\Exception\OrderNotPaid;
use App\Sales\Domain\Exception\PaymentMismatch;
use App\Sales\Domain\Exception\PaymentUnavailable;
use App\Sales\Domain\Exception\PriceChanged;
use App\Sales\Domain\Exception\ProductUnavailable;
use App\Sales\Domain\Exception\RefundBeforePayment;
use App\Sales\Domain\Exception\RefundUnavailable;
use App\Sales\Domain\Exception\SectionClosed;
use App\Sales\Domain\Exception\TermsChanged;
use App\Sales\Domain\Exception\WithdrawalNotAllowed;
use App\Shared\Domain\Exception\DomainException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class SalesExceptionsTest extends TestCase
{
    /** @return iterable<string, array{\Closure(): DomainException, string, array<string, float|string>}> */
    public static function exceptions(): iterable
    {
        yield 'checkout closed' => [static fn (): DomainException => new CheckoutClosed(), 'sales.checkout_closed', []];
        yield 'section closed' => [static fn (): DomainException => new SectionClosed(), 'sales.section_closed', []];
        yield 'product unavailable' => [static fn (): DomainException => new ProductUnavailable(), 'sales.product_unavailable', []];
        yield 'missing consent' => [static fn (): DomainException => new MissingConsent(), 'sales.missing_consent', []];
        yield 'terms changed' => [static fn (): DomainException => new TermsChanged(), 'sales.terms_changed', []];
        yield 'price changed' => [static fn (): DomainException => new PriceChanged(4550), 'sales.price_changed', ['price' => 45.5]];
        yield 'payment unavailable' => [static fn (): DomainException => new PaymentUnavailable(), 'sales.payment_unavailable', []];
        yield 'payment mismatch' => [static fn (): DomainException => new PaymentMismatch('INJ-AAAAAA'), 'sales.payment_mismatch', ['reference' => 'INJ-AAAAAA']];
        yield 'order not paid' => [static fn (): DomainException => new OrderNotPaid('INJ-AAAAAA'), 'sales.order_not_paid', ['reference' => 'INJ-AAAAAA']];
        yield 'withdrawal not allowed' => [static fn (): DomainException => new WithdrawalNotAllowed('INJ-AAAAAA'), 'sales.withdrawal_not_allowed', ['reference' => 'INJ-AAAAAA']];
        yield 'no matching order' => [static fn (): DomainException => new NoMatchingOrder(), 'sales.no_matching_order', []];
        yield 'refund before payment' => [static fn (): DomainException => new RefundBeforePayment('INJ-AAAAAA'), 'sales.refund_before_payment', ['reference' => 'INJ-AAAAAA']];
        yield 'refund unavailable' => [static fn (): DomainException => new RefundUnavailable(), 'sales.refund_unavailable', []];
        yield 'order not found' => [static fn (): DomainException => new OrderNotFound('payment', 'pi_1'), 'sales.order_not_found', ['by' => 'payment', 'id' => 'pi_1']];
    }

    /**
     * @param \Closure(): DomainException $raise
     * @param array<string, float|string> $parameters
     */
    #[DataProvider('exceptions')]
    public function testEachRefusalCarriesItsTranslationKeyAndParameters(\Closure $raise, string $key, array $parameters): void
    {
        $exception = $raise();

        self::assertSame([$key, $parameters], [$exception->getMessage(), $exception->parameters()]);
    }
}
