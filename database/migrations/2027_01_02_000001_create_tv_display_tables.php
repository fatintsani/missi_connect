<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tv_slides', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('subtitle', 255)->nullable();
            $table->string('media_type', 20)->default('image')->index(); // image, video, quote, campaign
            $table->string('media_url', 500)->nullable();
            $table->text('quote_text')->nullable();
            $table->string('quote_source', 180)->nullable();
            $table->foreignId('campaign_id')->nullable()->constrained('campaigns')->nullOnDelete();
            $table->unsignedInteger('duration_seconds')->default(10);
            $table->integer('sort_order')->default(0)->index();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('tv_infaq_cards', function (Blueprint $table) {
            $table->id();
            $table->string('title', 120);
            $table->string('subtitle', 255)->nullable();
            $table->string('bank_name', 120)->nullable();
            $table->string('account_number', 80)->nullable();
            $table->string('account_name', 180)->nullable();
            $table->string('qris_image_url', 500)->nullable();
            $table->string('accent_label', 80)->nullable();
            $table->integer('sort_order')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('tv_tickers', function (Blueprint $table) {
            $table->id();
            $table->string('content', 500);
            $table->string('badge', 40)->nullable();
            $table->integer('sort_order')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tv_tickers');
        Schema::dropIfExists('tv_infaq_cards');
        Schema::dropIfExists('tv_slides');
    }
};
