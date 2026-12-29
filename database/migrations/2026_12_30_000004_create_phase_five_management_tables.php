<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financial_transactions', function (Blueprint $table) {
            $table->id();
            $table->string('transaction_code', 32)->unique();
            $table->string('type', 20)->index(); // income, expense
            $table->string('category', 80)->index();
            $table->string('title', 180);
            $table->text('description')->nullable();
            $table->unsignedBigInteger('amount');
            $table->date('transaction_date')->index();
            $table->string('reference_number', 120)->nullable();
            $table->foreignId('campaign_id')->nullable()->constrained('campaigns')->nullOnDelete();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('facilities', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name', 180);
            $table->string('category', 80)->index();
            $table->string('location', 180)->nullable();
            $table->unsignedInteger('capacity')->nullable();
            $table->string('condition', 30)->default('good')->index(); // good, needs_maintenance, under_repair
            $table->string('status', 30)->default('available')->index(); // available, in_use, maintenance
            $table->date('last_checked_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('facilities');
        Schema::dropIfExists('financial_transactions');
    }
};
