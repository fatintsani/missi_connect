<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Student extends Model
{
    use SoftDeletes;

    public const STATUSES = ['pending', 'active', 'graduated', 'inactive'];

    protected $fillable = [
        'student_code',
        'full_name',
        'nickname',
        'gender',
        'birth_date',
        'level',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
        ];
    }

    public static function generateCode(): string
    {
        do {
            $code = 'TPQ-'.now()->format('Y').'-'.Str::upper(Str::random(4));
        } while (self::withTrashed()->where('student_code', $code)->exists());

        return $code;
    }

    public function parents(): BelongsToMany
    {
        return $this->belongsToMany(TpqParent::class, 'student_parents')
            ->withPivot('is_primary')
            ->withTimestamps();
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function classes(): BelongsToMany
    {
        return $this->belongsToMany(TpqClass::class, 'enrollments')
            ->withPivot(['enrolled_at', 'status'])
            ->withTimestamps();
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(TpqAttendance::class)->latest('attendance_date');
    }

    public function learningRecords(): HasMany
    {
        return $this->hasMany(LearningRecord::class)->latest('recorded_date')->latest('id');
    }
}
