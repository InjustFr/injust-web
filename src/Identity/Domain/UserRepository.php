<?php

declare(strict_types=1);

namespace App\Identity\Domain;

interface UserRepository
{
    public function add(User $user): void;

    public function findByEmail(string $email): ?User;

    public function findByAccountId(string $accountId): ?User;
}
