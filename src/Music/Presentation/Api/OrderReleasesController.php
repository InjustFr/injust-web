<?php

declare(strict_types=1);

namespace App\Music\Presentation\Api;

use App\Music\Application\OrderReleases\OrderReleases;
use App\Music\Application\OrderReleases\OrderReleasesHandler;
use App\Shared\Presentation\Api\OrderPayload;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/music/releases/order', name: 'api_music_release_order', methods: ['PUT'], format: 'json')]
final class OrderReleasesController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] OrderPayload $payload, OrderReleasesHandler $orderReleases): JsonResponse
    {
        return $this->json($orderReleases(new OrderReleases($payload->ids)));
    }
}
