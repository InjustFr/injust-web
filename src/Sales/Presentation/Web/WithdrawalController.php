<?php

declare(strict_types=1);

namespace App\Sales\Presentation\Web;

use App\Site\Presentation\SitePage;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\AsController;
use Symfony\Component\Routing\Attribute\Route;

#[AsController]
#[Route(path: ['en' => '/withdrawal', 'fr' => '/fr/withdrawal'], name: 'withdrawal', methods: ['GET'])]
final readonly class WithdrawalController
{
    public function __construct(private SitePage $page)
    {
    }

    public function __invoke(): Response
    {
        return $this->page->render('site/withdrawal.html.twig');
    }
}
