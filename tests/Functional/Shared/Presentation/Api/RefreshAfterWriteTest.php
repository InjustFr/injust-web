<?php

declare(strict_types=1);

namespace App\Tests\Functional\Shared\Presentation\Api;

use App\Contact\Application\SendContactMessage\SendContactMessage;
use App\Contact\Application\SendContactMessage\SendContactMessageHandler;
use App\Contact\Domain\ContactTopic;
use App\Tests\Support\Json;
use App\Tests\Support\Payments\SellsOnline;
use App\Tests\Support\Sales\SalesExamples;
use App\Tests\Support\SignsInClient;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Clock\Clock;
use Symfony\Component\Clock\MockClock;

final class RefreshAfterWriteTest extends WebTestCase
{
    use SellsOnline;
    use SignsInClient;

    /**
     * @param array<string, mixed> $body
     * @param list<string>         $keys
     */
    #[DataProvider('publicWrites')]
    public function testAVisitorGetsThePlainAnswer(string $path, array $body, int $status, array $keys): void
    {
        Clock::set(new MockClock('2026-11-12 10:00:00 UTC'));
        $client = self::shop();
        self::getContainer()->get('cache.contact_limiter')->clear();
        self::getContainer()->get('cache.withdrawal_limiter')->clear();
        self::openShop();
        $order = SalesExamples::paid();
        $manager = self::getContainer()->get(EntityManagerInterface::class);
        $manager->persist($order);
        $manager->flush();
        self::getContainer()->get(SendContactMessageHandler::class)(new SendContactMessage('Joe', 'joe@example.test', ContactTopic::General, 'Mix my demo please.', 'en'));

        $client->jsonRequest('POST', $path, ['productId' => self::lesson(), 'reference' => $order->reference(), ...$body], ['HTTP_X_REFRESH' => '["/api/admin/messages","/api/admin/orders"]']);

        $response = $client->getResponse();
        self::assertStringNotContainsString('refreshed', (string) $response->getContent());
        self::assertFalse($response->headers->has('X-Refreshed'));
        self::assertFalse($response->headers->has('Set-Cookie'));
        self::assertResponseStatusCodeSame($status);
        self::assertSame($keys, array_keys(Json::decode((string) $response->getContent())));
    }

    public function testASignedInAdminGetsTheRefreshedData(): void
    {
        $client = self::signedInClient();

        $client->jsonRequest('PUT', '/api/admin/settings/sections', ['lessons' => true, 'production' => false, 'beats' => false], ['HTTP_X_REFRESH' => '["/api/admin/messages"]']);

        self::assertResponseStatusCodeSame(200);
        self::assertResponseHeaderSame('X-Refreshed', '1');
        self::assertSame([], Json::at(Json::decode((string) $client->getResponse()->getContent()), 'refreshed', '/api/admin/messages'));
    }

    /** @return iterable<string, array{string, array<string, mixed>, int, list<string>}> */
    public static function publicWrites(): iterable
    {
        yield 'contact' => ['/api/contact', ['name' => 'Ana', 'email' => 'ana@example.test', 'topic' => 'general', 'body' => 'Can you play at our party?', 'website' => ''], 201, []];
        yield 'checkout' => ['/api/checkout', ['productType' => 'lesson', 'email' => 'buyer@example.test', 'locale' => 'fr', 'consents' => self::LESSON_CONSENTS, 'cgvVersion' => 1, 'priceCents' => 4500], 201, ['url']];
        yield 'withdrawal preview' => ['/api/withdrawal/preview', ['email' => 'stripe@example.test'], 200, ['reference', 'productType', 'productLabel', 'amountCents', 'paidAt', 'lastDay']];
        yield 'withdrawal' => ['/api/withdrawal', ['email' => 'stripe@example.test', 'locale' => 'en'], 201, ['reference', 'receivedAt', 'acknowledged']];
    }
}
