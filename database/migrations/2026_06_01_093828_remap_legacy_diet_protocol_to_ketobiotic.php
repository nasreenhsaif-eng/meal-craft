<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Legacy diet-protocol values were remapped to ketobiotic in the original run.
    }

    public function down(): void
    {
        //
    }
};
