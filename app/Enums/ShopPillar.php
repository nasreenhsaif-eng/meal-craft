<?php

namespace App\Enums;

enum ShopPillar: string
{
    case Ingredients = 'ingredients';
    case Supplements = 'supplements';
    case Kitchenware = 'kitchenware';
    case Textiles = 'textiles';
    case BeautyScents = 'beauty_scents';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
