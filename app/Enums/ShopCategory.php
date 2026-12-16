<?php

namespace App\Enums;

enum ShopCategory: string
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

    public function label(): string
    {
        return match ($this) {
            self::Ingredients => 'Pantry & Ingredients',
            self::Supplements => 'Clean Supplements',
            self::Kitchenware => 'Non-Plastic Kitchenware',
            self::Textiles => 'Natural Textiles',
            self::BeautyScents => 'Clean Beauty & Scents',
        };
    }
}
