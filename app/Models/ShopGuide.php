<?php

namespace App\Models;

use App\Enums\ShopPillar;
use Database\Factories\ShopGuideFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ShopGuide extends Model
{
    /** @use HasFactory<ShopGuideFactory> */
    use HasFactory, SoftDeletes;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'is_published' => false,
        'reading_time_minutes' => 4,
    ];

    protected $fillable = [
        'title',
        'slug',
        'pillar',
        'summary',
        'content_markdown',
        'hero_image_url',
        'reading_time_minutes',
        'comparison_matrix',
        'is_published',
        'published_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'pillar' => ShopPillar::class,
            'reading_time_minutes' => 'integer',
            'comparison_matrix' => 'array',
            'is_published' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    /**
     * @return HasMany<ShopProduct, $this>
     */
    public function products(): HasMany
    {
        return $this->hasMany(ShopProduct::class);
    }

    /**
     * @param  Builder<ShopGuide>  $query
     * @return Builder<ShopGuide>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }
}
