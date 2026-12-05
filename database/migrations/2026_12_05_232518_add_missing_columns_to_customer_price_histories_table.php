<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customer_price_histories', function (Blueprint $table) {
            $table->foreignId('customer_id')
                ->constrained('customers')
                ->restrictOnDelete();

            $table->foreignId('product_id')
                ->constrained('products')
                ->restrictOnDelete();

            $table->decimal('old_price', 14, 2);
            $table->decimal('new_price', 14, 2);

            $table->foreignId('changed_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->index(
                ['customer_id', 'product_id'],
                'customer_price_histories_customer_product_index'
            );
        });
    }

    public function down(): void
    {
        Schema::table('customer_price_histories', function (Blueprint $table) {
            $table->dropIndex(
                'customer_price_histories_customer_product_index'
            );

            $table->dropConstrainedForeignId('changed_by');
            $table->dropConstrainedForeignId('product_id');
            $table->dropConstrainedForeignId('customer_id');

            $table->dropColumn(['old_price', 'new_price']);
        });
    }
};
