<?php

declare(strict_types=1);

namespace App\Settings\Presentation\Api;

use App\Settings\Application\EditGeneralSettings\EditGeneralSettings;
use App\Settings\Application\EditGeneralSettings\EditGeneralSettingsHandler;
use App\Shared\Domain\VatMentions;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/admin/settings/general', name: 'api_settings_general', methods: ['PUT'], format: 'json')]
final class EditGeneralSettingsController extends AbstractController
{
    public function __invoke(#[MapRequestPayload] GeneralSettingsPayload $payload, EditGeneralSettingsHandler $editGeneralSettings): JsonResponse
    {
        $vat = $payload->vatMentions;

        return $this->json($editGeneralSettings(new EditGeneralSettings(
            $payload->contactEmail,
            $payload->bookingUrl,
            new VatMentions($vat->consumer, $vat->euBusiness, $vat->nonEuBusiness),
            $payload->seoTitle,
            $payload->seoDescription,
            $payload->searchIndexing,
            $payload->googleSiteVerification,
        )));
    }
}
