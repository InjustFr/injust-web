<?php

declare(strict_types=1);

namespace App\Beats\Presentation\Api;

use App\Beats\Application\AddLicenceTier\AddLicenceTier;
use App\Beats\Application\AddLicenceTier\AddLicenceTierHandler;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/beats/tiers', name: 'api_beats_tier_add', methods: ['POST'], format: 'json')]
final class AddLicenceTierController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] LicenceTierPayload $payload, AddLicenceTierHandler $addLicenceTier): JsonResponse
    {
        return $this->json($addLicenceTier(new AddLicenceTier($payload->details())), JsonResponse::HTTP_CREATED);
    }
}
