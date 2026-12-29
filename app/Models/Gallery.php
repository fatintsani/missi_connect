<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Gallery extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'category',
        'media_type',
        'media_url',
        'thumbnail_url',
        'caption',
        'taken_at',
        'is_featured',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'taken_at' => 'date',
            'is_featured' => 'boolean',
        ];
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
