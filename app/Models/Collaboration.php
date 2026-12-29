<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Collaboration extends Model
{
    use SoftDeletes;

    public const STATUSES = ['pending', 'reviewing', 'approved', 'declined'];

    protected $fillable = [
        'collaboration_code',
        'organization_name',
        'contact_name',
        'email',
        'phone',
        'collaboration_type',
        'proposal_summary',
        'preferred_date',
        'status',
        'admin_notes',
        'reviewed_by',
    ];

    protected function casts(): array
    {
        return [
            'preferred_date' => 'date',
        ];
    }

    public static function generateCode(): string
    {
        do {
            $code = 'COL-'.now()->format('Ymd').'-'.Str::upper(Str::random(4));
        } while (self::withTrashed()->where('collaboration_code', $code)->exists());

        return $code;
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
