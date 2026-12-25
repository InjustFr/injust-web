<?php

declare(strict_types=1);

namespace App\Domain\Shared;

use App\Domain\Shared\Exception\NegativePrice;
use App\Domain\Shared\Exception\PriceTooHigh;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Embeddable]
final readonly class Price
{
    public const string CURRENCY = 'EUR';
    public const int MAX_CENTS = 99_999_999;

    #[ORM\Column]
    public int $cents;

    public function __construct(int $cents)
    {
        if ($cents < 0) {
            throw new NegativePrice($cents);
        }
        if ($cents > self::MAX_CENTS) {
            throw new PriceTooHigh(self::MAX_CENTS);
        }
        $this->cents = $cents;
    }
}
