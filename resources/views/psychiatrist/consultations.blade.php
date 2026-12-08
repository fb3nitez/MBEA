@extends('layouts.psychiatrist')

@section('title', 'Consultations')
@section('page', 'consultations')
@section('page_title', 'Consultations')

@section('content')
<section class="psych-section active" id="section-consultations">
  <div class="card">
    <div class="card-header">
      <span class="card-title">All Consultations</span>
      <button class="btn-blue" id="schedule-consult-btn">
        <i data-feather="plus"></i> Schedule Consultation
      </button>
    </div>
    <div class="table-wrap">
      <table class="data-table consultations-table">
        <thead>
          <tr>
            <th>Patient</th>
            <th>Date</th>
            <th>Time</th>
            <th>Type</th>
            <th>Status</th>
            <th>Notes</th>
            <th class="consultation-actions-heading">Actions</th>
          </tr>
        </thead>
        <tbody id="consults-tbody">
          <x-skeleton type="table" :rows="5" :columns="7" />
        </tbody>
      </table>
    </div>
    @if ($consultationsPaginator->hasPages())
    <div class="pagination-wrap">
      {{ $consultationsPaginator->links() }}
    </div>
    @endif
  </div>
</section>
@endsection

@push('scripts')
<script>
  window.PSYCH_DATA = window.PSYCH_DATA || {};
  window.PSYCH_DATA.consultations = @json($consultations);
  window.PSYCH_DATA.patientSuggestions = @json($patientSuggestions);
  window.PSYCH_DATA.lifeCoaches = @json($lifeCoaches);
</script>
@endpush