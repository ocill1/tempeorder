
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('customer_id')
                ->constrained('customers')
                ->restrictOnDelete();

            $table->date('payment_date');

            $table->decimal('amount', 14, 2);

            $table->string('method', 20);

            $table->text('notes')->nullable();

            $table->foreignId('recorded_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('voided_at')->nullable();

            $table->foreignId('voided_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->text('void_reason')->nullable();

            $table->timestamps();

            $table->index(
                ['customer_id', 'payment_date'],
                'payments_customer_date_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
