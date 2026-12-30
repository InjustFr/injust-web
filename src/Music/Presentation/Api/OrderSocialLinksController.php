<?php

declare(strict_types=1);

namespace App\Music\Presentation\Api;

use App\Music\Application\OrderSocialLinks\OrderSocialLinks;
use App\Music\Application\OrderSocialLinks\OrderSocialLinksHandler;
use App\Shared\Presentation\Api\OrderPayload;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/music/links/order', name: 'api_music_link_order', methods: ['PUT'], format: 'json')]
final class OrderSocialLinksController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] OrderPayload $payload, OrderSocialLinksHandler $orderSocialLinks): JsonResponse
    {
        return $this->json($orderSocialLinks(new OrderSocialLinks($payload->ids)));
    }
}
