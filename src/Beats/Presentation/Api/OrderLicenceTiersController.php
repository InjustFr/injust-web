<?php

declare(strict_types=1);

namespace App\Beats\Presentation\Api;

use App\Beats\Application\OrderLicenceTiers\OrderLicenceTiers;
use App\Beats\Application\OrderLicenceTiers\OrderLicenceTiersHandler;
use App\Shared\Presentation\Api\OrderPayload;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/beats/tiers/order', name: 'api_beats_tier_order', methods: ['PUT'], format: 'json')]
final class OrderLicenceTiersController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] OrderPayload $payload, OrderLicenceTiersHandler $orderLicenceTiers): JsonResponse
    {
        return $this->json($orderLicenceTiers(new OrderLicenceTiers($payload->ids)));
    }
}
