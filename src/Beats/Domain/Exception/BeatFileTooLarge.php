<?php

declare(strict_types=1);

namespace App\Beats\Domain\Exception;

use App\Shared\Domain\Exception\DomainException;

final class BeatFileTooLarge extends DomainException
{
    public function __construct(int $megabytes)
    {
        parent::__construct('beats.file_too_large', ['megabytes' => $megabytes]);
    }
}
