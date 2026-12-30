<?php

declare(strict_types=1);

namespace App\Sales\Domain;

interface InvoiceSequenceRepository
{
    public function lock(int $year): InvoiceSequence;
}
