<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Campaign extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'title',
        'slug',
        'category',
        'summary',
        'description',
        'target_amount',
        'verified_amount',
        'cover_image',
        'qris_image',
        'bank_info',
        'status',
        'is_featured',
        'starts_at',
        'ends_at',
    ];

    protected function casts(): array
    {
        return [
            'target_amount' => 'integer',
            'verified_amount' => 'integer',
            'bank_info' => 'array',
            'is_featured' => 'boolean',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
        ];
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'active');
    }

    public function donations(): HasMany
    {
        return $this->hasMany(Donation::class);
    }

    public function updates(): HasMany
    {
        return $this->hasMany(CampaignUpdate::class)->latest('published_at')->latest('id');
    }

    /**
     * Recalculate verified_amount strictly from verified donations only.
     */
    public function recalculateVerifiedAmount(): int
    {
        $verifiedTotal = (int) $this->donations()
            ->where('status', 'verified')
            ->sum('amount');

        $this->update(['verified_amount' => $verifiedTotal]);

        return $verifiedTotal;
    }
}
