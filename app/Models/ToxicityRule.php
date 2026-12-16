<?php

namespace App\Models;

use App\Enums\ToxicityDomain;
use App\Enums\ToxicityVerdict;
use Database\Factories\ToxicityRuleFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ToxicityRule extends Model
{
    /** @use HasFactory<ToxicityRuleFactory> */
    use HasFactory;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'verdict' => 'avoid',
        'severity_score' => 8,
        'is_active' => true,
    ];

    protected $fillable = [
        'domain',
        'canonical_name',
        'aliases',
        'code_or_identifier',
        'verdict',
        'severity_score',
        'health_or_material_reason',
        'swap_key',
        'recommended_category_slug',
        'alternative_tip',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'domain' => ToxicityDomain::class,
            'aliases' => 'array',
            'verdict' => ToxicityVerdict::class,
            'severity_score' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @param  Builder<ToxicityRule>  $query
     * @return Builder<ToxicityRule>
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }
}
