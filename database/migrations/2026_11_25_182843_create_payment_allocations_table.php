
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_allocations', function (Blueprint $table) {
            $table->id();

            $table->foreignId('payment_id')
                ->constrained('payments')
                ->restrictOnDelete();

            $table->foreignId('order_id')
                ->nullable()
                ->constrained('orders')
                ->restrictOnDelete();

            $table->foreignId('opening_balance_id')
                ->nullable()
                ->constrained('opening_balances')
                ->restrictOnDelete();

            $table->decimal('amount', 14, 2);

            $table->string('status', 20)->default('active');

            $table->timestamp('deactivated_at')->nullable();

            $table->text('deactivation_reason')->nullable();

            $table->timestamps();

            $table->unique(
                ['payment_id', 'order_id'],
                'payment_allocations_payment_order_unique'
            );

            $table->unique(
                ['payment_id', 'opening_balance_id'],
                'payment_allocations_payment_opening_unique'
            );

            $table->index('order_id');
            $table->index('opening_balance_id');
        });

        DB::statement("
            ALTER TABLE payment_allocations
            ADD CONSTRAINT payment_allocations_target_check
            CHECK (
                (order_id IS NOT NULL AND opening_balance_id IS NULL)
                OR
                (order_id IS NULL AND opening_balance_id IS NOT NULL)
            )
        ");
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_allocations');
    }
};
