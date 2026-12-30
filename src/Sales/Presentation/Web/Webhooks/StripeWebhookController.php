<?php

declare(strict_types=1);

namespace App\Sales\Presentation\Web\Webhooks;

use App\Sales\Application\ConfirmPayment\ConfirmPayment;
use App\Sales\Application\ConfirmPayment\ConfirmPaymentHandler;
use App\Sales\Application\ExpireCheckout\ExpireCheckout;
use App\Sales\Application\ExpireCheckout\ExpireCheckoutHandler;
use App\Sales\Application\RecordRefund\RecordRefund;
use App\Sales\Application\RecordRefund\RecordRefundHandler;
use App\Sales\Domain\Exception\OrderNotFound;
use App\Sales\Domain\Exception\RefundBeforePayment;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\AsController;
use Symfony\Component\Routing\Attribute\Route;

#[AsController]
#[Route('/webhooks/stripe', name: 'webhook_stripe', methods: ['POST'])]
final readonly class StripeWebhookController
{
    private const array PAID = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];
    private const array REFUNDED = ['charge.refunded', 'charge.refund.updated'];

    public function __construct(
        private StripeSignature $signature,
        private ConfirmPaymentHandler $confirmPayment,
        private ExpireCheckoutHandler $expireCheckout,
        private RecordRefundHandler $recordRefund,
    ) {
    }

    public function __invoke(Request $request): Response
    {
        $payload = $request->getContent();
        $event = $this->signature->verify($payload, $request->headers->get('Stripe-Signature')) ? StripeEvent::parse($payload) : null;
        if (null === $event) {
            return new Response('', Response::HTTP_BAD_REQUEST);
        }

        try {
            $this->handle($event);
        } catch (OrderNotFound|RefundBeforePayment) {
            return new Response('', \in_array($event->type, self::REFUNDED, true) ? Response::HTTP_SERVICE_UNAVAILABLE : Response::HTTP_OK);
        }

        return new Response();
    }

    private function handle(StripeEvent $event): void
    {
        if (\in_array($event->type, self::PAID, true) && 'paid' === $event->text('payment_status')) {
            ($this->confirmPayment)(new ConfirmPayment($event->text('id')));
        } elseif ('checkout.session.expired' === $event->type) {
            ($this->expireCheckout)(new ExpireCheckout($event->text('id')));
        } elseif (\in_array($event->type, self::REFUNDED, true)) {
            ($this->recordRefund)(new RecordRefund($event->text('payment_intent')));
        }
    }
}
