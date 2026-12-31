<?php

declare(strict_types=1);

namespace App\Fixtures;

use App\Beats\Application\AddBeat\AddBeat;
use App\Beats\Application\AddBeat\AddBeatHandler;
use App\Beats\Application\AddLicenceTier\AddLicenceTier;
use App\Beats\Application\AddLicenceTier\AddLicenceTierHandler;
use App\Beats\Application\UploadBeatFile\UploadBeatFile;
use App\Beats\Application\UploadBeatFile\UploadBeatFileHandler;
use App\Beats\Application\UploadBeatPreview\UploadBeatPreview;
use App\Beats\Application\UploadBeatPreview\UploadBeatPreviewHandler;
use App\Beats\Domain\Beat;
use App\Beats\Domain\BeatDetails;
use App\Beats\Domain\LicenceTier;
use App\Beats\Domain\LicenceTierDetails;
use App\Beats\Domain\MusicalKey;
use App\Contact\Application\SendContactMessage\SendContactMessage;
use App\Contact\Application\SendContactMessage\SendContactMessageHandler;
use App\Contact\Domain\ContactTopic;
use App\Lessons\Application\AddLessonOffer\AddLessonOffer;
use App\Lessons\Application\AddLessonOffer\AddLessonOfferHandler;
use App\Lessons\Application\EditLessonsPage\EditLessonsPage;
use App\Lessons\Application\EditLessonsPage\EditLessonsPageHandler;
use App\Lessons\Domain\LessonFormat;
use App\Lessons\Domain\LessonOffer;
use App\Lessons\Domain\LessonOfferDetails;
use App\Lessons\Domain\OfferKind;
use App\Links\Application\AddBioLink\AddBioLink;
use App\Links\Application\AddBioLink\AddBioLinkHandler;
use App\Music\Application\AddRelease\AddRelease;
use App\Music\Application\AddRelease\AddReleaseHandler;
use App\Music\Application\AddSocialLink\AddSocialLink;
use App\Music\Application\AddSocialLink\AddSocialLinkHandler;
use App\Music\Application\EditMusicText\EditMusicText;
use App\Music\Application\EditMusicText\EditMusicTextHandler;
use App\Music\Application\FeatureRelease\FeatureRelease;
use App\Music\Application\FeatureRelease\FeatureReleaseHandler;
use App\Music\Application\RefreshReleaseLinks\RefreshReleaseLinks;
use App\Music\Application\RefreshReleaseLinks\RefreshReleaseLinksHandler;
use App\Music\Domain\ReleaseDetails;
use App\Music\Domain\ReleaseType;
use App\Music\Domain\Track;
use App\Production\Application\AddPortfolioItem\AddPortfolioItem;
use App\Production\Application\AddPortfolioItem\AddPortfolioItemHandler;
use App\Production\Application\AddProductionService\AddProductionService;
use App\Production\Application\AddProductionService\AddProductionServiceHandler;
use App\Production\Application\EditProductionPage\EditProductionPage;
use App\Production\Application\EditProductionPage\EditProductionPageHandler;
use App\Production\Domain\PortfolioItemDetails;
use App\Production\Domain\Pricing;
use App\Production\Domain\ProductionService;
use App\Production\Domain\ProductionServiceDetails;
use App\Production\Domain\ServiceKind;
use App\Sales\Application\CheckoutProducts;
use App\Sales\Application\ConfirmPayment\ConfirmPayment;
use App\Sales\Application\ConfirmPayment\ConfirmPaymentHandler;
use App\Sales\Application\OrderView;
use App\Sales\Application\ProductTypeSettings;
use App\Sales\Application\RefundOrder\RefundOrder;
use App\Sales\Application\RefundOrder\RefundOrderHandler;
use App\Sales\Application\RequestWithdrawal\RequestWithdrawal;
use App\Sales\Application\RequestWithdrawal\RequestWithdrawalHandler;
use App\Sales\Application\SalesQueries;
use App\Sales\Application\StartCheckout\StartCheckout;
use App\Sales\Application\StartCheckout\StartCheckoutHandler;
use App\Sales\Domain\ConsentKind;
use App\Sales\Domain\ProductType;
use App\Seo\Application\EditPageSeo\EditPageSeo;
use App\Seo\Application\EditPageSeo\EditPageSeoHandler;
use App\Seo\Domain\PageKey;
use App\Settings\Application\EditLegalIdentity\EditLegalIdentity;
use App\Settings\Application\EditLegalIdentity\EditLegalIdentityHandler;
use App\Settings\Application\InstallLegalDefaults\InstallLegalDefaults;
use App\Settings\Application\InstallLegalDefaults\InstallLegalDefaultsHandler;
use App\Settings\Application\SettingsQueries;
use App\Settings\Application\SwitchOnlineCheckout\SwitchOnlineCheckout;
use App\Settings\Application\SwitchOnlineCheckout\SwitchOnlineCheckoutHandler;
use App\Settings\Application\SwitchSections\SwitchSections;
use App\Settings\Application\SwitchSections\SwitchSectionsHandler;
use App\Settings\Domain\LegalKind;
use App\Shared\Domain\Deliverable;
use App\Shared\Domain\LocalizedText;
use App\Shared\Domain\Price;
use App\Shared\Domain\SocialNetwork;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Uid\Ulid;
use Symfony\Contracts\HttpClient\HttpClientInterface;

final class AppFixtures extends Fixture
{
    private const array ALBUM = [
        ['White Men are the Issue', 156],
        ["Don't tell me who to be", 225],
        ['She needs help', 273],
        ['Never good enough', 161],
        ['This is discrimination', 204],
        ['Little Soldiers', 234],
        ['Is it normal to be me', 257],
        ['Mr Greedy', 278],
        ["Don't know how to live my life", 182],
    ];

    private const array HOOKS = [
        "Don't tell me who to be",
        "We're past the point of no return",
        'How fucked is the system',
        'This is discrimination',
        'March against their power',
        'To bring down the ivory tower',
        'Come join the fight',
        'The time of oppression and tyrants is finally done',
    ];

    private const array SOCIAL = [
        [SocialNetwork::Instagram, 'https://instagram.com/injustmusic'],
        [SocialNetwork::Tiktok, 'https://tiktok.com/@injustmusic'],
        [SocialNetwork::Youtube, 'https://www.youtube.com/channel/UCxjrMeB6PABEF6Pg2ImBn2w'],
        [SocialNetwork::Spotify, 'https://open.spotify.com/artist/6RenEaL8VkR8isDsiHDGYw'],
        [SocialNetwork::Linktree, 'https://linktr.ee/injustmusic'],
    ];

    private const array LINKS = [
        ['Listen on Spotify', 'Écouter sur Spotify', SocialNetwork::Spotify, 'https://open.spotify.com/artist/6RenEaL8VkR8isDsiHDGYw', true],
        ['Watch on YouTube', 'Regarder sur YouTube', SocialNetwork::Youtube, 'https://www.youtube.com/channel/UCxjrMeB6PABEF6Pg2ImBn2w', false],
        ['Follow on Instagram', 'Suivre sur Instagram', SocialNetwork::Instagram, 'https://instagram.com/injustmusic', false],
        ['Follow on TikTok', 'Suivre sur TikTok', SocialNetwork::Tiktok, 'https://tiktok.com/@injustmusic', false],
    ];

    public function __construct(
        private readonly AddReleaseHandler $addRelease,
        private readonly FeatureReleaseHandler $featureRelease,
        private readonly RefreshReleaseLinksHandler $refreshReleaseLinks,
        private readonly EditMusicTextHandler $editMusicText,
        private readonly AddSocialLinkHandler $addSocialLink,
        private readonly AddBioLinkHandler $addBioLink,
        private readonly EditPageSeoHandler $editPageSeo,
        private readonly AddLessonOfferHandler $addLessonOffer,
        private readonly EditLessonsPageHandler $editLessonsPage,
        private readonly AddProductionServiceHandler $addProductionService,
        private readonly EditProductionPageHandler $editProductionPage,
        private readonly AddPortfolioItemHandler $addPortfolioItem,
        private readonly AddBeatHandler $addBeat,
        private readonly AddLicenceTierHandler $addLicenceTier,
        private readonly UploadBeatPreviewHandler $uploadBeatPreview,
        private readonly UploadBeatFileHandler $uploadBeatFile,
        private readonly SendContactMessageHandler $sendContactMessage,
        private readonly EditLegalIdentityHandler $editLegalIdentity,
        private readonly SwitchOnlineCheckoutHandler $switchOnlineCheckout,
        private readonly SwitchSectionsHandler $switchSections,
        private readonly InstallLegalDefaultsHandler $installLegalDefaults,
        private readonly StartCheckoutHandler $startCheckout,
        private readonly ConfirmPaymentHandler $confirmPayment,
        private readonly RequestWithdrawalHandler $requestWithdrawal,
        private readonly RefundOrderHandler $refundOrder,
        private readonly SalesQueries $sales,
        private readonly CheckoutProducts $products,
        private readonly HttpClientInterface $httpClient,
        private readonly SettingsQueries $settings,
        #[Autowire('%kernel.environment%')]
        private readonly string $environment,
    ) {
    }

    public function load(ObjectManager $manager): void
    {
        $this->release('White Men are the Issue', ReleaseType::Single, '2026-09-25', [self::ALBUM[0]], null, '701518909440');
        $this->release("Don't tell me who to be", ReleaseType::Single, '2026-10-16', [self::ALBUM[1]], null, '012345678905');
        $this->release('This is discrimination', ReleaseType::Single, '2026-11-06', [self::ALBUM[4]], 'https://ffm.to/this-is-discrimination', '036000291452');
        $album = $this->release('We are fucked', ReleaseType::Album, '2026-12-04', self::ALBUM, null, '123456789012');
        ($this->featureRelease)(new FeatureRelease(Ulid::fromString($album), true));

        ($this->editMusicText)(new EditMusicText(new LocalizedText('', 'Fuck the system'), new LocalizedText(), new LocalizedText(), self::HOOKS));

        foreach (self::SOCIAL as [$network, $url]) {
            ($this->addSocialLink)(new AddSocialLink($network, $url, null));
        }

        foreach (self::LINKS as [$en, $fr, $network, $url, $highlighted]) {
            ($this->addBioLink)(new AddBioLink(new LocalizedText($fr, $en), $url, $network, $highlighted, true));
        }

        ($this->editPageSeo)(new EditPageSeo(PageKey::Lessons, new LocalizedText('Cours de guitare rock et punk', 'Rock and punk guitar lessons'), new LocalizedText('Cours de guitare à domicile, chez le professeur ou en ligne.', 'Guitar lessons at your home, at the teacher or online.')));
        ($this->editPageSeo)(new EditPageSeo(PageKey::Production, new LocalizedText('Production et mix musical', 'Music production and mixing'), new LocalizedText('Enregistrement, mix et mastering pour groupes rock et punk.', 'Recording, mixing and mastering for rock and punk bands.')));

        $this->lessons();
        $this->production();
        $this->messages();

        if ('dev' === $this->environment) {
            $this->beats();
            $this->shop($manager);
        }
    }

    /** @param list<array{string, int}> $tracks */
    private function release(string $title, ReleaseType $type, string $date, array $tracks, ?string $smartLink = null, ?string $upc = null): string
    {
        $view = ($this->addRelease)(new AddRelease(new ReleaseDetails(
            $title,
            null,
            $type,
            new \DateTimeImmutable($date),
            new LocalizedText(),
            array_map(static fn (array $track, int $index) => new Track($index + 1, $track[0], $track[1]), $tracks, array_keys($tracks)),
            [],
            $smartLink,
            null,
            $upc,
        )));

        if (null !== $upc) {
            ($this->refreshReleaseLinks)(new RefreshReleaseLinks(Ulid::fromString($view->id)));
        }

        return $view->id;
    }

    private function lessons(): void
    {
        $offers = [
            ['Single lesson at my place', 'Leçon à domicile chez le professeur', OfferKind::Single, 1, LessonFormat::AtTeacher, 60, 4000],
            ['Single online lesson', 'Leçon en ligne', OfferKind::Single, 1, LessonFormat::Online, 60, 3500],
            ['Pack of 5 lessons at your home', 'Forfait 5 leçons à votre domicile', OfferKind::Pack, 5, LessonFormat::AtHome, 60, 22500],
        ];
        foreach ($offers as [$en, $fr, $kind, $sessions, $format, $minutes, $cents]) {
            ($this->addLessonOffer)(new AddLessonOffer(new LessonOfferDetails(
                new LocalizedText($fr, $en),
                new LocalizedText('Guitare rock, punk et hard rock, tous niveaux.', 'Rock, punk and hard rock guitar, all levels.'),
                $kind,
                $sessions,
                $format,
                $minutes,
                new Price($cents),
            )));
        }

        ($this->editLessonsPage)(new EditLessonsPage(
            new LocalizedText('Apprenez la guitare par les morceaux que vous aimez : riffs, accords de puissance, rythmique et solos.', 'Learn guitar through the songs you love: riffs, power chords, rhythm and solos.'),
            new LocalizedText(
                "### Faut-il avoir sa propre guitare ?\n\nOui, une guitare électrique ou acoustique pour commencer.\n\n### Quel niveau faut-il avoir ?\n\nAucun : on part de là où vous en êtes.",
                "### Do I need my own guitar?\n\nYes, an electric or acoustic guitar to begin with.\n\n### What level do I need?\n\nNone: we start from where you are.",
            ),
        ));
    }

    private function production(): void
    {
        $services = [
            ['Mixing', 'Mixage', ServiceKind::Mix, Pricing::Fixed, 12000, 7, 2],
            ['Mastering', 'Mastering', ServiceKind::Master, Pricing::Fixed, 4000, null, null],
            ['Full production', 'Production complète', ServiceKind::Production, Pricing::Quote, 30000, 30, 3],
            ['Arrangement', 'Arrangement', ServiceKind::Arrangement, Pricing::Quote, 0, null, null],
        ];
        foreach ($services as [$en, $fr, $kind, $pricing, $cents, $days, $revisions]) {
            ($this->addProductionService)(new AddProductionService(new ProductionServiceDetails(
                new LocalizedText($fr, $en),
                new LocalizedText('Rock, punk et hard rock, du maquette au master.', 'Rock, punk and hard rock, from demo to master.'),
                $kind,
                $pricing,
                new Price($cents),
                $days,
                $revisions,
            )));
        }

        ($this->editProductionPage)(new EditProductionPage(
            new LocalizedText('Mixage, mastering et production de vos morceaux rock, punk et hard rock.', 'Mixing, mastering and production for your rock, punk and hard rock tracks.'),
            new LocalizedText(
                "1. **Brief** Vous m'envoyez vos pistes et vos références.\n2. **Mix** Je vous envoie une première version.\n3. **Révisions** On ajuste ensemble.\n4. **Livraison** Fichiers finaux.",
                "1. **Brief** Send me your stems and references.\n2. **Mix** I send you a first version.\n3. **Revisions** We adjust together.\n4. **Delivery** Final files.",
            ),
            new LocalizedText(
                "### Quels fichiers fournir ?\n\nLes pistes séparées en WAV.\n\n### Combien de révisions ?\n\nSelon l'offre, de 2 à 3.",
                "### Which files should I send?\n\nSeparate WAV stems.\n\n### How many revisions?\n\nDepending on the offer, 2 to 3.",
            ),
        ));

        $works = [
            ['White Men are the Issue', [ServiceKind::Production, ServiceKind::Mix], 2026],
            ["Don't tell me who to be", [ServiceKind::Mix, ServiceKind::Master], 2026],
            ['We are fucked', [ServiceKind::Recording, ServiceKind::MixMaster], 2026],
        ];
        foreach ($works as [$title, $roles, $year]) {
            ($this->addPortfolioItem)(new AddPortfolioItem(new PortfolioItemDetails($title, 'Injust', $roles, $year, null)));
        }
    }

    private function beats(): void
    {
        $tiers = [
            ['Basic', 'Basique', 2900, [Deliverable::Mp3], false, 50000, 2500, 1],
            ['Premium', 'Premium', 5900, [Deliverable::Mp3, Deliverable::Wav], false, 500000, 10000, 3],
            ['Exclusive', 'Exclusive', 49900, [Deliverable::Mp3, Deliverable::Wav, Deliverable::Stems], true, null, null, null],
        ];
        foreach ($tiers as [$en, $fr, $cents, $deliverables, $exclusive, $streams, $copies, $videos]) {
            ($this->addLicenceTier)(new AddLicenceTier(new LicenceTierDetails(
                new LocalizedText($fr, $en),
                new Price($cents),
                new LocalizedText('Usage commercial selon la licence.', 'Commercial use as the licence allows.'),
                $deliverables,
                $exclusive,
                $streams,
                $copies,
                $videos,
            )));
        }

        /** @var list<array{string, int, MusicalKey, list<string>, list<Deliverable>}> $beats */
        $beats = [
            ['Riot Static', 148, MusicalKey::EMinor, ['punk', 'aggressive'], [Deliverable::Mp3, Deliverable::Wav]],
            ['Concrete Hymn', 172, MusicalKey::DMinor, ['hard rock', 'anthem'], [Deliverable::Mp3]],
            ['Ivory Tower', 128, MusicalKey::AMinor, ['protest', 'dark', 'punk'], [Deliverable::Mp3, Deliverable::Wav, Deliverable::Stems]],
            ['Last Call', 95, MusicalKey::GMajor, ['slow', 'melodic'], []],
        ];
        foreach ($beats as [$title, $bpm, $key, $tags, $files]) {
            $beat = ($this->addBeat)(new AddBeat(new BeatDetails($title, null, $bpm, $key, $tags, true)));
            $id = Ulid::fromString($beat->id);
            ($this->uploadBeatPreview)(new UploadBeatPreview($id, $this->audioFile($this->silentMp3()), $title.'.mp3'));
            foreach ($files as $deliverable) {
                ($this->uploadBeatFile)(new UploadBeatFile($id, $deliverable, $this->audioFile(match ($deliverable) {
                    Deliverable::Mp3 => $this->silentMp3(),
                    Deliverable::Wav => 'RIFF'."\x24\0\0\0".'WAVE',
                    Deliverable::Stems => "PK\x03\x04",
                }), $title.'.'.('stems' === $deliverable->value ? 'zip' : $deliverable->value)));
            }
        }
    }

    private function silentMp3(): string
    {
        return str_repeat("\xFF\xFB\x90\x00".str_repeat("\0", 413), 380);
    }

    private function audioFile(string $content): string
    {
        $path = tempnam(sys_get_temp_dir(), 'fixture');
        file_put_contents($path, $content);

        return $path;
    }

    private function messages(): void
    {
        ($this->sendContactMessage)(new SendContactMessage('Alex Example', 'alex@example.com', ContactTopic::General, 'Hello, when is the album out? Looking forward to it.', 'en'));
        ($this->sendContactMessage)(new SendContactMessage('Camille Exemple', 'camille@example.com', ContactTopic::Lessons, 'Bonjour, je cherche des cours de guitare le samedi matin.', 'fr'));
    }

    private function shop(ObjectManager $manager): void
    {
        ($this->editLegalIdentity)(new EditLegalIdentity(
            'Demo Artist',
            'EI',
            '123456782',
            "1 rue de l'Exemple\n75000 Paris",
            'demo@example.com',
            '+33 1 23 45 67 89',
            'Demo Artist',
            'Demo Mediator',
            'https://mediator.example.com',
            'Demo Host',
            "2 avenue de l'Hébergeur\n75000 Paris",
            '+33 1 98 76 54 32',
        ));
        ($this->installLegalDefaults)(new InstallLegalDefaults());
        ($this->switchSections)(new SwitchSections(true, true, true));
        ($this->switchOnlineCheckout)(new SwitchOnlineCheckout(true));

        $this->paidOrder(ProductType::Lesson, $this->first($manager, LessonOffer::class, [])->id()->toBase32(), 'buyer-one@example.com', 'fr');
        $this->paidOrder(ProductType::Production, $this->first($manager, ProductionService::class, ['pricing' => Pricing::Fixed])->id()->toBase32(), 'buyer-two@example.com', 'en');

        $premium = $manager->getRepository(LicenceTier::class)->findBy([], ['position' => 'ASC'])[1] ?? throw new \LogicException(LicenceTier::class);
        $this->paidOrder(ProductType::Beat, $manager->getRepository(Beat::class)->findOneBy(['title' => 'Riot Static'])?->id()->toBase32() ?? throw new \LogicException(Beat::class), 'buyer-five@example.com', 'en', $premium->id()->toBase32());

        $withdrawn = $this->paidOrder(ProductType::Lesson, $this->first($manager, LessonOffer::class, [])->id()->toBase32(), 'buyer-three@example.com', 'en');
        ($this->requestWithdrawal)(new RequestWithdrawal($withdrawn->reference, 'buyer-three@example.com', 'Buyer Three', 'I changed my mind.', 'en'));

        $refunded = $this->paidOrder(ProductType::Production, $this->first($manager, ProductionService::class, ['pricing' => Pricing::Fixed])->id()->toBase32(), 'buyer-four@example.com', 'fr');
        ($this->refundOrder)(new RefundOrder(Ulid::fromString($refunded->id), intdiv($refunded->price->cents, 2), 'Partial refund, service not delivered in full.'));
    }

    /**
     * @template T of object
     *
     * @param class-string<T>      $class
     * @param array<string, mixed> $criteria
     *
     * @return T
     */
    private function first(ObjectManager $manager, string $class, array $criteria): object
    {
        return $manager->getRepository($class)->findOneBy($criteria, ['position' => 'ASC']) ?? throw new \LogicException($class);
    }

    private function paidOrder(ProductType $type, string $productId, string $email, string $locale, ?string $tierId = null): OrderView
    {
        $started = ($this->startCheckout)(new StartCheckout($type, $productId, $locale, $email, array_map(static fn (ConsentKind $kind) => $kind->value, $type->requiredConsents()), $this->settings->legalDocument(ProductTypeSettings::termsOf($type))->version, $tierId, null === $tierId ? null : $this->settings->legalDocument(LegalKind::Licence)->version, $this->products->find($type, $productId, $locale, $tierId)?->price->cents));
        $session = basename((string) parse_url($started->url, \PHP_URL_PATH));
        $this->httpClient->request('POST', 'https://api.stripe.com/v1/test_helpers/checkout/sessions/'.$session.'/pay')->getContent();
        ($this->confirmPayment)(new ConfirmPayment($session));

        return $this->sales->orders()[0];
    }
}
