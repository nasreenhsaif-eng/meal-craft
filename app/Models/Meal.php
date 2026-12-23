<?php

namespace App\Models;

use App\Enums\CyclePhase;
use App\Enums\DietType;
use App\Enums\MealLibraryKey;
use App\Enums\MealType;
use App\Enums\RecipeCategory;
use App\Services\RecipeNutritionCalculator;
use App\Support\MealImagePath;
use App\Support\MealLibraryBulkNutrition;
use App\Support\MealTiersCalorieTabs;
use App\Support\MealTiersLibraryExclusions;
use App\Support\RecipeMacroRounding;
use Database\Factories\MealFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

class Meal extends Model
{
    /** @use HasFactory<MealFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'library_key' => 'classic',
    ];

    protected $fillable = [
        'name',
        'category',
        'meal_type',
        'finished_weight_grams',
        'is_bulk',
        'servings_count',
        'target_calories',
        'target_protein',
        'target_carbs',
        'target_fat',
        'description',
        'instructions',
        'short_description',
        'highlight',
        'image_path',
        'health_score',
        'total_calories',
        'total_protein',
        'total_carbs',
        'total_fat',
        'total_b6',
        'total_folate',
        'total_b12',
        'total_iron',
        'total_magnesium',
        'total_fiber',
        'total_sugar',
        'total_calcium',
        'total_potassium',
        'total_sodium',
        'total_zinc',
        'total_vitamin_c',
        'total_vitamin_a',
        'total_vitamin_e',
        'total_vitamin_d',
        'total_vitamin_k2',
        'cycle_phase_tags',
        'cycle_phase_tags_manual',
        'cycle_phase_compatibility_tooltips',
        'diet_tags',
        'food_filter_tags',
        'diet_type',
        'meal_plan_tag',
        'meal_plan_tags',
        'cycle_phase',
        'cycle_phases',
        'macro_focus',
        'safety_alert_tags',
        'sickle_cell_program_highlight',
        'nutrition_aggregates_synced',
        'library_sort_order',
        'library_edited_at',
        'library_key',
    ];

    protected function casts(): array
    {
        return [
            'category' => RecipeCategory::class,
            'meal_type' => MealType::class,
            'finished_weight_grams' => 'float',
            'is_bulk' => 'boolean',
            'servings_count' => 'float',
            'target_calories' => 'float',
            'target_protein' => 'float',
            'target_carbs' => 'float',
            'target_fat' => 'float',
            'health_score' => 'float',
            'total_calories' => 'float',
            'total_protein' => 'float',
            'total_carbs' => 'float',
            'total_fat' => 'float',
            'total_b6' => 'float',
            'total_folate' => 'float',
            'total_b12' => 'float',
            'total_iron' => 'float',
            'total_magnesium' => 'float',
            'total_fiber' => 'float',
            'total_sugar' => 'float',
            'total_calcium' => 'float',
            'total_potassium' => 'float',
            'total_sodium' => 'float',
            'total_zinc' => 'float',
            'total_vitamin_c' => 'float',
            'total_vitamin_a' => 'float',
            'total_vitamin_e' => 'float',
            'total_vitamin_d' => 'float',
            'total_vitamin_k2' => 'float',
            'cycle_phase_tags' => 'array',
            'cycle_phase_tags_manual' => 'boolean',
            'cycle_phase_compatibility_tooltips' => 'array',
            'diet_tags' => 'array',
            'food_filter_tags' => 'array',
            'diet_type' => DietType::class,
            'meal_plan_tags' => 'array',
            'cycle_phases' => 'array',
            'cycle_phase' => CyclePhase::class,
            'safety_alert_tags' => 'array',
            'sickle_cell_program_highlight' => 'boolean',
            'nutrition_aggregates_synced' => 'boolean',
            'library_edited_at' => 'datetime',
            'library_key' => MealLibraryKey::class,
        ];
    }

    /**
     * Prepared base ingredients belong in the Ingredient Library only, not the Meal Library.
     *
     * @param  Builder<Meal>  $query
     * @return Builder<Meal>
     */
    public function scopeVisibleInMealLibrary(Builder $query): Builder
    {
        return $query
            ->where('meal_type', '!=', MealType::BaseRecipe->value)
            ->where(function (Builder $inner): void {
                $inner->whereNull('category')
                    ->orWhere('category', '!=', RecipeCategory::BaseRecipe);
            });
    }

    /**
     * Meals shown in the admin Meal Library and included in library CSV export.
     * Uses Eloquent (respects {@see SoftDeletes} global scope) — do not bypass with raw DB queries.
     *
     * @return Builder<Meal>
     */
    public static function queryForMealLibrary(): Builder
    {
        return static::query()
            ->where('library_key', MealLibraryKey::Classic)
            ->visibleInMealLibrary()
            ->orderBy('library_sort_order')
            ->orderByDesc('updated_at')
            ->orderBy('id');
    }

    /**
     * Meals shown in the admin Meal Tiers Library only.
     *
     * @return Builder<Meal>
     */
    public static function queryForMealTiersLibrary(): Builder
    {
        $query = static::query()
            ->where('library_key', MealLibraryKey::Tiers)
            ->visibleInMealLibrary();

        $excluded = MealTiersLibraryExclusions::names();
        if ($excluded !== []) {
            $query->whereNotIn('name', $excluded);
        }

        return $query
            ->orderBy('library_sort_order')
            ->orderByDesc('updated_at')
            ->orderBy('id');
    }

    /**
     * Tiers-library rows for weekly schedules, including meals hidden from the admin browse list.
     *
     * @return Builder<Meal>
     */
    public static function queryScheduledTiersMeals(): Builder
    {
        return static::query()->where('library_key', MealLibraryKey::Tiers);
    }

    public static function nextTiersLibrarySortOrder(): int
    {
        $max = static::queryForMealTiersLibrary()->max('library_sort_order');

        return $max !== null ? ((int) $max) + 1 : 0;
    }

    public static function nextLibrarySortOrder(): int
    {
        $max = static::queryForMealLibrary()->max('library_sort_order');

        return $max !== null ? ((int) $max) + 1 : 0;
    }

    public static function libraryRevisionTimestamp(): int
    {
        $mealUpdatedAt = static::queryForMealTiersLibrary()
            ->reorder()
            ->orderByDesc('updated_at')
            ->value('updated_at');

        $tierUpdatedAt = MealCalorieTier::query()->max('updated_at');

        $timestamps = [];

        foreach ([$mealUpdatedAt, $tierUpdatedAt] as $updatedAt) {
            if ($updatedAt === null) {
                continue;
            }

            $timestamps[] = $updatedAt instanceof \DateTimeInterface
                ? $updatedAt->getTimestamp()
                : (int) Carbon::parse((string) $updatedAt)->getTimestamp();
        }

        return $timestamps === [] ? 0 : max($timestamps);
    }

    /**
     * @param  Builder<Meal>  $query
     * @return Builder<Meal>
     */
    public function scopeMenstrual(Builder $query): Builder
    {
        return $query->where('cycle_phase', CyclePhase::Menstrual);
    }

    /**
     * @param  Builder<Meal>  $query
     * @return Builder<Meal>
     */
    public function scopeFollicular(Builder $query): Builder
    {
        return $query->where('cycle_phase', CyclePhase::Follicular);
    }

    /**
     * @param  Builder<Meal>  $query
     * @return Builder<Meal>
     */
    public function scopeOvulatory(Builder $query): Builder
    {
        return $query->where('cycle_phase', CyclePhase::Ovulatory);
    }

    /**
     * @param  Builder<Meal>  $query
     * @return Builder<Meal>
     */
    public function scopeLuteal(Builder $query): Builder
    {
        return $query->where('cycle_phase', CyclePhase::Luteal);
    }

    public function imageUrl(): ?string
    {
        $url = MealImagePath::resolveUrl($this->image_path, $this->name);

        return $url === '' ? null : $url;
    }

    public function isVegan(): bool
    {
        $tags = $this->diet_tags ?? [];

        if (! is_array($tags)) {
            return false;
        }

        foreach ($tags as $tag) {
            if (is_string($tag) && strcasecmp(trim($tag), 'Vegan') === 0) {
                return true;
            }
        }

        return false;
    }

    public function ingredients(): BelongsToMany
    {
        return $this->belongsToMany(Ingredient::class)
            ->withPivot(['amount_grams', 'amount', 'unit'])
            ->withTimestamps();
    }

    /**
     * @return HasMany<MealCalorieTier, $this>
     */
    public function calorieTiers(): HasMany
    {
        return $this->hasMany(MealCalorieTier::class)->orderBy('calorie_tier');
    }

    public function isTiersLibrary(): bool
    {
        return $this->library_key === MealLibraryKey::Tiers;
    }

    /**
     * Resolve the authored calorie-tier row for a requested tab.
     * Missing or empty tabs snap to the nearest authored row; ties prefer the lower kcal tab.
     */
    public function resolveAuthoredCalorieTier(int $requestedTab): ?MealCalorieTier
    {
        $this->loadMissing('calorieTiers.ingredients');

        $authoredTabs = [];

        foreach ($this->calorieTiers as $tier) {
            if (! $tier instanceof MealCalorieTier || $tier->ingredients->isEmpty()) {
                continue;
            }

            $authoredTabs[] = (int) $tier->calorie_tier;
        }

        $resolvedTab = MealTiersCalorieTabs::nearestAuthoredTab($requestedTab, $authoredTabs);

        if ($resolvedTab === null) {
            return null;
        }

        $resolved = $this->calorieTiers->firstWhere('calorie_tier', $resolvedTab);

        return $resolved instanceof MealCalorieTier ? $resolved : null;
    }

    public function derivedLibraryIngredient(): HasOne
    {
        return $this->hasOne(Ingredient::class, 'source_meal_id');
    }

    public function mealPlans(): BelongsToMany
    {
        return $this->belongsToMany(MealPlan::class)
            ->withPivot(['day_of_week', 'meal_type'])
            ->withTimestamps();
    }

    /**
     * @param  array<string, float>  $nutrition
     * @return array<string, float>
     */
    public static function nutritionSummaryToPersistedAttributes(array $nutrition): array
    {
        $finalized = RecipeMacroRounding::finalize($nutrition);

        return [
            'total_calories' => (float) ($finalized['calories'] ?? 0),
            'total_protein' => (float) ($finalized['protein'] ?? 0),
            'total_carbs' => (float) ($finalized['carbs'] ?? 0),
            'total_fat' => (float) ($finalized['fat'] ?? 0),
            'total_b6' => (float) ($finalized['b6'] ?? 0),
            'total_folate' => (float) ($finalized['b9_folate'] ?? 0),
            'total_b12' => (float) ($finalized['b12'] ?? 0),
            'total_iron' => (float) ($finalized['iron'] ?? 0),
            'total_magnesium' => (float) ($finalized['magnesium'] ?? 0),
            'total_fiber' => (float) ($finalized['fiber'] ?? 0),
            'total_sugar' => (float) ($finalized['sugar'] ?? 0),
            'total_calcium' => (float) ($finalized['calcium'] ?? 0),
            'total_potassium' => (float) ($finalized['potassium'] ?? 0),
            'total_sodium' => (float) ($finalized['sodium'] ?? 0),
            'total_zinc' => (float) ($finalized['zinc'] ?? 0),
            'total_vitamin_c' => (float) ($finalized['vitamin_c'] ?? 0),
            'total_vitamin_a' => (float) ($finalized['vitamin_a'] ?? 0),
            'total_vitamin_e' => (float) ($finalized['vitamin_e'] ?? 0),
            'total_vitamin_d' => (float) ($finalized['vitamin_d'] ?? 0),
            'total_vitamin_k2' => (float) ($finalized['vitamin_k2'] ?? 0),
        ];
    }

    /**
     * @return array<string, float>
     */
    public function persistedNutritionAsCalculatorShape(): array
    {
        return [
            'calories' => (float) $this->total_calories,
            'protein' => (float) $this->total_protein,
            'carbs' => (float) $this->total_carbs,
            'fat' => (float) $this->total_fat,
            'b6' => (float) $this->total_b6,
            'b9_folate' => (float) $this->total_folate,
            'b12' => (float) $this->total_b12,
            'iron' => (float) $this->total_iron,
            'magnesium' => (float) $this->total_magnesium,
            'fiber' => (float) $this->total_fiber,
            'sugar' => (float) $this->total_sugar,
            'calcium' => (float) $this->total_calcium,
            'potassium' => (float) $this->total_potassium,
            'sodium' => (float) $this->total_sodium,
            'zinc' => (float) $this->total_zinc,
            'vitamin_c' => (float) $this->total_vitamin_c,
            'vitamin_a' => (float) $this->total_vitamin_a,
            'vitamin_e' => (float) $this->total_vitamin_e,
            'vitamin_d' => (float) $this->total_vitamin_d,
            'vitamin_k2' => (float) $this->total_vitamin_k2,
        ];
    }

    /**
     * @return array<string, float>
     */
    public function nutritionForDisplay(): array
    {
        if ($this->is_bulk && (float) ($this->servings_count ?? 0) > 0) {
            return MealLibraryBulkNutrition::perServingNutritionForMealDisplay(
                $this->relationLoaded('ingredients') ? $this : $this->load('ingredients')
            );
        }

        // Prefer live ingredient rollup so cooking fats cannot be hidden behind stale totals.
        // Unsaved meals used by day-budget math have no ingredient rows yet.
        if ($this->exists && $this->ingredients()->exists()) {
            return RecipeNutritionCalculator::fromMeal(
                $this->relationLoaded('ingredients') ? $this : $this->load('ingredients')
            );
        }

        return $this->persistedNutritionAsCalculatorShape();
    }

    /**
     * @return array<string, float>
     */
    public function calculatedNutrition(): array
    {
        return RecipeNutritionCalculator::fromMeal($this);
    }

    /**
     * Whether this meal is classified as a base recipe in the library (triggers derived ingredient sync).
     */
    public function isBaseRecipeCategory(): bool
    {
        return $this->category === RecipeCategory::BaseRecipe;
    }
}
