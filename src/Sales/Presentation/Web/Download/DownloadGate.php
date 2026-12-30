<?php

declare(strict_types=1);

namespace App\Sales\Presentation\Web\Download;

use App\Sales\Application\Downloads;
use App\Sales\Application\OrderView;
use App\Sales\Domain\OrderStatus;
use Symfony\Component\HttpFoundation\Exception\ExpiredSignedUriException;
use Symfony\Component\HttpFoundation\Exception\SignedUriException;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\UriSigner;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

final readonly class DownloadGate
{
    public function __construct(
        private UriSigner $signer,
        private Downloads $downloads,
    ) {
    }

    public function open(Request $request, string $orderId): OrderView
    {
        try {
            $this->signer->verify($request);
        } catch (ExpiredSignedUriException $expired) {
            throw new DownloadLinkExpired($this->downloads->order($orderId)?->reference, $expired);
        } catch (SignedUriException $refused) {
            throw new AccessDeniedHttpException(previous: $refused);
        }
        $order = $this->downloads->order($orderId) ?? throw new NotFoundHttpException();

        return OrderStatus::Paid->value === $order->status ? $order : throw new AccessDeniedHttpException();
    }
}
