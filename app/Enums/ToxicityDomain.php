<?php

namespace App\Enums;

enum ToxicityDomain: string
{
    case FoodSupplements = 'food_supplements';
    case PackagingCookware = 'packaging_cookware';
    case ClothingTextiles = 'clothing_textiles';
    case BeautyScents = 'beauty_scents';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
