<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="{{ csrf_token() }}" />
  <title>MB.EA — @yield('title')</title>
  <link rel="stylesheet" href="{{ asset('css/loading-skeletons.css') }}?v={{ filemtime(public_path('css/loading-skeletons.css')) }}" />
  <link rel="stylesheet" href="{{ asset('css/psychiatrist.css') }}?v={{ filemtime(public_path('css/psychiatrist.css')) }}" />
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/feather-icons/4.29.0/feather.min.js"></script>
  @vite(['resources/js/app.js', 'resources/js/clinical-notes-loader.js', 'resources/css/clinical-notes.css'])
  <link rel="icon" type="image/png" href="{{ asset('assets/mbea_logo.png') }}" />
</head>

@php
$page = trim($__env->yieldContent('page'));
@endphp

<body data-page="{{ $page }}">

  <div class="app-shell">

    <!-- ===================== SIDEBAR ===================== -->
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-brand-block" style="display:flex;align-items:center;gap:10px;">
        <img src="{{ asset('assets/mbea_logo.png') }}" alt="MB.EA"
          style="width:36px;height:36px;object-fit:cover;border-radius:50%;flex-shrink:0;" />
        <div>
          <div class="sidebar-brand">MB.EA Wellness Center</div>
          <div class="sidebar-role">Psychiatrist</div>
        </div>
      </div>

      <nav class="sidebar-nav">
        <a href="{{ route('psychiatrist.dashboard') }}" class="nav-item {{ $page === 'dashboard' ? 'active' : '' }}">
          <i data-feather="grid"></i><span>Dashboard</span>
        </a>
        <a href="{{ route('psychiatrist.patients') }}" class="nav-item {{ $page === 'patients' ? 'active' : '' }}">
          <i data-feather="users"></i><span>Patients</span>
        </a>
        <a href="{{ route('psychiatrist.consultations') }}"
          class="nav-item {{ $page === 'consultations' ? 'active' : '' }}">
          <i data-feather="calendar"></i><span>Consultations</span>
        </a>
        <a href="{{ route('psychiatrist.lifestyle') }}" class="nav-item {{ $page === 'lifestyle' ? 'active' : '' }}">
          <i data-feather="trending-up"></i><span>Lifestyle Monitoring</span>
        </a>
        <a href="{{ route('psychiatrist.assessments') }}"
          class="nav-item {{ $page === 'assessments' ? 'active' : '' }}">
          <i data-feather="clipboard"></i><span>Assessments</span>
        </a>
        <a href="{{ route('psychiatrist.prescriptions') }}"
          class="nav-item {{ $page === 'prescriptions' ? 'active' : '' }}">
          <i data-feather="tag"></i><span>Prescriptions</span>
        </a>
        <a href="{{ route('psychiatrist.life-coaches') }}"
          class="nav-item {{ $page === 'life-coaches' ? 'active' : '' }}">
          <i data-feather="user-check"></i><span>Life Coach Management</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <a href="{{ route('psychiatrist.profile') }}" class="nav-item {{ $page === 'profile' ? 'active' : '' }}">
          <i data-feather="user"></i><span>Profile</span>
        </a>
        <button type="button" class="nav-item logout-item" id="logout-btn">
          <i data-feather="log-out"></i><span>Logout</span>
        </button>
      </div>
    </aside>

    <!-- ===================== MAIN ===================== -->
    <div class="main-area">

      <!-- TOP BAR -->
      <header class="main-topbar">
        <div class="topbar-left">
          <button type="button" class="hamburger-btn" id="hamburger-btn"><i data-feather="menu"></i></button>
          <h1 class="page-title" id="page-title">@yield('page_title')</h1>
        </div>
        <div class="topbar-right">
          <span class="topbar-date" id="topbar-date"></span>
        </div>
      </header>

      <div class="content-wrap">
        @yield('content')
      </div><!-- /content-wrap -->
    </div><!-- /main-area -->
  </div><!-- /app-shell -->

  @include('psychiatrist.partials.modals')

  <script>
    window.PSYCH_ROUTES = {
      dashboard: @json(route('psychiatrist.dashboard')),
      patients: @json(route('psychiatrist.patients')),
      consultations: @json(route('psychiatrist.consultations')),
      lifestyle: @json(route('psychiatrist.lifestyle')),
      assessments: @json(route('psychiatrist.assessments')),
      prescriptions: @json(route('psychiatrist.prescriptions')),
      profileAccount: @json(route('psychiatrist.profile.account')),
      profileSecurity: @json(route('psychiatrist.profile.security')),
      profileNotifications: @json(route('psychiatrist.profile.notifications')),
      profileAvatar: @json(route('psychiatrist.profile.avatar')),
      profileActivity: @json(route('psychiatrist.profile.activity')),
      logout: @json(route('auth.logout')),
      patientsStore: @json(route('psychiatrist.patients.store')),
      patientsSearch: @json(route('psychiatrist.patients.search')),
      patientsShow: @json(url('/psychiatrist/patients')),
      exerciseNutritionPrescriptions: @json(url('/psychiatrist/patients/__ID__/exercise-nutrition-prescriptions')),
      patientsUpdate: @json(url('/psychiatrist/patients')),
      patientsLifestyle: @json(url('/psychiatrist/patients')),
      clinicalImages: @json(route('psychiatrist.notes.images.store', ['id' => '__ID__'])),
      consultationsStore: @json(route('psychiatrist.consultations.store')),
      consultationsUpdate: @json(url('/psychiatrist/consultations')),
      assessmentsStore: @json(route('psychiatrist.assessments.store', ['id' => '__ID__'])),
      assessmentsShow: @json(route('psychiatrist.assessments.show', ['id' => '__ID__'])),
      prescriptionsStore: @json(route('psychiatrist.prescriptions.store', ['id' => '__ID__'])),
      templatesStore: @json(route('psychiatrist.templates.store')),
      templatesUpdate: @json(url('/psychiatrist/clinical-templates')),
      templatesFavorite: @json(url('/psychiatrist/clinical-templates/__ID__/favorite')),
      templatesUsed: @json(url('/psychiatrist/clinical-templates/__ID__/used')),
      recordsUpdate: @json(url('/psychiatrist/records')),
    };
    window.PSYCH_DATA = window.PSYCH_DATA || {};
  </script>
  <script defer src="{{ asset('js/loading-skeletons.js') }}?v={{ filemtime(public_path('js/loading-skeletons.js')) }}"></script>
  @stack('scripts')
  @foreach([
  'psychiatrist_core.js',
  'psychiatrist_patients.js',
  'psychiatrist_consultations.js',
  'psychiatrist_assessments.js',
  'psychiatrist_lifestyle.js',
  'psychiatrist_prescriptions.js',
  'psychiatrist_init.js',
  ] as $psychScript)
  <script defer src="{{ asset('js/psych/' . $psychScript) }}?v={{ filemtime(public_path('js/psych/' . $psychScript)) }}"></script>
  @endforeach
</body>

</html>