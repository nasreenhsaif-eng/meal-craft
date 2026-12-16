<?php

namespace Database\Factories;

use App\Enums\ShopCategory;
use App\Models\ShopProduct;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ShopProduct>
 */
class ShopProductFactory extends Factory
{
    protected $model = ShopProduct::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'shop_guide_id' => null,
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numerify('###'),
            'brand_name' => fake()->company(),
            'category_slug' => ShopCategory::Ingredients,
            'swap_key' => Str::slug($name),
            'description' => fake()->sentence(16),
            'image_url' => null,
            'free_from_tags' => ['Seed oils', 'Refined sugar'],
            'made_with_tags' => ['Whole food'],
            'ingredients_or_materials' => ['Single-origin ingredient'],
            'is_clean_pick' => true,
            'is_active' => true,
            'sort_order' => 0,
        ];
    }
}
