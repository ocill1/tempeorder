
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();

            $table->string('order_number', 30)->unique();

            $table->foreignId('customer_id')
                ->constrained('customers')
                ->restrictOnDelete();

            $table->date('delivery_date');

            $table->string('delivery_method', 20);

            $table->text('delivery_address');

            $table->string('status', 20)->default('dibuat');

            $table->text('notes')->nullable();

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamps();

            $table->index(
                ['delivery_date', 'status'],
                'orders_delivery_date_status_index'
            );

            $table->index(
                ['customer_id', 'delivery_date'],
                'orders_customer_delivery_date_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
