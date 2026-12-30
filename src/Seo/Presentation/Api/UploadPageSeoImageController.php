<?php

declare(strict_types=1);

namespace App\Seo\Presentation\Api;

use App\Seo\Application\UploadPageSeoImage\UploadPageSeoImage;
use App\Seo\Application\UploadPageSeoImage\UploadPageSeoImageHandler;
use App\Seo\Domain\PageKey;
use App\Shared\Domain\Exception\UnsupportedImage;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Requirement\EnumRequirement;

#[Route('/api/admin/seo/{key}/image', name: 'api_seo_image_upload', requirements: ['key' => new EnumRequirement(PageKey::class)], methods: ['POST'], format: 'json')]
final class UploadPageSeoImageController extends AbstractController
{
    public function __invoke(PageKey $key, Request $request, UploadPageSeoImageHandler $uploadPageSeoImage): JsonResponse
    {
        $file = $request->files->get('file');
        if (!$file instanceof UploadedFile || !$file->isValid()) {
            throw new UnsupportedImage();
        }

        return $this->json($uploadPageSeoImage(new UploadPageSeoImage($key, $file->getPathname())));
    }
}
