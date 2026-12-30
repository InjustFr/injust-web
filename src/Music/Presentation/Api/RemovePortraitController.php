<?php

declare(strict_types=1);

namespace App\Music\Presentation\Api;

use App\Music\Application\RemovePortrait\RemovePortrait;
use App\Music\Application\RemovePortrait\RemovePortraitHandler;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/music/portrait', name: 'api_music_portrait_remove', methods: ['DELETE'], format: 'json')]
final class RemovePortraitController extends AbstractController
{
    public function __invoke(RemovePortraitHandler $removePortrait): JsonResponse
    {
        return $this->json($removePortrait(new RemovePortrait()));
    }
}
