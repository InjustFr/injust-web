<?php

declare(strict_types=1);

namespace App\Sales\Application\StartCheckout;

use App\Sales\Domain\Terms;
use App\Settings\Application\LegalDocumentHtml;
use App\Settings\Application\LegalDocumentView;
use App\Settings\Application\SettingsQueries;
use App\Shared\Domain\LocalizedText;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

final readonly class DocumentSnapshot
{
    public function __construct(
        private SettingsQueries $settings,
        private LegalDocumentHtml $legal,
        #[Autowire(env: 'DEFAULT_URI')]
        private string $siteUrl,
    ) {
    }

    public function of(LegalDocumentView $document): Terms
    {
        $settings = $this->settings->current();

        return new Terms($document->version, new LocalizedText($this->legal->fill($document, $settings, 'fr', $this->siteUrl), $this->legal->fill($document, $settings, 'en', $this->siteUrl)), $document->updatedAt);
    }
}
