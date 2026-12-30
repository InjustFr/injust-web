<?php

declare(strict_types=1);

namespace App\Production\Presentation\Api;

use App\Production\Application\AddPortfolioItem\AddPortfolioItem;
use App\Production\Application\AddPortfolioItem\AddPortfolioItemHandler;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/production/portfolio', name: 'api_production_portfolio_add', methods: ['POST'], format: 'json')]
final class AddPortfolioItemController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] PortfolioItemPayload $payload, AddPortfolioItemHandler $addPortfolioItem): JsonResponse
    {
        return $this->json($addPortfolioItem(new AddPortfolioItem($payload->details())), JsonResponse::HTTP_CREATED);
    }
}
