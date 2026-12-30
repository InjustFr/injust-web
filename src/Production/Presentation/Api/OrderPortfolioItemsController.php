<?php

declare(strict_types=1);

namespace App\Production\Presentation\Api;

use App\Production\Application\OrderPortfolioItems\OrderPortfolioItems;
use App\Production\Application\OrderPortfolioItems\OrderPortfolioItemsHandler;
use App\Shared\Presentation\Api\OrderPayload;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/production/portfolio/order', name: 'api_production_portfolio_order', methods: ['PUT'], format: 'json')]
final class OrderPortfolioItemsController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] OrderPayload $payload, OrderPortfolioItemsHandler $orderPortfolioItems): JsonResponse
    {
        return $this->json($orderPortfolioItems(new OrderPortfolioItems($payload->ids)));
    }
}
