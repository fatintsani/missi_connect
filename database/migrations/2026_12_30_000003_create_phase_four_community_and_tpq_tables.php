<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('volunteers', function (Blueprint $table) {
            $table->id();
            $table->string('application_code', 32)->unique();
            $table->string('type', 30)->default('volunteer')->index(); // community, volunteer
            $table->string('full_name', 180);
            $table->string('email', 180)->index();
            $table->string('phone', 40);
            $table->unsignedTinyInteger('age')->nullable();
            $table->string('occupation', 120)->nullable();
            $table->string('preferred_division', 120);
            $table->text('experience')->nullable();
            $table->string('availability', 180)->nullable();
            $table->text('motivation')->nullable();
            $table->string('status', 30)->default('pending')->index(); // pending, approved, active, declined
            $table->text('admin_notes')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('collaborations', function (Blueprint $table) {
            $table->id();
            $table->string('collaboration_code', 32)->unique();
            $table->string('organization_name', 180);
            $table->string('contact_name', 180);
            $table->string('email', 180)->index();
            $table->string('phone', 40);
            $table->string('collaboration_type', 120);
            $table->text('proposal_summary');
            $table->date('preferred_date')->nullable();
            $table->string('status', 30)->default('pending')->index(); // pending, reviewing, approved, declined
            $table->text('admin_notes')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('teachers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('full_name', 180);
            $table->string('phone', 40)->nullable();
            $table->string('specialization', 180)->nullable();
            $table->text('bio')->nullable();
            $table->string('status', 30)->default('active')->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('tpq_parents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('full_name', 180);
            $table->string('phone', 40);
            $table->string('email', 180)->nullable()->index();
            $table->text('address')->nullable();
            $table->string('relationship', 40)->default('Wali');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('student_code', 32)->unique();
            $table->string('full_name', 180);
            $table->string('nickname', 80)->nullable();
            $table->string('gender', 10)->default('L'); // L, P
            $table->date('birth_date')->nullable();
            $table->string('level', 60)->default('Iqro 1-3');
            $table->string('status', 30)->default('pending')->index(); // pending, active, graduated, inactive
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('student_parents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('tpq_parent_id')->constrained('tpq_parents')->cascadeOnDelete();
            $table->boolean('is_primary')->default(true);
            $table->timestamps();

            $table->unique(['student_id', 'tpq_parent_id']);
        });

        Schema::create('tpq_classes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('level', 60);
            $table->foreignId('teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
            $table->string('schedule_text', 180);
            $table->string('room', 120)->nullable();
            $table->unsignedInteger('capacity')->default(20);
            $table->string('status', 30)->default('active')->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('tpq_class_id')->constrained('tpq_classes')->cascadeOnDelete();
            $table->date('enrolled_at')->nullable();
            $table->string('status', 30)->default('active')->index();
            $table->timestamps();

            $table->unique(['student_id', 'tpq_class_id']);
        });

        Schema::create('tpq_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tpq_class_id')->constrained('tpq_classes')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->date('attendance_date')->index();
            $table->string('status', 20)->default('present'); // present, absent, excused, late
            $table->string('notes', 255)->nullable();
            $table->timestamps();

            $table->unique(['tpq_class_id', 'student_id', 'attendance_date']);
        });

        Schema::create('learning_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('tpq_class_id')->nullable()->constrained('tpq_classes')->nullOnDelete();
            $table->foreignId('teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
            $table->date('recorded_date')->index();
            $table->string('material', 180);
            $table->string('progress_status', 30)->default('good'); // excellent, good, needs_practice
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('tpq_announcements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title', 180);
            $table->text('content');
            $table->string('target_audience', 30)->default('all'); // all, parents, teachers
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tpq_announcements');
        Schema::dropIfExists('learning_records');
        Schema::dropIfExists('tpq_attendances');
        Schema::dropIfExists('enrollments');
        Schema::dropIfExists('tpq_classes');
        Schema::dropIfExists('student_parents');
        Schema::dropIfExists('students');
        Schema::dropIfExists('tpq_parents');
        Schema::dropIfExists('teachers');
        Schema::dropIfExists('collaborations');
        Schema::dropIfExists('volunteers');
    }
};
