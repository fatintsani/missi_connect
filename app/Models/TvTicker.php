<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TvTicker extends Model
{
    protected $fillable = [
        'content',
        'badge',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
