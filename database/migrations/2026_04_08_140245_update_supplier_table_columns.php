<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('supplier', function (Blueprint $table) {
            $table->renameColumn('contact_email', 'email');
            $table->renameColumn('contact_phone', 'phone');
            $table->dropColumn('website');
            $table->string('contact_person')->nullable()->after('phone');
            $table->text('notes')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('supplier', function (Blueprint $table) {
            $table->renameColumn('email', 'contact_email');
            $table->renameColumn('phone', 'contact_phone');
            $table->string('website', 255)->nullable()->after('address');
            $table->dropColumn('contact_person');
        });
    }
};
