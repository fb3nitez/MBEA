<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Repair RX templates previously split at commas inside frequency values.
     * This migration only joins the unmistakable artifact shape produced by
     * the old parser: a frequency token stored as a medication name, a numeric
     * dose stored as its quantity, and no frequency or quantity of its own.
     */
    public function up(): void
    {
        $frequencyTokens = [
            'morning', 'evening', 'breakfast', 'lunch', 'dinner', 'bedtime',
            'night', 'nightly', 'daily', 'weekly', 'prn', 'as needed',
        ];

        DB::table('clinical_templates')
            ->where('type', 'rx')
            ->select(['id', 'payload'])
            ->orderBy('id')
            ->chunkById(100, function ($templates) use ($frequencyTokens): void {
                foreach ($templates as $template) {
                    $payload = json_decode($template->payload ?? '{}', true, 512, JSON_THROW_ON_ERROR);
                    $medications = $payload['meds'] ?? null;
                    if (! is_array($medications) || count($medications) < 2) {
                        continue;
                    }

                    $repaired = [];
                    $changed = false;
                    foreach ($medications as $medication) {
                        if (! is_array($medication)) {
                            $repaired[] = $medication;
                            continue;
                        }

                        $name = strtolower(trim((string) ($medication['name'] ?? '')));
                        $dose = trim((string) ($medication['dose'] ?? ''));
                        $frequency = $medication['freq'] ?? $medication['frequency'] ?? [];
                        $hasFrequency = is_array($frequency) ? $frequency !== [] : trim((string) $frequency) !== '';
                        $hasQuantity = trim((string) ($medication['qty'] ?? '')) !== '';
                        $previousIndex = array_key_last($repaired);

                        $isSplitFrequency = in_array($name, $frequencyTokens, true)
                            && $dose !== ''
                            && is_numeric($dose)
                            && ! $hasFrequency
                            && ! $hasQuantity
                            && $previousIndex !== null
                            && is_array($repaired[$previousIndex])
                            && trim((string) ($repaired[$previousIndex]['name'] ?? '')) !== ''
                            && trim((string) ($repaired[$previousIndex]['qty'] ?? '')) === '';

                        if (! $isSplitFrequency) {
                            $repaired[] = $medication;
                            continue;
                        }

                        $previous = $repaired[$previousIndex];
                        $previousFrequency = $previous['freq'] ?? $previous['frequency'] ?? [];
                        if (! is_array($previousFrequency)) {
                            $previousFrequency = preg_split('/[,|]+/', (string) $previousFrequency) ?: [];
                        }
                        $previousFrequency[] = trim((string) $medication['name']);
                        $previous['freq'] = array_values(array_filter(array_map(
                            static fn ($value) => trim((string) $value),
                            $previousFrequency,
                        )));
                        $previous['qty'] = $dose;
                        $repaired[$previousIndex] = $previous;
                        $changed = true;
                    }

                    if ($changed) {
                        $payload['meds'] = array_values($repaired);
                        DB::table('clinical_templates')
                            ->where('id', $template->id)
                            ->update(['payload' => json_encode($payload, JSON_THROW_ON_ERROR)]);
                    }
                }
            });
    }

    public function down(): void
    {
        // Repaired frequency/quantity values cannot be separated losslessly.
    }
};
