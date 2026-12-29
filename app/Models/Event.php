<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Event extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'program_id',
        'title',
        'slug',
        'category',
        'description',
        'speaker',
        'location',
        'starts_at',
        'ends_at',
        'cover_image',
        'registration_status',
        'quota',
        'registration_deadline',
        'is_featured',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'registration_deadline' => 'datetime',
            'is_featured' => 'boolean',
            'quota' => 'integer',
        ];
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function program(): BelongsTo
    {
        return $this->belongsTo(Program::class);
    }

    public function formFields(): HasMany
    {
        return $this->hasMany(FormField::class)->orderBy('sort_order')->orderBy('id');
    }

    public function registrations(): HasMany
    {
        return $this->hasMany(Registration::class);
    }

    public function activeRegistrationsCount(): int
    {
        return $this->registrations()
            ->whereIn('status', ['pending', 'confirmed'])
            ->count();
    }

    public function remainingQuota(): ?int
    {
        if ($this->quota === null) {
            return null;
        }

        return max(0, $this->quota - $this->activeRegistrationsCount());
    }

    public function isRegistrationOpen(): bool
    {
        if ($this->status !== 'published' || $this->registration_status !== 'open') {
            return false;
        }

        if ($this->registration_deadline && $this->registration_deadline->isPast()) {
            return false;
        }

        return true;
    }
}
