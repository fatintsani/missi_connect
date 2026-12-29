<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('programs', function (Blueprint $table) {
            $table->unsignedInteger('quota')->nullable()->after('registration_status');
            $table->timestamp('registration_deadline')->nullable()->after('quota');
        });

        Schema::table('events', function (Blueprint $table) {
            $table->unsignedInteger('quota')->nullable()->after('registration_status');
            $table->timestamp('registration_deadline')->nullable()->after('quota');
        });

        Schema::create('form_fields', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_id')->nullable()->constrained('programs')->cascadeOnDelete();
            $table->foreignId('event_id')->nullable()->constrained('events')->cascadeOnDelete();
            $table->string('label', 180);
            $table->string('name', 100);
            $table->string('type', 30)->default('text'); // text, textarea, number, email, phone, select, radio, checkbox, date
            $table->string('placeholder', 180)->nullable();
            $table->string('help_text', 255)->nullable();
            $table->json('options')->nullable();
            $table->boolean('is_required')->default(false);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['program_id', 'sort_order']);
            $table->index(['event_id', 'sort_order']);
        });

        Schema::create('registrations', function (Blueprint $table) {
            $table->id();
            $table->string('registration_code', 32)->unique();
            $table->foreignId('program_id')->nullable()->constrained('programs')->cascadeOnDelete();
            $table->foreignId('event_id')->nullable()->constrained('events')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('participant_name', 180);
            $table->string('participant_email', 180)->index();
            $table->string('participant_phone', 40)->nullable();
            $table->string('status', 30)->default('pending')->index(); // pending, confirmed, waitlisted, cancelled
            $table->json('answers')->nullable();
            $table->text('notes')->nullable();
            $table->text('admin_notes')->nullable();
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('checked_in_at')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['program_id', 'status']);
            $table->index(['event_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registrations');
        Schema::dropIfExists('form_fields');

        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['quota', 'registration_deadline']);
        });

        Schema::table('programs', function (Blueprint $table) {
            $table->dropColumn(['quota', 'registration_deadline']);
        });
    }
};
