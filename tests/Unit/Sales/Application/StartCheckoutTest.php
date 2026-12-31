<?php

declare(strict_types=1);

namespace App\Tests\Unit\Sales\Application;

use App\Beats\Application\BeatsQueries;
use App\Beats\Application\BeatTierView;
use App\Beats\Application\BeatView;
use App\Beats\Application\LicenceTierView;
use App\Beats\Domain\Beat;
use App\Beats\Domain\BeatDetails;
use App\Beats\Domain\BeatFile;
use App\Beats\Domain\LicenceTier;
use App\Beats\Domain\LicenceTierDetails;
use App\Beats\Domain\MusicalKey;
use App\Lessons\Application\LessonOfferView;
use App\Lessons\Application\LessonsQueries;
use App\Lessons\Domain\LessonFormat;
use App\Lessons\Domain\LessonOffer;
use App\Lessons\Domain\LessonOfferDetails;
use App\Lessons\Domain\OfferKind;
use App\Production\Application\ProductionQueries;
use App\Production\Application\ProductionServiceView;
use App\Production\Domain\Pricing;
use App\Production\Domain\ProductionService;
use App\Production\Domain\ProductionServiceDetails;
use App\Production\Domain\ServiceKind;
use App\Sales\Application\CheckoutProducts;
use App\Sales\Application\CheckoutRequest;
use App\Sales\Application\StartCheckout\CheckoutChecks;
use App\Sales\Application\StartCheckout\CheckoutConsents;
use App\Sales\Application\StartCheckout\CheckoutStarted;
use App\Sales\Application\StartCheckout\DocumentSnapshot;
use App\Sales\Application\StartCheckout\StartCheckout;
use App\Sales\Application\StartCheckout\StartCheckoutHandler;
use App\Sales\Domain\Consent;
use App\Sales\Domain\ConsentKind;
use App\Sales\Domain\Exception\CheckoutClosed;
use App\Sales\Domain\Exception\LicenceChanged;
use App\Sales\Domain\Exception\MissingConsent;
use App\Sales\Domain\Exception\PaymentUnavailable;
use App\Sales\Domain\Exception\ProductUnavailable;
use App\Sales\Domain\Exception\SectionClosed;
use App\Sales\Domain\Exception\TermsChanged;
use App\Sales\Domain\Order;
use App\Sales\Domain\OrderStatus;
use App\Sales\Domain\ProductType;
use App\Sales\Domain\Terms;
use App\Settings\Application\LegalDocumentHtml;
use App\Settings\Application\LegalDocumentView;
use App\Settings\Application\SettingsQueries;
use App\Settings\Application\SettingsView;
use App\Settings\Domain\LegalDocument;
use App\Settings\Domain\LegalIdentity;
use App\Settings\Domain\LegalKind;
use App\Settings\Domain\Settings;
use App\Shared\Application\LegalMarkdown;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Deliverable;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;
use App\Tests\Support\Sales\FakeCheckoutUrls;
use App\Tests\Support\Sales\FakeConsentTexts;
use App\Tests\Support\Sales\FakePaymentGateway;
use App\Tests\Support\Sales\InMemoryOrders;
use App\Tests\Support\Sales\Journal;
use App\Tests\Support\Sales\RecordingTransaction;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Clock\MockClock;

final class StartCheckoutTest extends TestCase
{
    private const array SERVICE_CONSENTS = ['terms', 'early-start', 'pro-rata'];
    private const array BEAT_CONSENTS = ['terms', 'digital-waiver', 'licence'];

    private BeatView $beat;

    private LicenceTierView $tier;

    private Settings $settings;

    private LessonOfferView $lesson;

    private ProductionServiceView $fixed;

    private ProductionServiceView $quote;

    private InMemoryOrders $orders;

    private FakePaymentGateway $gateway;

    private Journal $journal;

    private ?LocalizedText $cgvBody = null;

    protected function setUp(): void
    {
        $this->settings = Settings::initial();
        $this->settings->editLegalIdentity(new LegalIdentity('Louis Injust', 'EI', '443061841', '1 rue du Son', 'louis@injust.test', '+33600000000', 'Louis', 'Médiateur', 'https://mediator.test', 'OVH', 'Roubaix', '+33972101007'));
        $this->settings->enableOnlineCheckout();
        $this->settings->switchSections(true, true, true);
        $this->lesson = LessonOfferView::of(LessonOffer::add(new LessonOfferDetails(new LocalizedText('Cours en ligne', 'Online lesson'), new LocalizedText(), OfferKind::Single, 1, LessonFormat::Online, 60, new Price(4500)), 0));
        $this->fixed = ProductionServiceView::of(ProductionService::add(new ProductionServiceDetails(new LocalizedText('Mixage', 'Mixing'), new LocalizedText(), ServiceKind::Mix, Pricing::Fixed, new Price(12000)), 0));
        $this->quote = ProductionServiceView::of(ProductionService::add(new ProductionServiceDetails(new LocalizedText('Production', 'Production'), new LocalizedText(), ServiceKind::Production, Pricing::Quote, new Price(0)), 1));
        $beat = Beat::add(new BeatDetails('Riot', 'riot', 90, MusicalKey::AMinor, [], true), 0);
        $beat->usePreview(new BeatFile('01JCPREV1EW000000000000000', 'preview.mp3', 1, 'audio/mpeg'));
        $beat->useFile(Deliverable::Mp3, new BeatFile('01JCMP3000000000000000000A', 'a.mp3', 1, 'audio/mpeg'));
        $this->beat = BeatView::of($beat);
        $this->tier = LicenceTierView::of(LicenceTier::add(new LicenceTierDetails(new LocalizedText('Premium FR', 'Premium'), new Price(5900), new LocalizedText(), [Deliverable::Mp3]), 0));
        $this->journal = new Journal();
        $this->orders = new InMemoryOrders();
        $this->gateway = new FakePaymentGateway();
    }

    public function testAPendingOrderIsCreatedThenSentToThePaymentPage(): void
    {
        $started = $this->start(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', ' buyer@example.test ', self::SERVICE_CONSENTS, 3, priceCents: 4500));

        $order = $this->onlyOrder();
        self::assertSame([$order->id()->toBase32(), 'https://pay.test/cs_1'], [$started->orderId, $started->url]);
        self::assertSame([OrderStatus::Pending, ProductType::Lesson, $this->lesson->id, 'Online lesson', 'online', 4500, 'en', 'buyer@example.test', 3, 'cs_1'], [$order->status(), $order->productType(), $order->productId(), $order->productLabel(), $order->productFormat(), $order->price()->cents, $order->locale(), $order->email(), $order->cgvVersion(), $order->checkoutSessionId()]);
        self::assertEquals([
            new Consent(ConsentKind::Terms, 'en:terms:v3', new \DateTimeImmutable('2026-11-10 10:00:00')),
            new Consent(ConsentKind::EarlyStart, 'en:early-start:v3', new \DateTimeImmutable('2026-11-10 10:00:00')),
            new Consent(ConsentKind::ProRata, 'en:pro-rata:v3', new \DateTimeImmutable('2026-11-10 10:00:00')),
        ], $order->consents());
        self::assertEquals([new CheckoutRequest(
            $order->id()->toBase32(),
            $order->reference(),
            'Online lesson',
            4500,
            'eur',
            'en',
            'buyer@example.test',
            'https://injust.test/en/checkout/success?order='.$order->id()->toBase32(),
            'https://injust.test/en/checkout/cancel?order='.$order->id()->toBase32(),
        )], $this->gateway->requests);
        self::assertEquals(new Terms(3, new LocalizedText('CGV v3'), new \DateTimeImmutable('2026-11-01 09:00:00')), $order->terms());
        self::assertSame(['commit', 'commit'], $this->journal->entries);
    }

    public function testAFixedPriceServiceIsSoldInTheOrderLocale(): void
    {
        $this->start(new StartCheckout(ProductType::Production, $this->fixed->id, 'fr', '', self::SERVICE_CONSENTS, 5, priceCents: 12000));

        $order = $this->onlyOrder();
        self::assertSame(['Mixage', null, 12000, 5, 'fr:terms:v5'], [$order->productLabel(), $order->productFormat(), $order->price()->cents, $order->cgvVersion(), $order->consents()[0]->text]);
        self::assertNull($this->gateway->requests[0]->email);
    }

    public function testTheAcceptedTermsAreFrozenWithTheSellerIdentityOfTheDay(): void
    {
        $this->cgvBody = new LocalizedText('CGV de {name} ({siren}), {siteUrl}, {updatedAt}, {unknown}', 'Terms of {name}, {updatedAt}');

        $this->start(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500));

        $body = $this->onlyOrder()->terms()->body;
        self::assertSame(['CGV de Louis Injust (443061841), https://injust.test, 1 novembre 2026, {unknown}', 'Terms of Louis Injust, November 1, 2026'], [$body->fr, $body->en]);
    }

    public function testAnEmptyLanguageOfTheTermsStaysEmpty(): void
    {
        $this->cgvBody = new LocalizedText('Vendeur {name}');

        $this->start(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500));

        $body = $this->onlyOrder()->terms()->body;
        self::assertSame(['Vendeur Louis Injust', ''], [$body->fr, $body->en]);
    }

    public function testTermsEditedAfterThePageWasShownMustBeReadAgain(): void
    {
        $this->refused(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', self::SERVICE_CONSENTS, 2, priceCents: 4500), new TermsChanged());
    }

    public function testNothingIsSoldWhileOnlineCheckoutIsOff(): void
    {
        $this->settings->disableOnlineCheckout();

        $this->refused(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500), new CheckoutClosed());
    }

    public function testNothingIsSoldFromASectionThatIsOff(): void
    {
        $this->settings->switchSections(false, true, true);

        $this->refused(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500), new SectionClosed());
    }

    public function testAQuoteServiceIsNeverSold(): void
    {
        $this->refused(new StartCheckout(ProductType::Production, $this->quote->id, 'en', '', self::SERVICE_CONSENTS, 5, priceCents: 12000), new ProductUnavailable());
    }

    public function testAnUnknownProductIsNotSold(): void
    {
        $this->refused(new StartCheckout(ProductType::Lesson, $this->fixed->id, 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500), new ProductUnavailable());
    }

    public function testABeatIsOrderedForItsTierWithTheLicenceTextFrozen(): void
    {
        $this->start(new StartCheckout(ProductType::Beat, $this->beat->id, 'fr', '', self::BEAT_CONSENTS, 5, $this->tier->id, 2, priceCents: 5900));

        $order = $this->onlyOrder();
        self::assertSame([ProductType::Beat, $this->beat->id, 'Riot — Premium FR', null, 5900, 5], [$order->productType(), $order->productId(), $order->productLabel(), $order->productFormat(), $order->price()->cents, $order->cgvVersion()]);
        self::assertSame(['fr:terms:v5', 'fr:digital-waiver:v5', 'fr:licence:v2'], array_map(static fn (Consent $consent): string => $consent->text, $order->consents()));
        $licence = $order->licence();
        self::assertNotNull($licence);
        self::assertSame([$this->beat->id, 'Riot', 'riot', $this->tier->id, false, [Deliverable::Mp3]], [$licence->beat->beatId, $licence->beat->title, $licence->beat->slug, $licence->beat->tierId, $licence->beat->exclusive, $licence->beat->deliverables]);
        self::assertEquals(new Terms(2, new LocalizedText('Licence de Louis Injust (443061841)', 'Licence of Louis Injust'), new \DateTimeImmutable('2026-11-01 09:00:00')), $licence->terms);
        self::assertSame('Riot — Premium FR', $this->gateway->requests[0]->label);
    }

    public function testALicenceEditedAfterThePageWasShownMustBeReadAgain(): void
    {
        $this->refused(new StartCheckout(ProductType::Beat, $this->beat->id, 'en', '', self::BEAT_CONSENTS, 5, $this->tier->id, 1, priceCents: 5900), new LicenceChanged());
    }

    public function testABeatIsNotSoldWithoutTheLicenceVersionShown(): void
    {
        $this->refused(new StartCheckout(ProductType::Beat, $this->beat->id, 'en', '', self::BEAT_CONSENTS, 5, $this->tier->id, priceCents: 5900), new LicenceChanged());
    }

    public function testABeatIsNotSoldWithoutATier(): void
    {
        $this->refused(new StartCheckout(ProductType::Beat, $this->beat->id, 'en', '', self::BEAT_CONSENTS, 5, priceCents: 5900), new ProductUnavailable());
    }

    public function testABeatIsNotSoldWhileTheBeatsSectionIsOff(): void
    {
        $this->settings->switchSections(true, true, false);

        $this->refused(new StartCheckout(ProductType::Beat, $this->beat->id, 'en', '', self::BEAT_CONSENTS, 5, $this->tier->id, 2, priceCents: 5900), new SectionClosed());
    }

    public function testABeatNeedsTheLicenceConsent(): void
    {
        $this->refused(new StartCheckout(ProductType::Beat, $this->beat->id, 'en', '', ['terms', 'digital-waiver'], 5, $this->tier->id, 2, priceCents: 5900), new MissingConsent());
    }

    public function testEveryRequiredConsentMustBeTicked(): void
    {
        $this->refused(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', ['terms', 'early-start', 'licence', 'nonsense'], 3, priceCents: 4500), new MissingConsent());
    }

    public function testExtraConsentsAreIgnored(): void
    {
        $this->start(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', ['licence', ...self::SERVICE_CONSENTS, 'terms', 'nonsense'], 3, priceCents: 4500));

        self::assertSame([ConsentKind::Terms, ConsentKind::EarlyStart, ConsentKind::ProRata], array_map(static fn (Consent $consent): ConsentKind => $consent->kind, $this->onlyOrder()->consents()));
    }

    public function testTheOrderExpiresWhenThePaymentPageCannotBeOpened(): void
    {
        $this->gateway->down = true;

        try {
            $this->start(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500));
            self::fail('The checkout started without a payment page.');
        } catch (PaymentUnavailable) {
        }

        self::assertSame(OrderStatus::Expired, $this->onlyOrder()->status());
        self::assertNull($this->onlyOrder()->checkoutSessionId());
        self::assertSame(['commit', 'commit'], $this->journal->entries);
    }

    public function testTheOrderIsSavedBeforeThePaymentPageAndAgainWithItsSession(): void
    {
        $this->gateway->onStart = fn () => $this->journal->write('payment page');
        $transaction = self::createStub(Transaction::class);
        $transaction->method('commit')->willReturnCallback(fn () => $this->journal->write('save '.($this->onlyOrder()->checkoutSessionId() ?? 'without session')));

        $this->start(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500), $transaction);

        self::assertSame(['save without session', 'payment page', 'save cs_1'], $this->journal->entries);
    }

    public function testAClosedCheckoutIsReportedBeforeAClosedSection(): void
    {
        $this->settings->disableOnlineCheckout();
        $this->settings->switchSections(false, true, true);

        $this->refused(new StartCheckout(ProductType::Lesson, $this->lesson->id, 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500), new CheckoutClosed());
    }

    public function testAClosedSectionIsReportedBeforeAnUnavailableProduct(): void
    {
        $this->settings->switchSections(false, true, true);

        $this->refused(new StartCheckout(ProductType::Lesson, 'nope', 'en', '', self::SERVICE_CONSENTS, 3, priceCents: 4500), new SectionClosed());
    }

    public function testAnUnavailableProductIsReportedBeforeChangedTerms(): void
    {
        $this->refused(new StartCheckout(ProductType::Lesson, 'nope', 'en', '', self::SERVICE_CONSENTS, 2, priceCents: 4500), new ProductUnavailable());
    }

    public function testChangedTermsAreReportedBeforeAChangedLicence(): void
    {
        $this->refused(new StartCheckout(ProductType::Beat, $this->beat->id, 'en', '', self::BEAT_CONSENTS, 4, $this->tier->id, 1, priceCents: 5900), new TermsChanged());
    }

    public function testAChangedLicenceIsReportedBeforeAMissingConsent(): void
    {
        $this->refused(new StartCheckout(ProductType::Beat, $this->beat->id, 'en', '', [], 5, $this->tier->id, 1, priceCents: 5900), new LicenceChanged());
    }

    private function refused(StartCheckout $command, \Throwable $expected): void
    {
        try {
            $this->start($command);
            self::fail('The checkout started.');
        } catch (\Throwable $refusal) {
            self::assertEquals($expected, $refusal);
        }

        self::assertSame([], $this->orders->orders);
        self::assertSame([], $this->gateway->requests);
        self::assertSame([], $this->journal->entries);
    }

    private function start(StartCheckout $command, ?Transaction $transaction = null): CheckoutStarted
    {
        $lessons = self::createStub(LessonsQueries::class);
        $lessons->method('offer')->willReturnCallback(fn (string $id): ?LessonOfferView => $id === $this->lesson->id ? $this->lesson : null);
        $production = self::createStub(ProductionQueries::class);
        $production->method('service')->willReturnCallback(fn (string $id): ?ProductionServiceView => [$this->fixed->id => $this->fixed, $this->quote->id => $this->quote][$id] ?? null);
        $beats = self::createStub(BeatsQueries::class);
        $beats->method('beat')->willReturnCallback(fn (string $id): ?BeatView => $id === $this->beat->id ? $this->beat : null);
        $beats->method('tiersFor')->willReturnCallback(fn (string $id): array => $id === $this->beat->id ? [new BeatTierView($this->tier, true)] : []);
        $settings = self::createStub(SettingsQueries::class);
        $settings->method('current')->willReturnCallback(fn (): SettingsView => SettingsView::of($this->settings));
        $settings->method('legalDocument')->willReturnCallback(function (LegalKind $kind): LegalDocumentView {
            $document = LegalDocument::draft($kind, new LocalizedText('CGV'), new \DateTimeImmutable('2026-10-01 09:00:00'));
            if (LegalKind::Licence === $kind) {
                $document->edit(new LocalizedText('Licence de {name} ({siren})', 'Licence of {name}'), new \DateTimeImmutable('2026-11-01 09:00:00'));

                return LegalDocumentView::of($document);
            }
            foreach (range(2, LegalKind::CgvLessons === $kind ? 3 : 5) as $version) {
                $document->edit($this->cgvBody ?? new LocalizedText('CGV v'.$version), new \DateTimeImmutable('2026-11-01 09:00:00'));
            }

            return LegalDocumentView::of($document);
        });

        $snapshot = new DocumentSnapshot($settings, new LegalDocumentHtml(new LegalMarkdown()), 'https://injust.test');

        return new StartCheckoutHandler(
            new CheckoutChecks($settings, new CheckoutProducts($lessons, $production, $beats), $snapshot),
            new CheckoutConsents(new FakeConsentTexts()),
            new FakeCheckoutUrls(),
            $this->orders,
            $this->gateway,
            new MockClock('2026-11-10 10:00:00'),
            $transaction ?? new RecordingTransaction($this->journal),
        )($command);
    }

    private function onlyOrder(): Order
    {
        self::assertCount(1, $this->orders->orders);

        return array_values($this->orders->orders)[0];
    }
}
