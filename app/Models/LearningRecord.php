<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LearningRecord extends Model
{
    public const PROGRESS_STATUSES = ['excellent', 'good', 'needs_practice'];

    protected $fillable = [
        'student_id',
        'tpq_class_id',
        'teacher_id',
        'recorded_date',
        'material',
        'progress_status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'recorded_date' => 'date',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function tpqClass(): BelongsTo
    {
        return $this->belongsTo(TpqClass::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }
}
