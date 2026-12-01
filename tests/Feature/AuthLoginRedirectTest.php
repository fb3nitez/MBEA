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
