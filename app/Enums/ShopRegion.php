<?php

namespace App\Enums;

enum ShopRegion: string
{
    case Global = 'GLOBAL';
    case Us = 'US';
    case Uk = 'UK';
    case Eu = 'EU';
    case Ae = 'AE';
    case Sa = 'SA';
    case Tr = 'TR';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    public function label(): string
    {
        return match ($this) {
            self::Global => 'Global',
            self::Us => 'United States',
            self::Uk => 'United Kingdom',
            self::Eu => 'Europe',
            self::Ae => 'GCC · UAE',
            self::Sa => 'GCC · Saudi Arabia',
            self::Tr => 'Turkey',
        };
    }
}
