<?php

declare(strict_types=1);

namespace App\Seo\Presentation\Api;

use App\Seo\Application\EditPageSeo\EditPageSeo;
use App\Seo\Application\EditPageSeo\EditPageSeoHandler;
use App\Seo\Domain\PageKey;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Requirement\EnumRequirement;

#[Route('/api/admin/seo/{key}', name: 'api_seo_edit', requirements: ['key' => new EnumRequirement(PageKey::class)], methods: ['PUT'], format: 'json')]
final class EditPageSeoController extends AbstractController
{
    public function __invoke(PageKey $key, #[MapRequestPayload] PageSeoPayload $payload, EditPageSeoHandler $editPageSeo): JsonResponse
    {
        return $this->json($editPageSeo(new EditPageSeo($key, $payload->title, $payload->description)));
    }
}
