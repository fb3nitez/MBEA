<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $emptyDefaults = [
            [
                'name' => 'Insomnia — Sleep Hygiene Plan',
                'tag' => 'Sleep',
                'description' => 'Fixed wake time, no screens 1h before bed',
                'diag' => 'Insomnia / poor sleep',
            ],
            [
                'name' => 'Depression — Graded Exercise',
                'tag' => 'Exercise',
                'description' => 'Build up to 150 min/week moderate activity',
                'diag' => 'Major Depressive Disorder — behavioural activation',
            ],
            [
                'name' => 'Mediterranean-Style Nutrition Plan',
                'tag' => 'Nutrition',
                'description' => 'Whole foods, fish twice weekly, limit ultra-processed',
                'diag' => 'Mood-supportive nutrition',
            ],
        ];

        foreach ($emptyDefaults as $template) {
            $rows = DB::table('clinical_templates')
                ->where('type', 'rx')
                ->where('name', $template['name'])
                ->get(['id', 'tag', 'description', 'payload']);

            foreach ($rows as $row) {
                $payload = json_decode((string) $row->payload, true) ?: [];
                $isUnmodifiedEmptyDefault = $row->tag === $template['tag']
                    && $row->description === $template['description']
                    && ($payload['diag'] ?? null) === $template['diag']
                    && empty($payload['meds'])
                    && ! empty($payload['lifestyle']);

                if ($isUnmodifiedEmptyDefault) {
                    DB::table('clinical_templates')->where('id', $row->id)->delete();
                }
            }
        }

        $medicationTemplates = [
            [
                'type' => 'rx',
                'name' => 'GAD — Sertraline + PRN Clonazepam',
                'tag' => 'Anxiety',
                'tag_class' => 'tag-anxiety',
                'description' => 'Sertraline 50mg · Clonazepam 0.5mg',
                'payload' => [
                    'diag' => 'F41.1 Generalized Anxiety Disorder',
                    'meds' => [
                        ['name' => 'Sertraline', 'dose' => '50mg', 'freq' => ['Morning'], 'qty' => 30],
                        ['name' => 'Clonazepam', 'dose' => '0.5mg', 'freq' => ['Bedtime'], 'qty' => 10],
                    ],
                ],
                'sort_order' => 9,
            ],
            [
                'type' => 'rx',
                'name' => 'Schizophrenia — Risperidone Starter',
                'tag' => 'Psychosis',
                'tag_class' => 'tag-psychosis',
                'description' => 'Risperidone 2mg · Biperiden 2mg',
                'payload' => [
                    'diag' => 'F20.9 Schizophrenia',
                    'meds' => [
                        ['name' => 'Risperidone', 'dose' => '2mg', 'freq' => ['Morning', 'Dinner'], 'qty' => 60],
                        ['name' => 'Biperiden', 'dose' => '2mg', 'freq' => ['Morning'], 'qty' => 30],
                    ],
                ],
                'sort_order' => 10,
            ],
            [
                'type' => 'rx',
                'name' => 'Bipolar — Mood Stabilizer',
                'tag' => 'Bipolar',
                'tag_class' => 'tag-bipolar',
                'description' => 'Valproic Acid 500mg · Quetiapine 100mg',
                'payload' => [
                    'diag' => 'F31.0 Bipolar I Disorder',
                    'meds' => [
                        ['name' => 'Valproic Acid', 'dose' => '500mg', 'freq' => ['Morning', 'Dinner'], 'qty' => 60],
                        ['name' => 'Quetiapine', 'dose' => '100mg', 'freq' => ['Bedtime'], 'qty' => 30],
                    ],
                ],
                'sort_order' => 11,
            ],
        ];

        foreach ($medicationTemplates as $template) {
            $exists = DB::table('clinical_templates')
                ->where('type', $template['type'])
                ->where('name', $template['name'])
                ->exists();

            if ($exists) {
                continue;
            }

            DB::table('clinical_templates')->insert([
                'type' => $template['type'],
                'name' => $template['name'],
                'tag' => $template['tag'],
                'tag_class' => $template['tag_class'],
                'description' => $template['description'],
                'payload' => json_encode($template['payload']),
                'sort_order' => $template['sort_order'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        $templates = [
            [
                'name' => 'GAD — Sertraline + PRN Clonazepam',
                'description' => 'Sertraline 50mg · Clonazepam 0.5mg',
                'payload' => [
                    'diag' => 'F41.1 Generalized Anxiety Disorder',
                    'meds' => [
                        ['name' => 'Sertraline', 'dose' => '50mg', 'freq' => ['Morning'], 'qty' => 30],
                        ['name' => 'Clonazepam', 'dose' => '0.5mg', 'freq' => ['Bedtime'], 'qty' => 10],
                    ],
                ],
            ],
            [
                'name' => 'Schizophrenia — Risperidone Starter',
                'description' => 'Risperidone 2mg · Biperiden 2mg',
                'payload' => [
                    'diag' => 'F20.9 Schizophrenia',
                    'meds' => [
                        ['name' => 'Risperidone', 'dose' => '2mg', 'freq' => ['Morning', 'Dinner'], 'qty' => 60],
                        ['name' => 'Biperiden', 'dose' => '2mg', 'freq' => ['Morning'], 'qty' => 30],
                    ],
                ],
            ],
            [
                'name' => 'Bipolar — Mood Stabilizer',
                'description' => 'Valproic Acid 500mg · Quetiapine 100mg',
                'payload' => [
                    'diag' => 'F31.0 Bipolar I Disorder',
                    'meds' => [
                        ['name' => 'Valproic Acid', 'dose' => '500mg', 'freq' => ['Morning', 'Dinner'], 'qty' => 60],
                        ['name' => 'Quetiapine', 'dose' => '100mg', 'freq' => ['Bedtime'], 'qty' => 30],
                    ],
                ],
            ],
        ];

        foreach ($templates as $template) {
            $row = DB::table('clinical_templates')
                ->where('type', 'rx')
                ->where('name', $template['name'])
                ->first(['id', 'description', 'payload']);

            if ($row && $row->description === $template['description']
                && json_decode((string) $row->payload, true) === $template['payload']) {
                DB::table('clinical_templates')->where('id', $row->id)->delete();
            }
        }

        // The removed empty-medication defaults are intentionally not restored.
    }
};
