<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class FinancialTransaction extends Model
{
    use SoftDeletes;

    public const TYPES = ['income', 'expense'];

    public const CATEGORIES = [
        'Infaq & Donasi',
        'Operasional Masjid',
        'Pendidikan TPQ',
        'Sosial & Kemanusiaan',
        'Pemeliharaan Fasilitas',
        'Program & Kajian',
        'Lainnya',
    ];

    protected $fillable = [
        'transaction_code',
        'type',
        'category',
        'title',
        'description',
        'amount',
        'transaction_date',
        'reference_number',
        'campaign_id',
        'recorded_by',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'transaction_date' => 'date',
        ];
    }

    public static function generateCode(string $type): string
    {
        $prefix = $type === 'income' ? 'FIN-IN-' : 'FIN-OUT-';

        do {
            $code = $prefix.now()->format('Ymd').'-'.Str::upper(Str::random(4));
        } while (self::withTrashed()->where('transaction_code', $code)->exists());

        return $code;
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(Campaign::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
