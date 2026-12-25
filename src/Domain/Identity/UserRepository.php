<?php

declare(strict_types=1);

namespace App\Domain\Identity;

interface UserRepository
{
    public function add(User $user): void;

    public function findByEmail(string $email): ?User;

    public function findByAccountId(string $accountId): ?User;
}
