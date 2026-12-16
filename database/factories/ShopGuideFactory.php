<?php

namespace Database\Factories;

use App\Enums\ShopPillar;
use App\Models\ShopGuide;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ShopGuide>
 */
class ShopGuideFactory extends Factory
{
    protected $model = ShopGuide::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->sentence(4);

        return [
            'title' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numerify('###'),
            'pillar' => ShopPillar::Ingredients,
            'summary' => fake()->sentence(12),
            'content_markdown' => fake()->paragraphs(3, true),
            'hero_image_url' => null,
            'reading_time_minutes' => 4,
            'comparison_matrix' => [
                ['toxic' => 'Seed oil', 'safe' => 'Olive oil', 'reason' => 'Unrefined fats stay closer to the whole food.'],
            ],
            'is_published' => false,
            'published_at' => null,
        ];
    }

    public function published(): static
    {
        return $this->state(fn (): array => [
            'is_published' => true,
            'published_at' => now(),
        ]);
    }
}
