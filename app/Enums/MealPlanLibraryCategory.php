<?php

namespace App\Enums;

enum MealPlanLibraryCategory: string
{
    case Balanced = 'balanced';
    case NutrientDense = 'nutrient_dense';
    case SickleCellWarrior = 'sickle_cell_warrior';
    case CycleSync = 'cycle_sync';
    case Ketobiotic = 'ketobiotic';

    public function label(): string
    {
        return match ($this) {
            self::Balanced => __('Balanced'),
            self::NutrientDense => __('Balanced Anti-inflammatory'),
            self::SickleCellWarrior => __('Sickle Cell Warrior Plan'),
            self::CycleSync => __('Cycle Sync Meal Plan'),
            self::Ketobiotic => __('Ketobiotic'),
        };
    }
}
