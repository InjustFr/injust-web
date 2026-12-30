<?php

declare(strict_types=1);

namespace App\Sales\Presentation\Web;

use App\Identity\Presentation\Web\Security\SecurityHeaders;
use App\Lessons\Application\LessonsQueries;
use App\Production\Application\ProductionQueries;
use App\Sales\Application\CheckoutProducts;
use App\Sales\Application\ProductTypeSettings;
use App\Sales\Domain\ProductType;
use App\Sales\Domain\Purchasable;
use App\Settings\Application\LegalDocumentView;
use App\Settings\Application\SettingsQueries;
use App\Settings\Domain\LegalKind;
use App\Shared\Domain\Exception\NotFound;
use App\Site\Presentation\PriceFormat;
use App\Site\Presentation\SitePage;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\AsController;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Requirement\EnumRequirement;

#[AsController]
#[Route(path: ['en' => '/checkout/{productType}/{productId}', 'fr' => '/fr/checkout/{productType}/{productId}'], name: 'checkout', requirements: ['productType' => new EnumRequirement(ProductType::class)], methods: ['GET'])]
final readonly class CheckoutController
{
    public function __construct(
        private SettingsQueries $settings,
        private CheckoutProducts $products,
        private LessonsQueries $lessons,
        private ProductionQueries $production,
        private CheckoutTierOptions $tierOptions,
        private PriceFormat $prices,
        private SitePage $page,
    ) {
    }

    public function __invoke(Request $request, ProductType $productType, string $productId): Response
    {
        $locale = $request->getLocale();
        $product = $this->sellable($productType, $productId, $locale, $request->query->getString('tier'));
        $licence = null === $product->beat
            ? ['tier_options' => []]
            : [...$this->tierOptions->page($productId, $locale), 'licence' => $this->legal(LegalKind::Licence)];

        $response = $this->page->render('site/checkout.html.twig', [
            'section' => ProductTypeSettings::sectionOf($productType),
            'product' => $product,
            'price' => $this->prices->format($product->price->cents, $locale),
            'lesson' => ProductType::Lesson === $productType ? $this->lessons->offer($productId) : null,
            'service' => ProductType::Production === $productType ? $this->production->service($productId) : null,
            'tier' => $product->beat,
            'cgv' => $this->legal(ProductTypeSettings::termsOf($productType)),
            ...$licence,
        ]);
        $response->headers->set('X-Robots-Tag', SecurityHeaders::NOINDEX);

        return $response;
    }

    private function legal(LegalKind $kind): LegalDocumentView
    {
        try {
            return $this->settings->legalDocument($kind);
        } catch (NotFound $notFound) {
            throw new NotFoundHttpException(previous: $notFound);
        }
    }

    private function sellable(ProductType $type, string $id, string $locale, string $tierId): Purchasable
    {
        $settings = $this->settings->current();
        $product = $settings->onlineCheckout && $settings->isEnabled(ProductTypeSettings::sectionOf($type)) ? $this->products->find($type, $id, $locale, $tierId) : null;

        return $product ?? throw new NotFoundHttpException();
    }
}
