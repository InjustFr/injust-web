<?php

declare(strict_types=1);

namespace App\Settings\Presentation\Web;

use App\Settings\Application\SettingsQueries;
use App\Settings\Domain\Section;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Security\Core\Authorization\AuthorizationCheckerInterface;

final readonly class SectionGate
{
    public function __construct(
        private SettingsQueries $settings,
        private AuthorizationCheckerInterface $authorization,
    ) {
    }

    public function hiddenFromVisitors(Section $section): bool
    {
        if ($this->settings->current()->isEnabled($section)) {
            return false;
        }
        if (!$this->authorization->isGranted('ROLE_USER')) {
            throw new NotFoundHttpException();
        }

        return true;
    }
}
