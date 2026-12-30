<?php

declare(strict_types=1);

namespace App\Links\Presentation\Api;

use App\Links\Application\OrderBioLinks\OrderBioLinks;
use App\Links\Application\OrderBioLinks\OrderBioLinksHandler;
use App\Shared\Presentation\Api\OrderPayload;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/links/order', name: 'api_links_order', methods: ['PUT'], format: 'json')]
final class OrderBioLinksController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] OrderPayload $payload, OrderBioLinksHandler $orderBioLinks): JsonResponse
    {
        return $this->json($orderBioLinks(new OrderBioLinks($payload->ids)));
    }
}
