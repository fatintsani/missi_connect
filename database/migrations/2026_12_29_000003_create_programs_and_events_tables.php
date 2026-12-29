<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('slug', 180)->unique();
            $table->string('category', 80)->index();
            $table->text('summary');
            $table->text('description');
            $table->text('objectives')->nullable();
            $table->string('target_participants', 180)->nullable();
            $table->string('location', 180)->nullable();
            $table->string('schedule_text', 180)->nullable();
            $table->string('cover_image', 255)->nullable();
            $table->string('registration_status', 30)->default('open')->index();
            $table->boolean('is_featured')->default(false)->index();
            $table->string('status', 30)->default('draft')->index();
            $table->timestamp('published_at')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_id')->nullable()->constrained('programs')->nullOnDelete();
            $table->string('title', 180);
            $table->string('slug', 180)->unique();
            $table->string('category', 80)->index();
            $table->text('description')->nullable();
            $table->string('speaker', 180)->nullable();
            $table->string('location', 180)->nullable();
            $table->timestamp('starts_at')->index();
            $table->timestamp('ends_at')->nullable();
            $table->string('cover_image', 255)->nullable();
            $table->string('registration_status', 30)->default('info_only')->index();
            $table->boolean('is_featured')->default(false)->index();
            $table->string('status', 30)->default('draft')->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('prayer_schedules', function (Blueprint $table) {
            $table->id();
            $table->string('prayer_name', 60);
            $table->string('adhan_time', 20);
            $table->string('iqamah_time', 20)->nullable();
            $table->string('notes', 180)->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prayer_schedules');
        Schema::dropIfExists('events');
        Schema::dropIfExists('programs');
    }
};
