<?php

declare(strict_types=1);

namespace App\Beats\Presentation\Api;

use App\Beats\Application\RemoveBeatFile\RemoveBeatFile;
use App\Beats\Application\RemoveBeatFile\RemoveBeatFileHandler;
use App\Shared\Domain\Deliverable;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Requirement\EnumRequirement;
use Symfony\Component\Routing\Requirement\Requirement;
use Symfony\Component\Uid\Ulid;

#[Route('/api/admin/beats/{id}/files/{deliverable}', name: 'api_beats_file_remove', requirements: ['id' => Requirement::ULID, 'deliverable' => new EnumRequirement(Deliverable::class)], methods: ['DELETE'], format: 'json')]
final class RemoveBeatFileController extends AbstractController
{
    public function __invoke(Ulid $id, Deliverable $deliverable, RemoveBeatFileHandler $removeBeatFile): JsonResponse
    {
        return $this->json($removeBeatFile(new RemoveBeatFile($id, $deliverable)));
    }
}
