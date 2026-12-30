<?php

declare(strict_types=1);

namespace App\Sales\Domain;

enum OrderStatus: string
{
    case Pending = 'pending';
    case Paid = 'paid';
    case Expired = 'expired';
    case Withdrawn = 'withdrawn';
    case Refunded = 'refunded';
}
