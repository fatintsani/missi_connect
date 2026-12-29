<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('campaigns', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('slug', 180)->unique();
            $table->string('category', 80)->index();
            $table->text('summary');
            $table->text('description');
            $table->unsignedBigInteger('target_amount');
            $table->unsignedBigInteger('verified_amount')->default(0);
            $table->string('qris_image', 255)->nullable();
            $table->jsonb('bank_info')->nullable();
            $table->string('status', 30)->default('active')->index();
            $table->boolean('is_featured')->default(false)->index();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('galleries', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('slug', 180)->unique();
            $table->string('category', 80)->index();
            $table->string('media_type', 20)->default('photo')->index();
            $table->string('media_url', 255);
            $table->string('thumbnail_url', 255)->nullable();
            $table->text('caption')->nullable();
            $table->date('taken_at')->nullable();
            $table->boolean('is_featured')->default(false)->index();
            $table->string('status', 30)->default('published')->index();
            $table->timestamps();
        });

        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('email', 160);
            $table->string('phone', 40)->nullable();
            $table->string('subject', 180);
            $table->text('message');
            $table->string('status', 30)->default('new')->index();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 80)->index();
            $table->string('subject_type', 120)->nullable();
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('description', 255);
            $table->jsonb('properties')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('contact_messages');
        Schema::dropIfExists('galleries');
        Schema::dropIfExists('campaigns');
    }
};
