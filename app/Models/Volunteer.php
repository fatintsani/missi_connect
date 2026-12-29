<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Volunteer extends Model
{
    use SoftDeletes;

    public const STATUSES = ['pending', 'approved', 'active', 'declined'];

    protected $fillable = [
        'application_code',
        'type',
        'full_name',
        'email',
        'phone',
        'age',
        'occupation',
        'preferred_division',
        'experience',
        'availability',
        'motivation',
        'status',
        'admin_notes',
        'reviewed_by',
        'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'age' => 'integer',
            'reviewed_at' => 'datetime',
        ];
    }

    public static function generateCode(): string
    {
        do {
            $code = 'VOL-'.now()->format('Ymd').'-'.Str::upper(Str::random(4));
        } while (self::withTrashed()->where('application_code', $code)->exists());

        return $code;
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
