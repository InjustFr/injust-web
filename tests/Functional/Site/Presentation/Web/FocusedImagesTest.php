<?php

declare(strict_types=1);

namespace App\Tests\Functional\Site\Presentation\Web;

use App\Beats\Application\AddBeat\AddBeat;
use App\Beats\Application\AddBeat\AddBeatHandler;
use App\Beats\Application\UploadBeatCover\UploadBeatCover;
use App\Beats\Application\UploadBeatCover\UploadBeatCoverHandler;
use App\Beats\Application\UploadBeatPreview\UploadBeatPreview;
use App\Beats\Application\UploadBeatPreview\UploadBeatPreviewHandler;
use App\Beats\Domain\BeatDetails;
use App\Beats\Domain\MusicalKey;
use App\Music\Application\AddRelease\AddRelease;
use App\Music\Application\AddRelease\AddReleaseHandler;
use App\Music\Application\FeatureRelease\FeatureRelease;
use App\Music\Application\FeatureRelease\FeatureReleaseHandler;
use App\Music\Application\UploadPortrait\UploadPortrait;
use App\Music\Application\UploadPortrait\UploadPortraitHandler;
use App\Music\Application\UploadReleaseCover\UploadReleaseCover;
use App\Music\Application\UploadReleaseCover\UploadReleaseCoverHandler;
use App\Music\Domain\Platform;
use App\Music\Domain\PlatformLink;
use App\Music\Domain\ReleaseDetails;
use App\Music\Domain\ReleaseType;
use App\Production\Application\AddPortfolioItem\AddPortfolioItem;
use App\Production\Application\AddPortfolioItem\AddPortfolioItemHandler;
use App\Production\Application\UploadPortfolioCover\UploadPortfolioCover;
use App\Production\Application\UploadPortfolioCover\UploadPortfolioCoverHandler;
use App\Production\Domain\PortfolioItemDetails;
use App\Production\Domain\ServiceKind;
use App\Settings\Domain\SiteImage;
use App\Shared\Application\SetImageFocus\SetImageFocus;
use App\Shared\Application\SetImageFocus\SetImageFocusHandler;
use App\Shared\Domain\LocalizedText;
use App\Tests\Support\Json;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Clock\Clock;
use Symfony\Component\Clock\MockClock;
use Symfony\Component\Uid\Ulid;

final class FocusedImagesTest extends WebTestCase
{
    use ConfiguresSite;

    protected function setUp(): void
    {
        Clock::set(new MockClock('2026-11-10 09:00:00'));
    }

    public function testTheHeroPhotoTheReleaseCoverAndThePortraitCarryTheirFocus(): void
    {
        $client = self::createClient();
        self::upload(SiteImage::Hero);
        $release = self::getContainer()->get(AddReleaseHandler::class)(new AddRelease(new ReleaseDetails('Riot', null, ReleaseType::Single, new \DateTimeImmutable('2026-09-25'), new LocalizedText(), [], [], null, null, null)));
        self::getContainer()->get(UploadReleaseCoverHandler::class)(new UploadReleaseCover(Ulid::fromString($release->id), self::fern()));
        self::getContainer()->get(UploadPortraitHandler::class)(new UploadPortrait(self::fern()));

        $crawler = $client->request('GET', '/');
        $focus = [
            '.hero-photo' => [20, 30],
            '.release-cover img' => [80, 70],
            'img.portrait' => [0, 100],
        ];
        foreach ($focus as $selector => [$x, $y]) {
            $src = (string) $crawler->filter($selector)->attr('src');
            self::getContainer()->get(SetImageFocusHandler::class)(new SetImageFocus(basename($src, '.webp'), $x, $y));
        }

        $crawler = $client->request('GET', '/');

        self::assertSame('hero-photo fx-20 fy-30', $crawler->filter('.hero-photo')->attr('class'));
        self::assertSame('fx-80 fy-70', $crawler->filter('.release-cover img')->attr('class'));
        self::assertSame('portrait fx-0 fy-100', $crawler->filter('img.portrait')->attr('class'));
    }

    public function testTheHeroReleaseTheListenPageThePortfolioAndTheBeatsCarryTheirFocus(): void
    {
        $client = self::createClient();
        self::switchSections(false, true, true);
        $release = self::getContainer()->get(AddReleaseHandler::class)(new AddRelease(new ReleaseDetails('Riot', null, ReleaseType::Single, new \DateTimeImmutable('2026-09-25'), new LocalizedText(), [], [new PlatformLink(Platform::Bandcamp, 'https://injust.bandcamp.com/track/riot')], null, null)))->id;
        self::getContainer()->get(UploadReleaseCoverHandler::class)(new UploadReleaseCover(Ulid::fromString($release), self::fern()));
        self::getContainer()->get(FeatureReleaseHandler::class)(new FeatureRelease(Ulid::fromString($release), true));
        $work = self::getContainer()->get(AddPortfolioItemHandler::class)(new AddPortfolioItem(new PortfolioItemDetails('Burn', 'The Rioters', [ServiceKind::Mix], 2025, null)))->id;
        self::getContainer()->get(UploadPortfolioCoverHandler::class)(new UploadPortfolioCover(Ulid::fromString($work), self::fern()));
        $beat = Ulid::fromString(self::getContainer()->get(AddBeatHandler::class)(new AddBeat(new BeatDetails('Static', null, 140, MusicalKey::AMinor, [], true)))->id);
        $preview = tempnam(sys_get_temp_dir(), 'beat');
        self::assertIsString($preview);
        file_put_contents($preview, "ID3\x04\x00\x00\x00\x00\x00\x00beat");
        self::getContainer()->get(UploadBeatPreviewHandler::class)(new UploadBeatPreview($beat, $preview, 'static.mp3'));
        self::getContainer()->get(UploadBeatCoverHandler::class)(new UploadBeatCover($beat, self::fern()));
        $focus = [
            '/' => ['.hero-release-cover', 15, 85],
            '/production' => ['.work-cover img', 100, 0],
            '/beats' => ['.beat-cover img', 25, 75],
        ];
        foreach ($focus as $page => [$selector, $x, $y]) {
            $src = (string) $client->request('GET', $page)->filter($selector)->attr('src');
            self::getContainer()->get(SetImageFocusHandler::class)(new SetImageFocus(basename($src, '.webp'), $x, $y));
        }

        self::assertSame('hero-release-cover fx-15 fy-85', $client->request('GET', '/')->filter('.hero-release-cover')->attr('class'));
        self::assertSame('fx-15 fy-85', $client->request('GET', '/listen/riot')->filter('.listen-cover img')->attr('class'));
        self::assertSame('fx-100 fy-0', $client->request('GET', '/production')->filter('.work-cover img')->attr('class'));
        $crawler = $client->request('GET', '/beats');
        self::assertSame('fx-25 fy-75', $crawler->filter('.beat-cover img')->attr('class'));
        $row = Json::array(Json::array(Json::decode((string) $crawler->filter('.beat-catalogue')->attr('data-props')), 'rows'), 0);
        self::assertSame('fx-25 fy-75', $row['coverClass']);
    }

    public function testACenteredImageKeepsItsPlainClasses(): void
    {
        $client = self::createClient();
        self::upload(SiteImage::Hero);

        $crawler = $client->request('GET', '/');

        self::assertSame('hero-photo', $crawler->filter('.hero-photo')->attr('class'));
    }

    private static function fern(): string
    {
        return \dirname(__DIR__, 4).'/Fixtures/large-fern.png';
    }
}
