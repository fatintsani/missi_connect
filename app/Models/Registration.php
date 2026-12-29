<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Registration extends Model
{
    use SoftDeletes;

    public const STATUSES = [
        'pending',
        'confirmed',
        'waitlisted',
        'cancelled',
    ];

    protected $fillable = [
        'registration_code',
        'program_id',
        'event_id',
        'user_id',
        'participant_name',
        'participant_email',
        'participant_phone',
        'status',
        'answers',
        'notes',
        'admin_notes',
        'confirmed_at',
        'checked_in_at',
        'reviewed_by',
    ];

    protected function casts(): array
    {
        return [
            'answers' => 'array',
            'confirmed_at' => 'datetime',
            'checked_in_at' => 'datetime',
        ];
    }

    public static function generateCode(): string
    {
        do {
            $code = 'REG-'.now()->format('Ymd').'-'.Str::upper(Str::random(5));
        } while (self::withTrashed()->where('registration_code', $code)->exists());

        return $code;
    }

    public function program(): BelongsTo
    {
        return $this->belongsTo(Program::class);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
