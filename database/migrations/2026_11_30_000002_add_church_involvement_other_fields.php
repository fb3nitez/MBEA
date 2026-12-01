<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('spiritual_intakes', function (Blueprint $table): void {
            if (! Schema::hasColumn('spiritual_intakes', 'church_involvement_other')) {
                $table->boolean('church_involvement_other')->default(false);
            }

            if (! Schema::hasColumn('spiritual_intakes', 'church_involvement_other_text')) {
                $table->text('church_involvement_other_text')->nullable();
            }
        });

        if (Schema::hasColumn('spiritual_intakes', 'church_involvement_no_church_involvement_further')) {
            DB::table('spiritual_intakes')
                ->where('church_involvement_no_church_involvement_further', true)
                ->update(['church_involvement_other' => true]);
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('spiritual_intakes', 'church_involvement_other')
            && Schema::hasColumn('spiritual_intakes', 'church_involvement_no_church_involvement_further')) {
            DB::table('spiritual_intakes')
                ->where('church_involvement_other', true)
                ->update(['church_involvement_no_church_involvement_further' => true]);
        }

        Schema::table('spiritual_intakes', function (Blueprint $table): void {
            $columns = [];
            if (Schema::hasColumn('spiritual_intakes', 'church_involvement_other')) {
                $columns[] = 'church_involvement_other';
            }
            if (Schema::hasColumn('spiritual_intakes', 'church_involvement_other_text')) {
                $columns[] = 'church_involvement_other_text';
            }
            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
