<?php

declare(strict_types=1);

namespace App\Beats\Presentation\Api;

use App\Beats\Application\OrderBeats\OrderBeats;
use App\Beats\Application\OrderBeats\OrderBeatsHandler;
use App\Shared\Presentation\Api\OrderPayload;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/beats/order', name: 'api_beats_order', methods: ['PUT'], format: 'json')]
final class OrderBeatsController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] OrderPayload $payload, OrderBeatsHandler $orderBeats): JsonResponse
    {
        return $this->json($orderBeats(new OrderBeats($payload->ids)));
    }
}
