<?php

use App\Models\LifestyleAssessment;
use App\Models\MedicalHistory;
use App\Models\PatientRecord;
use App\Models\User;
use App\Services\LifeCoachService;
use App\Services\PatientService;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

function kioskIntakePayload(array $overrides = []): array
{
    return array_replace_recursive([
        'name' => 'Kiosk Validation Patient',
        'birthday' => '1990-01-15',
        'sex' => 'female',
        'maritalStatus' => 'single',
        'employmentStatus' => 'unemployed',
        'chiefComplaint' => 'Routine intake validation test',
        'healthScore' => 5,
        'dietaryHistory' => [
            'overview' => [
                'diet' => 'Balanced meals',
                'home' => 'Mostly home-cooked',
                'time' => 'Twice weekly',
                'foods' => 'None reported',
            ],
            'day1' => ['meals' => ['breakfast' => 'Oats', 'am_snack' => 'Fruit', 'lunch' => 'Rice and fish', 'pm_snack' => 'Yogurt', 'dinner' => 'Vegetables']],
            'day2' => ['meals' => ['breakfast' => 'Eggs', 'am_snack' => 'Fruit', 'lunch' => 'Chicken', 'pm_snack' => 'Crackers', 'dinner' => 'Soup']],
            'day3' => ['meals' => ['breakfast' => 'Cereal', 'am_snack' => 'None', 'lunch' => 'Pasta', 'pm_snack' => 'None', 'dinner' => 'Fish']],
        ],
    ], $overrides);
}

it('renders a food allergy and intolerance field in kiosk medical history', function () {
    $this->get('/intake-form')
        ->assertOk()
        ->assertSee('Food Allergies or Intolerances')
        ->assertSee('name="foodAllergies"', false);
});

it('accepts a zero health score as shown by the kiosk range', function () {
    $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class);

    $response = $this->postJson('/submit-intake', kioskIntakePayload(['healthScore' => 0]));

    $response->assertCreated();
    $patient = PatientRecord::where('fullname', 'Kiosk Validation Patient')->firstOrFail();
    expect(LifestyleAssessment::where('patient_record_id', $patient->id)->value('health_score'))->toBe(0);
});

it('rejects substance concern scores above the kiosk slider maximum of five', function () {
    $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class);

    $this->postJson('/submit-intake', kioskIntakePayload([
        'subNicotine' => true,
        'subNicotineAmount' => 'Daily',
        'subNicotineConcern' => 6,
    ]))
        ->assertUnprocessable()
        ->assertInvalid(['subNicotineConcern']);
});

it('requires substance details when its kiosk checkbox is selected', function () {
    $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class);

    $this->postJson('/submit-intake', kioskIntakePayload(['subNicotine' => true]))
        ->assertUnprocessable()
        ->assertInvalid(['subNicotineAmount']);
});

it('stores kiosk food allergies and exposes them to psychiatrist and Life Coach patient views', function () {
    $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class);

    $allergyDetails = 'Peanuts and lactose';
    $this->postJson('/submit-intake', kioskIntakePayload([
        'name' => 'Food Allergy Kiosk Patient',
        'foodAllergies' => $allergyDetails,
    ]))->assertCreated();

    $patient = PatientRecord::where('fullname', 'Food Allergy Kiosk Patient')->firstOrFail();
    expect(MedicalHistory::where('patient_record_id', $patient->id)->value('food_allergies'))->toBe($allergyDetails)
        ->and(app(PatientService::class)->patientToArray($patient)['medical_history']['food_allergies'])->toBe($allergyDetails);

    Role::findOrCreate('lifecoach');
    $coach = User::create([
        'name' => 'Food Allergy Test Coach',
        'email' => 'food-allergy-coach@example.test',
        'password' => Hash::make('password'),
    ]);
    $coach->assignRole('lifecoach');
    $patient->update(['life_coach_id' => $coach->id]);

    $this->actingAs($coach);
    expect(app(LifeCoachService::class)->patientToArray($patient)['intake']['food_allergies'])->toBe($allergyDetails);
});
