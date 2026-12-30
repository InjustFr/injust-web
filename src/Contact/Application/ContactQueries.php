<?php

declare(strict_types=1);

namespace App\Contact\Application;

interface ContactQueries
{
    /** @return list<ContactMessageView> */
    public function messages(bool $withHandled): array;
}
