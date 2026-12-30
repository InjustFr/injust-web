<?php

declare(strict_types=1);

namespace App\Sales\Presentation\Api\Orders;

use App\Sales\Application\DownloadLinks;
use App\Sales\Application\ResendConfirmation\ResendConfirmation;
use App\Sales\Application\ResendConfirmation\ResendConfirmationHandler;
use App\Sales\Application\SalesQueries;
use App\Shared\Domain\Exception\NotFound;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Requirement\Requirement;
use Symfony\Component\Uid\Ulid;

#[Route('/api/admin/orders/{id}/resend', name: 'api_orders_resend', requirements: ['id' => Requirement::ULID], methods: ['POST'], format: 'json')]
final class ResendOrderConfirmationController extends AbstractController
{
    public function __invoke(Ulid $id, ResendConfirmationHandler $resend, SalesQueries $queries, DownloadLinks $links): JsonResponse
    {
        $resend(new ResendConfirmation($id));
        $order = $queries->order($id->toBase32()) ?? throw new NotFound('order', $id->toBase32());

        return $this->json(OrderJson::detail($order, $links->forOrder($order)));
    }
}
