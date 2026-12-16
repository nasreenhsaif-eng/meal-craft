<?php

namespace App\Enums;

enum ToxicityVerdict: string
{
    case Clean = 'clean';
    case Caution = 'caution';
    case Avoid = 'avoid';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
