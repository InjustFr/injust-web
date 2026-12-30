<?php

declare(strict_types=1);

namespace App\Sales\Application;

use App\Beats\Application\BeatStoredFiles;
use App\Shared\Application\PrivateFileStorage;
use App\Shared\Domain\Deliverable;
use App\Shared\Domain\Exception\NotFound;
use Symfony\Component\Uid\Ulid;

final readonly class Downloads
{
    public function __construct(
        private SalesQueries $sales,
        private BeatStoredFiles $beatFiles,
        private PrivateFileStorage $files,
    ) {
    }

    public function order(string $orderId): ?OrderView
    {
        $order = $this->sales->order($orderId);

        return null === $order?->licence ? null : $order;
    }

    public function file(OrderView $order, Deliverable $deliverable): ?DownloadFile
    {
        $licence = $order->licence?->beat;
        if (null === $licence || !$licence->delivers($deliverable)) {
            return null;
        }
        $fileId = $this->beatFiles->id(Ulid::fromString($licence->beatId), $deliverable);
        if (null === $fileId) {
            return null;
        }
        try {
            $path = $this->files->path($fileId);
        } catch (NotFound) {
            return null;
        }
        $format = $deliverable->format();

        return new DownloadFile($path, $licence->slug.'-'.$deliverable->value.'.'.$format->value, $format->mimeType());
    }
}
