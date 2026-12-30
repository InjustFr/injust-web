<?php

declare(strict_types=1);

namespace App\Settings\Application\InstallLegalDefaults;

use App\Settings\Application\LegalDefaults;
use App\Settings\Domain\LegalDocument;
use App\Settings\Domain\LegalDocumentRepository;
use App\Settings\Domain\LegalKind;
use App\Shared\Application\Transaction;
use Psr\Clock\ClockInterface;

final readonly class InstallLegalDefaultsHandler
{
    public function __construct(
        private LegalDocumentRepository $documents,
        private LegalDefaults $defaults,
        private ClockInterface $clock,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(InstallLegalDefaults $command): void
    {
        foreach (LegalKind::cases() as $kind) {
            $body = $this->defaults->body($kind);
            if ($body->isEmpty() || null !== $this->documents->find($kind)) {
                continue;
            }
            $this->documents->add(LegalDocument::draft($kind, $body, $this->clock->now()));
        }
        $this->transaction->commit();
    }
}
