<?php

namespace App\Support;

use App\Enums\DietProtocol;
use App\Models\CustomerProfile;

/**
 * Default primary main carousel slots used for reconciliation when the customer has not picked yet.
 *
 * Balanced: slots 2 + 4 (chicken meal + fish).
 * Nutrient Density: slots 2 + 5 (chicken meal + liver) for max density.
 * Ketobiotic: slots 1 + 3 (beef + chicken salad).
 */
final class PrimaryFullCraftMainSlots
{
    /** @var list<int> */
    public const BALANCED = [2, 4];

    /** @var list<int> */
    public const NUTRIENT_DENSE = [2, 5];

    /** @var list<int> */
    public const KETOBIOTIC = [1, 3];

    /**
     * @return list<int>
     */
    public static function forProtocol(?DietProtocol $protocol): array
    {
        return match ($protocol) {
            DietProtocol::NutrientDense => self::NUTRIENT_DENSE,
            DietProtocol::Ketobiotic => self::KETOBIOTIC,
            default => self::BALANCED,
        };
    }

    /**
     * @return list<int>
     */
    public static function forProfile(CustomerProfile $profile): array
    {
        return self::forProtocol(DietProtocol::tryFromStored($profile->diet_protocol));
    }

    public static function isPrimarySlot(int $slotIndex, CustomerProfile $profile): bool
    {
        return in_array($slotIndex, self::forProfile($profile), true);
    }
}
