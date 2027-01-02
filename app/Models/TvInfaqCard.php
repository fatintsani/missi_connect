<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TvInfaqCard extends Model
{
    protected $fillable = [
        'title',
        'subtitle',
        'bank_name',
        'account_number',
        'account_name',
        'qris_image_url',
        'accent_label',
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
