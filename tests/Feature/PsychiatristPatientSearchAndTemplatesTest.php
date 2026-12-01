<?php

use App\Models\ClinicalTemplate;
use App\Models\LifestyleAssessment;
use App\Models\PatientRecord;
use App\Services\PatientService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('searches patients by name and returns suggestions when query is empty', function () {
    PatientRecord::whereIn('fullname', ['Alpha Search Patient', 'Beta Search Patient'])->delete();

    PatientRecord::create([
        'fullname' => 'Alpha Search Patient',
        'birthday' => now()->subYears(30)->toDateString(),
        'sex' => 'female',
        'marital_status' => 'single',
    ]);

    PatientRecord::create([
        'fullname' => 'Beta Search Patient',
        'birthday' => now()->subYears(28)->toDateString(),
        'sex' => 'male',
        'marital_status' => 'single',
    ]);

    $service = app(PatientService::class);

    $suggestions = $service->searchPatients(null, 12);
    expect($suggestions->count())->toBeGreaterThan(0);

    $matches = $service->searchPatients('Alpha Search', 12);
    expect($matches->pluck('name')->all())->toContain('Alpha Search Patient')
        ->and($matches->pluck('name')->all())->not->toContain('Beta Search Patient');
});

it('seeds default clinical templates and supports create/update/delete', function () {
    ClinicalTemplate::query()->delete();

    $service = app(PatientService::class);
    $templates = $service->getClinicalTemplates();
    $rxTemplates = $templates->where('type', 'rx');

    expect($rxTemplates->count())->toBeGreaterThan(0)
        ->and($rxTemplates->every(fn ($template) => ! empty($template['meds'])))->toBeTrue()
        ->and($rxTemplates->pluck('name')->all())->toContain(
            'GAD — Sertraline + PRN Clonazepam',
            'Schizophrenia — Risperidone Starter',
            'Bipolar — Mood Stabilizer',
        )
        ->and($templates->where('type', 'dx')->count())->toBeGreaterThan(0);

    $created = $service->createClinicalTemplate([
        'type' => 'rx',
        'name' => 'Custom Anxiety Rx',
        'tag' => 'Anxiety',
        'description' => 'Escitalopram starter',
        'diag' => 'F41.1',
        'meds' => [['name' => 'Escitalopram', 'dose' => '10mg', 'freq' => ['Morning'], 'qty' => 30]],
    ]);

    expect($created->name)->toBe('Custom Anxiety Rx')
        ->and($created->payload['meds'][0]['name'])->toBe('Escitalopram');

    $updated = $service->updateClinicalTemplate($created, [
        'name' => 'Custom Anxiety Rx Updated',
        'meds' => [['name' => 'Escitalopram', 'dose' => '20mg', 'freq' => ['Morning'], 'qty' => 30]],
    ]);

    expect($updated->name)->toBe('Custom Anxiety Rx Updated')
        ->and($updated->payload['meds'][0]['dose'])->toBe('20mg');

    $service->deleteClinicalTemplate($updated);
    expect(ClinicalTemplate::find($created->id))->toBeNull();
});

it('normalizes legacy comma and pipe separated clinical template items', function () {
    $rx = ClinicalTemplate::create([
        'type' => 'rx',
        'name' => 'Legacy medication template',
        'payload' => [
            'meds' => 'Sertraline | 50mg | Morning, Evening | 30, Hydroxyzine | 25mg | Bedtime | 14',
        ],
    ]);
    $dx = ClinicalTemplate::create([
        'type' => 'dx',
        'name' => 'Legacy diagnostic template',
        'payload' => ['tests' => 'CBC, TSH | CMP'],
    ]);

    $migration = require database_path('migrations/2026_11_16_000001_normalize_clinical_template_item_lists.php');
    $migration->up();

    expect($rx->fresh()->payload['meds'])->toHaveCount(2)
        ->and($rx->fresh()->payload['meds'][0])->toMatchArray([
            'name' => 'Sertraline',
            'dose' => '50mg',
            'freq' => ['Morning', 'Evening'],
            'qty' => '30',
        ])
        ->and($dx->fresh()->payload['tests'])->toBe(['CBC', 'TSH', 'CMP']);
});

it('repairs previously split medication frequency rows without changing valid medication rows', function () {
    $corrupted = ClinicalTemplate::create([
        'type' => 'rx',
        'name' => 'Previously split frequency template',
        'payload' => [
            'meds' => [
                ['name' => 'Sertraline', 'dose' => '50mg', 'freq' => ['Morning'], 'qty' => ''],
                ['name' => 'Evening', 'dose' => '30', 'freq' => [], 'qty' => ''],
                ['name' => 'Hydroxyzine', 'dose' => '25mg', 'freq' => ['Bedtime'], 'qty' => '14'],
            ],
        ],
    ]);

    $migration = require database_path('migrations/2026_12_01_000001_repair_split_clinical_template_medications.php');
    $migration->up();

    expect($corrupted->fresh()->payload['meds'])->toHaveCount(2)
        ->and($corrupted->fresh()->payload['meds'][0])->toMatchArray([
            'name' => 'Sertraline',
            'dose' => '50mg',
            'freq' => ['Morning', 'Evening'],
            'qty' => '30',
        ])
        ->and($corrupted->fresh()->payload['meds'][1])->toMatchArray([
            'name' => 'Hydroxyzine',
            'dose' => '25mg',
            'freq' => ['Bedtime'],
            'qty' => '14',
        ]);
});

it('returns lifestyle patients with assessment payloads for monitoring', function () {
    $patient = PatientRecord::create([
        'fullname' => 'Lifestyle Monitor Patient',
        'birthday' => now()->subYears(32)->toDateString(),
        'sex' => 'female',
        'marital_status' => 'single',
    ]);

    LifestyleAssessment::create([
        'patient_record_id' => $patient->id,
        'health_score' => 7,
        'sleep_hours' => 7,
        'exercise_frequency' => '3 times / week',
        'fruits_veg_servings' => '2-3 servings',
        'phq_feeling_down' => 'Several days',
        'motivation_level' => 'Moderate',
    ]);

    $rows = app(PatientService::class)->getLifestylePatients();
    $match = $rows->firstWhere('id', $patient->id);

    expect($match)->not->toBeNull()
        ->and($match['name'])->toBe('Lifestyle Monitor Patient')
        ->and($match['lifestyle_assessment']->sleep_hours)->toBe(7);
});

it('saves patient interventions and includes them in the patient payload', function () {
    $patient = PatientRecord::create([
        'fullname' => 'Interventions Patient',
        'birthday' => now()->subYears(32)->toDateString(),
        'sex' => 'female',
        'marital_status' => 'single',
    ]);

    $interventions = app(PatientService::class)->updateInterventions($patient, [
        'psychiatric_therapy_medication' => 'Weekly therapy and medication review',
        'lifestyle_interventions' => 'Daily walks and consistent sleep schedule',
        'substance_use_rehabilitation' => 'Referral to outpatient program',
        'spiritual_counseling' => 'Patient-requested counseling',
    ]);
    $patientPayload = app(PatientService::class)->patientToArray($patient->fresh());

    expect($interventions->exists)->toBeTrue()
        ->and($interventions->patient_record_id)->toBe($patient->id)
        ->and($patientPayload['interventions']->psychiatric_therapy_medication)->toBe('Weekly therapy and medication review')
        ->and($patientPayload['interventions']->spiritual_counseling)->toBe('Patient-requested counseling');
});
