<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Facility extends Model
{
    use SoftDeletes;

    public const CONDITIONS = ['good', 'needs_maintenance', 'under_repair'];

    public const STATUSES = ['available', 'in_use', 'maintenance'];

    public const CATEGORIES = [
        'Ruang Ibadah',
        'Pendidikan TPQ',
        'Aula & Pertemuan',
        'Sanitasi & Wudhu',
        'Inventaris & Audio',
        'Lainnya',
    ];

    protected $fillable = [
        'code',
        'name',
        'category',
        'location',
        'capacity',
        'condition',
        'status',
        'last_checked_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'capacity' => 'integer',
            'last_checked_at' => 'date',
        ];
    }

    public static function generateCode(): string
    {
        do {
            $code = 'FAC-'.Str::upper(Str::random(5));
        } while (self::withTrashed()->where('code', $code)->exists());

        return $code;
    }
}
