<?php

declare(strict_types=1);

namespace App\Music\Application\CountReleaseLinkClick;

use App\Music\Domain\ReleaseRepository;
use App\Shared\Application\Transaction;
use App\Shared\Domain\Exception\NotFound;

final readonly class CountReleaseLinkClickHandler
{
    public function __construct(
        private ReleaseRepository $releases,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(CountReleaseLinkClick $command): string
    {
        $release = $this->releases->bySlug($command->slug);
        $url = $release->linkTo($command->platform) ?? throw new NotFound('release_link', $command->platform->value);
        $this->releases->countClick($release->id(), $command->platform);
        $this->transaction->commit();

        return $url;
    }
}
