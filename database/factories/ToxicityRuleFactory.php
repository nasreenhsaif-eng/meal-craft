<?php

namespace Database\Factories;

use App\Enums\ToxicityDomain;
use App\Enums\ToxicityVerdict;
use App\Models\ToxicityRule;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ToxicityRule>
 */
class ToxicityRuleFactory extends Factory
{
    protected $model = ToxicityRule::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'domain' => ToxicityDomain::FoodSupplements,
            'canonical_name' => $name,
            'aliases' => [strtoupper($name)],
            'code_or_identifier' => null,
            'verdict' => ToxicityVerdict::Avoid,
            'severity_score' => 8,
            'health_or_material_reason' => fake()->sentence(14),
            'swap_key' => null,
            'recommended_category_slug' => 'ingredients',
            'alternative_tip' => fake()->sentence(10),
            'is_active' => true,
        ];
    }
}
