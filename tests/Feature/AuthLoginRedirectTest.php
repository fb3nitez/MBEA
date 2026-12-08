<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

it('redirects a successful standard login directly to the role dashboard', function () {
    Role::findOrCreate('psychiatrist');
    $user = User::create([
        'name' => 'Login Test Psychiatrist',
        'email' => 'login-test-psychiatrist@example.test',
        'password' => Hash::make('password'),
    ]);
    $user->assignRole('psychiatrist');

    $this->post('/auth/login', [
        'email' => $user->email,
        'password' => 'password',
    ])
        ->assertRedirect(route('psychiatrist.dashboard'));

    $this->assertAuthenticatedAs($user);
});

it('redirects a successful life coach login directly to the life coach dashboard', function () {
    Role::findOrCreate('lifecoach');
    $user = User::create([
        'name' => 'Login Test Life Coach',
        'email' => 'login-test-life-coach@example.test',
        'password' => Hash::make('password'),
    ]);
    $user->assignRole('lifecoach');

    $this->post('/auth/login', [
        'email' => $user->email,
        'password' => 'password',
        'selected_role' => 'Life Coach',
    ])
        ->assertRedirect(route('lifecoach.dashboard'));

    $this->assertAuthenticatedAs($user);
});

it('requires confirmation when JSON login credentials belong to a different role', function () {
    Role::findOrCreate('lifecoach');
    $user = User::create([
        'name' => 'JSON Login Test Life Coach',
        'email' => 'json-login-test-life-coach@example.test',
        'password' => Hash::make('password'),
    ]);
    $user->assignRole('lifecoach');

    $response = $this->postJson('/auth/login', [
        'email' => $user->email,
        'password' => 'password',
        'selected_role' => 'Psychiatrist',
    ])
        ->assertOk()
        ->assertJsonPath('role_mismatch', true)
        ->assertJsonPath('selected_role', 'Psychiatrist')
        ->assertJsonPath('actual_role', 'Life Coach');

    $this->assertGuest();

    $this->postJson('/auth/confirm-role', ['challenge' => $response->json('challenge')])
        ->assertOk()
        ->assertJsonPath('redirect', route('lifecoach.dashboard'));
    $this->assertAuthenticatedAs($user);
});

it('clears a pending role confirmation when the user declines it', function () {
    Role::findOrCreate('lifecoach');
    $user = User::create([
        'name' => 'Cancelled Login Life Coach',
        'email' => 'cancelled-login-life-coach@example.test',
        'password' => Hash::make('password'),
    ]);
    $user->assignRole('lifecoach');

    $this->postJson('/auth/login', [
        'email' => $user->email,
        'password' => 'password',
        'selected_role' => 'Psychiatrist',
    ])->assertJsonPath('role_mismatch', true);

    $this->postJson('/auth/cancel-role-confirmation')
        ->assertOk()
        ->assertJsonPath('cancelled', true);

    $this->assertGuest();
});

it('returns a validation error for invalid credentials through JSON login', function () {
    $this->postJson('/auth/login', [
        'email' => 'missing@example.test',
        'password' => 'wrong-password',
    ])
        ->assertUnprocessable()
        ->assertJsonPath('message', 'Invalid credentials.');
});
