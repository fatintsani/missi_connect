<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Donation extends Model
{
    use SoftDeletes;

    public const STATUSES = [
        'pending',
        'review',
        'verified',
        'rejected',
    ];

    public const PAYMENT_METHODS = [
        'qris',
        'bank_transfer',
        'cash',
    ];

    protected $fillable = [
        'donation_code',
        'campaign_id',
        'user_id',
        'donor_name',
        'donor_email',
        'donor_phone',
        'is_anonymous',
        'amount',
        'payment_method',
        'payment_reference',
        'evidence_path',
        'notes',
        'status',
        'verified_at',
        'verified_by',
        'rejection_reason',
    ];

    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
            'amount' => 'integer',
            'verified_at' => 'datetime',
        ];
    }

    public static function generateCode(): string
    {
        do {
            $code = 'DON-'.now()->format('Ymd').'-'.Str::upper(Str::random(5));
        } while (self::withTrashed()->where('donation_code', $code)->exists());

        return $code;
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function verifications(): HasMany
    {
        return $this->hasMany(DonationVerification::class)->latest();
    }
}
