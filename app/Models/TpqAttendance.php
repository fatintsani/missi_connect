<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TpqAttendance extends Model
{
    public const STATUSES = ['present', 'absent', 'excused', 'late'];

    protected $fillable = [
        'tpq_class_id',
        'student_id',
        'recorded_by',
        'attendance_date',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'attendance_date' => 'date',
        ];
    }

    public function tpqClass(): BelongsTo
    {
        return $this->belongsTo(TpqClass::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
