<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use App\Models\User;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if ($request->expectsJson()) {
            $user = User::where('email', $credentials['email'])->first();

            if (! $user || ! Hash::check($credentials['password'], $user->password)) {
                return response()->json(['message' => 'Invalid credentials.'], 422);
            }

            $actualRole = $user->hasRole('psychiatrist')
                ? 'psychiatrist'
                : ($user->hasRole('lifecoach') ? 'lifecoach' : null);

            if (! $actualRole) {
                return response()->json(['message' => 'Invalid credentials.'], 422);
            }

            $selectedRole = match (strtolower(trim((string) $request->input('selected_role')))) {
                'psychiatrist' => 'psychiatrist',
                'life coach', 'lifecoach' => 'lifecoach',
                default => null,
            };

            if ($selectedRole && $selectedRole !== $actualRole) {
                $challenge = Str::random(48);
                $request->session()->put('pending_staff_login', [
                    'user_id' => $user->id,
                    'role' => $actualRole,
                    'challenge_hash' => hash('sha256', $challenge),
                    'expires_at' => now()->addMinutes(5)->timestamp,
                ]);

                return response()->json([
                    'role_mismatch' => true,
                    'selected_role' => $selectedRole === 'lifecoach' ? 'Life Coach' : 'Psychiatrist',
                    'actual_role' => $actualRole === 'lifecoach' ? 'Life Coach' : 'Psychiatrist',
                    'challenge' => $challenge,
                ]);
            }

            $request->session()->forget('pending_staff_login');
            Auth::login($user);
            $request->session()->regenerate();

            return response()->json([
                'redirect' => $actualRole === 'lifecoach'
                    ? route('lifecoach.dashboard')
                    : route('psychiatrist.dashboard'),
            ]);
        }

        if (Auth::attempt($credentials)) {
            $request->session()->regenerate();

            $user = Auth::user();

            if ($user->hasRole('psychiatrist')) {
                return redirect()->route('psychiatrist.dashboard');
            }

            if ($user->hasRole('lifecoach')) {
                return redirect()->route('lifecoach.dashboard');
            }

            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return back()->withErrors([
            'email' => 'Invalid credentials.',
        ])->withInput($request->only('email', 'selected_role'));
    }

    public function confirmRole(Request $request)
    {
        $validated = $request->validate(['challenge' => ['required', 'string']]);
        $pending = $request->session()->get('pending_staff_login');

        if (
            ! is_array($pending)
            || ($pending['expires_at'] ?? 0) < now()->timestamp
            || ! hash_equals($pending['challenge_hash'] ?? '', hash('sha256', $validated['challenge']))
        ) {
            $request->session()->forget('pending_staff_login');

            return response()->json(['message' => 'Your role confirmation expired. Please sign in again.'], 422);
        }

        $user = User::find($pending['user_id'] ?? null);
        $role = $pending['role'] ?? null;

        if (! $user || ! in_array($role, ['psychiatrist', 'lifecoach'], true) || ! $user->hasRole($role)) {
            $request->session()->forget('pending_staff_login');

            return response()->json(['message' => 'This account role has changed. Please sign in again.'], 422);
        }

        $request->session()->forget('pending_staff_login');
        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'redirect' => $role === 'lifecoach'
                ? route('lifecoach.dashboard')
                : route('psychiatrist.dashboard'),
        ]);
    }

    public function cancelRoleConfirmation(Request $request)
    {
        $request->session()->forget('pending_staff_login');

        return response()->json(['cancelled' => true]);
    }

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}

