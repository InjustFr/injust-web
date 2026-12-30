<?php

declare(strict_types=1);

namespace App\Tests\Support\Sales;

use App\Sales\Domain\Consent;
use App\Sales\Domain\Customer;
use App\Sales\Domain\LicenceSnapshot;
use App\Sales\Domain\LicensedBeat;
use App\Sales\Domain\Order;
use App\Sales\Domain\PaymentDetails;
use App\Sales\Domain\ProductType;
use App\Sales\Domain\Purchasable;
use App\Sales\Domain\Terms;
use App\Shared\Domain\Deliverable;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;

final class SalesExamples
{
    public static function lesson(int $cents = 4500, ?string $format = 'online', string $id = '01JCLESSON0000000000000000'): Purchasable
    {
        return new Purchasable(ProductType::Lesson, $id, 'Cours de guitare', new Price($cents), $format);
    }

    public static function production(int $cents = 12000, string $id = '01JCSERVICE000000000000000'): Purchasable
    {
        return new Purchasable(ProductType::Production, $id, 'Mixage', new Price($cents));
    }

    public const string BEAT_ID = '01JCBEAT000000000000000000';
    public const string TIER_ID = '01JCT1ER000000000000000000';

    public static function beat(int $cents = 3000, bool $exclusive = false, string $id = self::BEAT_ID): Purchasable
    {
        return new Purchasable(ProductType::Beat, $id, 'Riot beat', new Price($cents), null, self::licensedBeat($exclusive, $id));
    }

    /** @param list<Deliverable> $deliverables */
    public static function licensedBeat(bool $exclusive = false, string $id = self::BEAT_ID, array $deliverables = [Deliverable::Mp3, Deliverable::Wav]): LicensedBeat
    {
        return new LicensedBeat($id, 'Riot', 'riot', self::TIER_ID, new LocalizedText('Premium FR', 'Premium'), $exclusive, $deliverables, 10000, null, 1);
    }

    public static function licence(int $version = 2): Terms
    {
        return new Terms($version, new LocalizedText('Licence v'.$version, 'Licence EN v'.$version), new \DateTimeImmutable('2026-11-02 09:00:00 UTC'));
    }

    /** @return list<Consent> */
    public static function consents(ProductType $type, string $at = '2026-11-10 10:00:00'): array
    {
        return array_map(static fn ($kind): Consent => new Consent($kind, 'Texte '.$kind->value, new \DateTimeImmutable($at)), $type->requiredConsents());
    }

    public static function order(?Purchasable $product = null, string $at = '2026-11-10 10:00:00', string $locale = 'fr', string $email = 'buyer@example.test'): Order
    {
        $product ??= self::lesson();

        return self::place($product, $locale, $email, self::consents($product->type, $at), new \DateTimeImmutable($at));
    }

    /** @param list<Consent> $consents */
    public static function place(Purchasable $product, string $locale, string $email, array $consents, \DateTimeImmutable $at): Order
    {
        return null === $product->beat
            ? Order::place($product, $locale, $email, $consents, self::terms(), $at)
            : Order::placeBeat($product, new LicenceSnapshot($product->beat, self::licence()), $locale, $email, $consents, self::terms(), $at);
    }

    public static function terms(int $version = 3): Terms
    {
        return new Terms($version, new LocalizedText('CGV v'.$version, 'Terms v'.$version), new \DateTimeImmutable('2026-11-01 09:00:00 UTC'));
    }

    public static function customer(string $country = 'FR', ?string $vatId = null, ?string $company = null, string $name = 'Test Buyer', ?string $cardCountry = 'FR'): Customer
    {
        return new Customer($name, 'stripe@example.test', $country, '1 rue du Son', '', '75000', 'Paris', null, $company, $vatId, $cardCountry);
    }

    public static function payment(Order $order, ?Customer $customer = null, string $paidAt = '2026-11-10 10:05:00', ?int $cents = null, string $currency = 'eur'): PaymentDetails
    {
        return new PaymentDetails($order->checkoutSessionId() ?? 'cs_test', 'pi_'.$order->reference(), $cents ?? $order->price()->cents, $currency, $customer ?? self::customer(), new \DateTimeImmutable($paidAt));
    }

    public static function paid(?Purchasable $product = null, ?Customer $customer = null, string $paidAt = '2026-11-10 10:05:00', string $session = 'cs_test'): Order
    {
        $order = self::order($product, $paidAt);
        $order->attachSession($session);
        $order->pay(self::payment($order, $customer, $paidAt));

        return $order;
    }
}
