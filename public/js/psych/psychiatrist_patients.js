/* psychiatrist_patients.js — Patients table, patient detail modal, saves */

/* ============================================================
   BUILD PATIENTS TABLE
============================================================ */
function buildPatients(list) {
  var tbody = document.getElementById('patients-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#64748b;">No patients found.</td></tr>';
    return;
  }
  list.forEach(function (p) {
    var tr = document.createElement('tr');
    tr.innerHTML = '<td class="td-id">' + (p.patient_id || p.id) + '</td>' +
      '<td class="td-name">' + (p.name || '—') + '</td>' +
      '<td>' + (p.age != null ? p.age : '—') + '</td>' +
      '<td>' + (p.coach || 'Unassigned') + '</td>' +
      '<td class="td-complaint">' + (p.complaint || p.chief_complaint || '—') + '</td>' +
      '<td><button class="btn-outline-sm" onclick="viewPatient(' + p.id + ')"><i data-feather="eye" style="width:12px;height:12px;vertical-align:middle;margin-right:4px;"></i>View</button></td>';
    tbody.appendChild(tr);
  });
  ri();
}

function switchPmTab(tab) {
  qsa('#pm-tabs .tab-btn').forEach(function (btn) {
    var selected = btn.getAttribute('data-pm-tab') === tab;
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-selected', selected ? 'true' : 'false');
    btn.tabIndex = selected ? 0 : -1;
  });
  qsa('.pm-tab-panel').forEach(function (panel) {
    var selected = panel.getAttribute('data-pm-panel') === tab;
    panel.classList.toggle('active', selected);
    panel.hidden = !selected;
  });
}

function populatePatientModal(p) {
  CURRENT_PATIENT = p;
  var modal = document.getElementById('patient-detail-modal');
  if (modal) modal.removeAttribute('data-loading');
  var loadingSkeleton = document.getElementById('pm-loading-skeleton');
  if (loadingSkeleton) loadingSkeleton.classList.add('hidden');
  var initials = (p.name || '?').split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
  var avatarEl = document.getElementById('pm-avatar');
  if (avatarEl) avatarEl.textContent = initials;

  var setText = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = val == null || val === '' ? '—' : val; };
  var employmentStatus = p.employment_status === 'NA'
    ? 'Not Applicable'
    : (p.employment_status ? p.employment_status.charAt(0).toUpperCase() + p.employment_status.slice(1) : '—');
  setText('pm-name', p.name);
  setText('pm-sub', p.patient_id || p.id);
  setText('pm-id', p.patient_id || p.id);
  setText('pm-age', p.age);
  setText('pm-sex', p.sex);
  setText('pm-employment-status', employmentStatus);
  setText('pm-coach', p.coach || 'Unassigned');
  setText('pm-complaint', p.complaint || p.chief_complaint);

  // Patient record form
  setVal('pr-fullname', p.name);
  setVal('pr-birthday', p.birthday);
  updatePatientAgeDisplay();
  setVal('pr-sex', (p.sex || 'female').toLowerCase());
  setVal('pr-gender', p.gender);
  setVal('pr-marital', p.marital_status || 'single');
  setVal('pr-employment-status', p.employment_status);
  setVal('pr-religion', p.religion);
  setVal('pr-year', p.student_year_level);
  setVal('pr-course', p.course);
  setVal('pr-occupation', p.occupation);
  setVal('pr-complaint', p.chief_complaint || p.complaint);
  setVal('pr-diagnosis', p.primary_diagnosis);
  setVal('pm-coach-select', p.life_coach_id || '');

  // Medical history
  var mh = p.medical_history || {};
  qsa('.mh-check').forEach(function (cb) {
    var field = cb.getAttribute('data-field');
    cb.checked = !!mh[field];
  });
  setVal('mh-autoimmune_specify', mh.autoimmune_specify);
  setVal('mh-cancer_specify', mh.cancer_specify);
  setVal('mh-other_medical_specify', mh.other_medical_specify);
  setVal('mh-current_medications', mh.current_medications);
  setVal('mh-food_allergies', mh.food_allergies);
  setVal('mh-family_cancer_type', mh.family_cancer_type);
  setVal('mh-family_cancer_relation', mh.family_cancer_relation);
  setVal('mh-family_psychiatric_relation', mh.family_psychiatric_relation);
  setVal('mh-family_other_specify', mh.family_other_specify);

  // Psychiatric history
  var ph = p.psychiatric_history || {};
  setChecked('ph-diagnosed_mental_condition', ph.diagnosed_mental_condition);
  setChecked('ph-psychiatric_hospitalized', ph.psychiatric_hospitalized);
  setVal('ph-mental_condition', ph.mental_condition);
  setVal('ph-hospitalization_count', ph.hospitalization_count);
  setVal('ph-hospitalization_when', ph.hospitalization_when);
  ['physical', 'emotional', 'sexual', 'neglect'].forEach(function (key) {
    var mainId = key === 'neglect' ? 'ph-neglect' : ('ph-' + key + '_abuse');
    // IDs in blade: ph-physical_abuse, ph-emotional_abuse, ph-sexual_abuse, ph-neglect_abuse
    setChecked('ph-' + key + '_abuse', ph[key === 'neglect' ? 'neglect' : (key + '_abuse')]);
    setChecked('ph-' + key + '_child', ph[key + '_child']);
    setChecked('ph-' + key + '_adult', ph[key + '_adult']);
    setChecked('ph-' + key + '_ongoing', ph[key + '_ongoing']);
    setChecked('ph-' + key + '_past', ph[key + '_past']);
    setVal('ph-' + key + '_notes', ph[key + '_notes']);
  });
  // fix neglect main flag (field is "neglect" not "neglect_abuse")
  setChecked('ph-neglect_abuse', ph.neglect);

  // Lifestyle
  var ls = p.lifestyle_assessment || {};
  ['health_score', 'sleep_hours', 'tired_frequency', 'weight_perception', 'fast_food_frequency',
    'fruits_veg_servings', 'exercise_frequency', 'motivation_level', 'lifestyle_motivation'].forEach(function (f) {
      setVal('ls-' + f, ls[f]);
    });
  qsa('.ls-phq-radio').forEach(function (rb) {
    rb.checked = (ls[rb.getAttribute('data-field')] || '') === rb.value;
  });
  var dietaryHistory = ls.dietary_history || {};
  qsa('.ls-dietary-field').forEach(function (field) {
    var day = field.getAttribute('data-day');
    var kind = field.getAttribute('data-kind');
    var key = field.getAttribute('data-field');
    field.value = kind === 'overview'
      ? ((dietaryHistory.overview && dietaryHistory.overview[key]) || (dietaryHistory.day1 && dietaryHistory.day1[key]) || '')
      : kind === 'meal'
        ? ((dietaryHistory[day] && dietaryHistory[day].meals && dietaryHistory[day].meals[key]) || '')
        : ((dietaryHistory[day] && dietaryHistory[day][key]) || '');
  });
  qsa('.ls-sub-check').forEach(function (cb) {
    cb.checked = !!ls[cb.getAttribute('data-field')];
    var block = document.querySelector('.pm-substance-block[data-substance="' + cb.getAttribute('data-field') + '"]');
    if (block) block.style.display = cb.checked ? 'block' : 'none';
  });
  ['sub_nicotine_amount', 'sub_nicotine_concern', 'sub_alcohol_amount', 'sub_alcohol_concern', 'sub_recreational_amount', 'sub_recreational_concern', 'sub_marijuana_amount', 'sub_marijuana_concern', 'sub_screentime_amount', 'sub_screentime_concern', 'sub_gambling_amount', 'sub_gambling_concern', 'sub_others_specify', 'sub_others_concern'].forEach(function (field) {
    var el = document.getElementById('ls-' + field);
    if (el) {
      el.value = ls[field] == null ? '' : ls[field];
    }
  });
  setVal('ls-motivation_level', ls.motivation_level);

  // Spiritual intake (read-only)
  var si = p.spiritual_intake || {};
  qsa('.si-check').forEach(function (cb) {
    cb.checked = !!si[cb.getAttribute('data-field')];
  });
  [
    'spiritual_explain_hypnosis',
    'spiritual_guidance_question',
    'spiritual_voices_question',
    'spiritual_unusual_experiences_question',
    'spiritual_prayer_question',
    'spiritual_ritual_worship_question'
  ].forEach(function (field) {
    setVal('si-' + field, si[field]);
  });
  [
    'religious_background_childhood_other_text',
    'religious_background_adolescent_other_text',
    'religious_background_current_other_text',
    'church_involvement_other_text',
    'new_age_other_text',
    'additional_spiritual_issues_other_text',
  ].forEach(function (field) {
    setVal('si-' + field, si[field]);
  });

  // Therapeutic interventions
  var interventions = p.interventions || {};
  [
    'psychiatric_therapy_medication',
    'lifestyle_interventions',
    'substance_use_rehabilitation',
    'spiritual_counseling'
  ].forEach(function (field) {
    setVal('pi-' + field, interventions[field]);
  });

  toggleExpandableInputs();

  if (modal) modal.setAttribute('data-current-patient', p.id);

  if (window.displayAsHTML) window.displayAsHTML(p.clinical_notes);

  switchPmTab('overview');
  openModal('patient-detail-modal');
  ri();
}

window.viewPatient = function (id) {
  var local = findPatientLocal(id);
  if (local && local.medical_history !== undefined) {
    populatePatientModal(local);
  } else {
    var loadingModal = document.getElementById('patient-detail-modal');
    var loadingSkeleton = document.getElementById('pm-loading-skeleton');
    var loadingName = document.getElementById('pm-name');
    if (loadingModal) loadingModal.setAttribute('data-loading', 'true');
    if (loadingName) loadingName.textContent = 'Loading patient…';
    if (loadingSkeleton) loadingSkeleton.classList.remove('hidden');
    openModal('patient-detail-modal');
  }

  var base = (window.PSYCH_ROUTES || {}).patientsShow || '/psychiatrist/patients';
  apiFetch(base + '/' + id)
    .then(function (data) {
      upsertPatientLocal(data.patient);
      populatePatientModal(data.patient);
    })
    .catch(function (err) {
      if (!local) {
        closeModal('patient-detail-modal');
        showToast(err.message || 'Unable to load patient.');
      }
    });
};

// Patient modal tabs
document.addEventListener('click', function (e) {
  var btn = e.target.closest('[data-pm-tab]');
  if (!btn) return;
  switchPmTab(btn.getAttribute('data-pm-tab'));
});

var patientModalTabs = document.getElementById('pm-tabs');
if (patientModalTabs) patientModalTabs.addEventListener('keydown', function (e) {
  var current = e.target.closest('[data-pm-tab]');
  if (!current) return;
  var tabs = Array.from(patientModalTabs.querySelectorAll('[data-pm-tab]'));
  var index = tabs.indexOf(current);
  var nextIndex = e.key === 'ArrowRight' ? (index + 1) % tabs.length
    : e.key === 'ArrowLeft' ? (index - 1 + tabs.length) % tabs.length
      : e.key === 'Home' ? 0
        : e.key === 'End' ? tabs.length - 1
          : -1;
  if (nextIndex < 0) return;
  e.preventDefault();
  switchPmTab(tabs[nextIndex].getAttribute('data-pm-tab'));
  tabs[nextIndex].focus();
});

document.addEventListener('change', function (e) {
  if (e.target && e.target.hasAttribute('data-expands')) {
    toggleExpandableInputs();
  }
  if (e.target && e.target.id === 'pr-employment-status') {
    updatePatientEmploymentFields(true);
  }
  if (e.target && e.target.id === 'pr-birthday') {
    updatePatientAgeDisplay();
  }
  if (e.target && e.target.classList.contains('ls-sub-check')) {
    var block = document.querySelector('.pm-substance-block[data-substance="' + e.target.getAttribute('data-field') + '"]');
    if (block) block.style.display = e.target.checked ? 'block' : 'none';
  }
});

document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'pr-birthday') {
    updatePatientAgeDisplay();
  }
});

// Patient modal quick-action buttons
var activePrescriptionListType = null;
var activePrescriptionListPatient = null;
var activePrescriptionListRequest = 0;

function openPatientExerciseNutritionPrescriptions(type) {
  var modal = document.getElementById('patient-detail-modal');
  var patient = CURRENT_PATIENT;
  var patientId = modal ? modal.getAttribute('data-current-patient') : null;
  if (!patientId || !patient) {
    showToast('Open a patient record first.');
    return;
  }

  activePrescriptionListType = type;
  activePrescriptionListPatient = patient;
  var requestId = ++activePrescriptionListRequest;
  var title = type === 'exercise' ? 'Exercise Prescriptions' : 'Nutrition Prescriptions';
  document.getElementById('en-prescription-list-title').textContent = title;
  document.getElementById('en-prescription-list-patient').textContent = patient.name || 'Patient';
  document.getElementById('en-prescription-list-status').textContent = 'Loading prescriptions…';
  var prescriptionList = document.getElementById('en-prescription-list');
  if (window.MbeaLoading) window.MbeaLoading.showRegion(prescriptionList, 'list', 3);
  else prescriptionList.replaceChildren();
  document.getElementById('en-prescription-list-new').textContent = 'New ' + (type === 'exercise' ? 'Exercise' : 'Nutrition') + ' Prescription';
  closeModal('patient-detail-modal');
  openModal('exercise-nutrition-prescription-list-modal');

  var route = (window.PSYCH_ROUTES || {}).exerciseNutritionPrescriptions || '/psychiatrist/patients/__ID__/exercise-nutrition-prescriptions';
  apiFetch(route.replace('__ID__', encodeURIComponent(patientId)))
    .then(function (data) {
      if (requestId !== activePrescriptionListRequest) return;
      var prescriptions = (data.prescriptions || []).filter(function (prescription) {
        return prescription.type === type;
      });
      var list = document.getElementById('en-prescription-list');
      var status = document.getElementById('en-prescription-list-status');
      if (window.MbeaLoading) window.MbeaLoading.clearRegion(list);
      list.replaceChildren();
      status.textContent = prescriptions.length
        ? prescriptions.length + ' saved ' + (type === 'exercise' ? 'exercise' : 'nutrition') + ' prescription' + (prescriptions.length === 1 ? '' : 's')
        : 'No saved ' + (type === 'exercise' ? 'exercise' : 'nutrition') + ' prescriptions yet.';

      prescriptions.forEach(function (prescription) {
        var item = document.createElement('article');
        item.className = 'en-prescription-list-item';
        var details = document.createElement('div');
        var name = document.createElement('strong');
        name.textContent = prescription.patient_name || patient.name;
        var meta = document.createElement('p');
        var date = prescription.prescription_date
          ? new Date(prescription.prescription_date + 'T00:00:00').toLocaleDateString()
          : 'Date unavailable';
        meta.textContent = date + ' · Age ' + (prescription.patient_age == null ? '—' : prescription.patient_age) +
          ' · ' + (prescription.patient_sex || 'Sex not recorded') +
          (prescription.prescriber_name ? ' · ' + prescription.prescriber_name : '');
        details.append(name, meta);

        var openButton = document.createElement('button');
        openButton.type = 'button';
        openButton.className = 'btn-outline-sm';
        openButton.textContent = 'Open';
        openButton.addEventListener('click', function () {
          var query = new URLSearchParams();
          query.set('patient', patient.patient_id || patient.id);
          query.set(type + '_prescription', prescription.id);
          closeModal('exercise-nutrition-prescription-list-modal');
          goToPage('prescriptions', query.toString() + '#' + type);
        });
        item.append(details, openButton);
        list.appendChild(item);
      });
    })
    .catch(function (error) {
      if (requestId !== activePrescriptionListRequest) return;
      if (window.MbeaLoading) window.MbeaLoading.clearRegion(document.getElementById('en-prescription-list'));
      document.getElementById('en-prescription-list-status').textContent = error.message || 'Unable to load prescriptions.';
    });
}

var pmBtnExercisePrescription = document.getElementById('pm-btn-exercise-prescription');
if (pmBtnExercisePrescription) pmBtnExercisePrescription.addEventListener('click', function () {
  openPatientExerciseNutritionPrescriptions('exercise');
});

var pmBtnNutritionPrescription = document.getElementById('pm-btn-nutrition-prescription');
if (pmBtnNutritionPrescription) pmBtnNutritionPrescription.addEventListener('click', function () {
  openPatientExerciseNutritionPrescriptions('nutrition');
});

var enPrescriptionListNew = document.getElementById('en-prescription-list-new');
if (enPrescriptionListNew) enPrescriptionListNew.addEventListener('click', function () {
  if (!activePrescriptionListType || !activePrescriptionListPatient) return;
  var query = new URLSearchParams();
  query.set('patient', activePrescriptionListPatient.patient_id || activePrescriptionListPatient.id);
  closeModal('exercise-nutrition-prescription-list-modal');
  goToPage('prescriptions', query.toString() + '#' + activePrescriptionListType);
});

var pmBtnConsult = document.getElementById('pm-btn-consult');
if (pmBtnConsult) pmBtnConsult.addEventListener('click', function () {
  var modal = document.getElementById('patient-detail-modal');
  var id = modal ? modal.getAttribute('data-current-patient') : null;
  closeModal('patient-detail-modal');
  populateConsultPatientSelect(id);
  openModal('schedule-consult-modal');
});

var pmBtnRecord = document.getElementById('pm-btn-record');
if (pmBtnRecord) pmBtnRecord.addEventListener('click', function () {
  var modal = document.getElementById('patient-detail-modal');
  var id = modal ? modal.getAttribute('data-current-patient') : null;
  closeModal('patient-detail-modal');
  if (id) openRecord(id);
});

var pmBtnRx = document.getElementById('pm-btn-rx');
if (pmBtnRx) pmBtnRx.addEventListener('click', function () {
  var modal = document.getElementById('patient-detail-modal');
  var id = modal ? modal.getAttribute('data-current-patient') : null;
  var p = id ? findPatientLocal(id) : null;
  closeModal('patient-detail-modal');
  goToPage('prescriptions', id ? ('patient=' + encodeURIComponent(p ? (p.patient_id || p.id) : id)) : null);
});

var pmBtnAssess = document.getElementById('pm-btn-assess');
if (pmBtnAssess) pmBtnAssess.addEventListener('click', function () {
  var modal = document.getElementById('patient-detail-modal');
  var id = modal ? modal.getAttribute('data-current-patient') : null;
  var p = id ? findPatientLocal(id) : null;
  closeModal('patient-detail-modal');
  goToPage('assessments', id ? ('patient=' + encodeURIComponent(id)) : null);
});

function toggleExpandableInputs() {
  qsa('[data-expands]').forEach(function (input) {
    var targetId = input.getAttribute('data-expands');
    if (!targetId) return;
    var target = document.getElementById(targetId);
    if (!target) return;
    var isChecked = input.type === 'checkbox' ? input.checked : (input.value === 'yes');
    target.classList.toggle('hidden', !isChecked);
  });
}

function updatePatientEmploymentFields(clearHiddenFields) {
  var status = getVal('pr-employment-status');
  var dependentFields = [
    { id: 'pr-occupation-group', visible: status === 'employed' },
    { id: 'pr-year-group', visible: status === 'student' },
    { id: 'pr-course-group', visible: status === 'student' },
  ];

  dependentFields.forEach(function (field) {
    var group = document.getElementById(field.id);
    if (!group) return;
    group.classList.toggle('hidden', !field.visible);
    if (clearHiddenFields && !field.visible) {
      var input = group.querySelector('input');
      if (input) input.value = '';
    }
  });
}

function updatePatientAgeDisplay() {
  var birthday = getVal('pr-birthday');
  var ageDisplay = document.getElementById('pr-age');
  if (!ageDisplay) return;
  if (!birthday) {
    ageDisplay.textContent = '';
    return;
  }

  var birthDate = new Date(birthday + 'T00:00:00');
  if (Number.isNaN(birthDate.getTime())) {
    ageDisplay.textContent = '';
    return;
  }

  var today = new Date();
  var age = today.getFullYear() - birthDate.getFullYear();
  if (today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
    age--;
  }
  ageDisplay.textContent = age >= 0 ? age + ' years old' : '';
}

function collectMedicalHistory() {
  var data = {};
  qsa('.mh-check').forEach(function (cb) {
    data[cb.getAttribute('data-field')] = cb.checked;
  });
  data.autoimmune_specify = getVal('mh-autoimmune_specify');
  data.cancer_specify = getVal('mh-cancer_specify');
  data.other_medical_specify = getVal('mh-other_medical_specify');
  data.current_medications = getVal('mh-current_medications');
  data.food_allergies = getVal('mh-food_allergies');
  data.family_cancer_type = getVal('mh-family_cancer_type');
  data.family_cancer_relation = getVal('mh-family_cancer_relation');
  data.family_psychiatric_relation = getVal('mh-family_psychiatric_relation');
  data.family_other_specify = getVal('mh-family_other_specify');
  return data;
}

function collectPsychiatricHistory() {
  var data = {
    diagnosed_mental_condition: !!qs('#ph-diagnosed_mental_condition') && qs('#ph-diagnosed_mental_condition').checked,
    psychiatric_hospitalized: !!qs('#ph-psychiatric_hospitalized') && qs('#ph-psychiatric_hospitalized').checked,
    mental_condition: getVal('ph-mental_condition'),
    hospitalization_count: getVal('ph-hospitalization_count'),
    hospitalization_when: getVal('ph-hospitalization_when'),
  };
  ['physical', 'emotional', 'sexual', 'neglect'].forEach(function (key) {
    var mainField = key === 'neglect' ? 'neglect' : (key + '_abuse');
    data[mainField] = !!qs('#ph-' + key + '_abuse') && qs('#ph-' + key + '_abuse').checked;
    data[key + '_child'] = !!qs('#ph-' + key + '_child') && qs('#ph-' + key + '_child').checked;
    data[key + '_adult'] = !!qs('#ph-' + key + '_adult') && qs('#ph-' + key + '_adult').checked;
    data[key + '_ongoing'] = !!qs('#ph-' + key + '_ongoing') && qs('#ph-' + key + '_ongoing').checked;
    data[key + '_past'] = !!qs('#ph-' + key + '_past') && qs('#ph-' + key + '_past').checked;
    data[key + '_notes'] = getVal('ph-' + key + '_notes');
  });
  return data;
}

function collectLifestyle() {
  var data = {};
  ['health_score', 'sleep_hours', 'tired_frequency', 'weight_perception', 'fast_food_frequency',
    'fruits_veg_servings', 'exercise_frequency', 'motivation_level', 'lifestyle_motivation'].forEach(function (f) {
      data[f] = getVal('ls-' + f);
    });
  qsa('.ls-phq-radio').forEach(function (rb) {
    if (rb.checked) data[rb.getAttribute('data-field')] = rb.value;
  });
  data.dietary_history = { overview: {} };
  qsa('.ls-dietary-field[data-kind="overview"]').forEach(function (field) {
    data.dietary_history.overview[field.getAttribute('data-field')] = field.value.trim();
  });
  ['day1', 'day2', 'day3'].forEach(function (day) {
    data.dietary_history[day] = { meals: {} };
  });
  qsa('.ls-dietary-field[data-kind="meal"]').forEach(function (field) {
    data.dietary_history[field.getAttribute('data-day')].meals[field.getAttribute('data-field')] = field.value.trim();
  });
  qsa('.ls-sub-check').forEach(function (cb) {
    data[cb.getAttribute('data-field')] = cb.checked;
  });
  ['sub_nicotine_amount', 'sub_nicotine_concern', 'sub_alcohol_amount', 'sub_alcohol_concern', 'sub_recreational_amount', 'sub_recreational_concern', 'sub_marijuana_amount', 'sub_marijuana_concern', 'sub_screentime_amount', 'sub_screentime_concern', 'sub_gambling_amount', 'sub_gambling_concern', 'sub_others_specify', 'sub_others_concern'].forEach(function (field) {
    data[field] = getVal('ls-' + field);
  });
  return data;
}

function collectInterventions() {
  var data = {};
  [
    'psychiatric_therapy_medication',
    'lifestyle_interventions',
    'substance_use_rehabilitation',
    'spiritual_counseling'
  ].forEach(function (field) {
    data[field] = getVal('pi-' + field);
  });
  return data;
}

function currentPatientId() {
  var modal = document.getElementById('patient-detail-modal');
  return modal ? modal.getAttribute('data-current-patient') : null;
}

function trackPatientAction(button, request) {
  if (window.MbeaLoading) window.MbeaLoading.setButton(button, true, 'Saving…');
  else if (button) button.disabled = true;
  return request.finally(function () {
    if (window.MbeaLoading) window.MbeaLoading.setButton(button, false);
    else if (button) button.disabled = false;
  });
}

function bindPatientSaves() {
  var base = (window.PSYCH_ROUTES || {}).patientsUpdate || '/psychiatrist/patients';

  var saveRecord = document.getElementById('pm-save-record');
  if (saveRecord) saveRecord.addEventListener('click', function () {
    var id = currentPatientId();
    if (!id) return;
    trackPatientAction(saveRecord, apiFetch(base + '/' + id, {
      method: 'PUT',
      body: JSON.stringify({
        name: getVal('pr-fullname'),
        birthday: getVal('pr-birthday') || null,
        sex: getVal('pr-sex'),
        gender: getVal('pr-gender') || null,
        marital_status: getVal('pr-marital'),
        employment_status: getVal('pr-employment-status') || null,
        religion: getVal('pr-religion') || null,
        student_year_level: getVal('pr-year') || null,
        course: getVal('pr-course') || null,
        occupation: getVal('pr-occupation') || null,
        chief_complaint: getVal('pr-complaint'),
        primary_diagnosis: getVal('pr-diagnosis') || null,
      }),
    })).then(function (data) {
      upsertPatientLocal(data.patient);
      populatePatientModal(data.patient);
      buildPatients(PATIENTS);
      showToast(data.message || 'Patient record updated.');
    }).catch(function (err) { showToast(err.message); });
  });

  var saveMedical = document.getElementById('pm-save-medical');
  if (saveMedical) saveMedical.addEventListener('click', function () {
    var id = currentPatientId();
    if (!id) return;
    trackPatientAction(saveMedical, apiFetch(base + '/' + id + '/medical-history', {
      method: 'PUT',
      body: JSON.stringify(collectMedicalHistory()),
    })).then(function (data) {
      if (CURRENT_PATIENT) CURRENT_PATIENT.medical_history = data.medical_history;
      showToast(data.message || 'Medical history updated.');
    }).catch(function (err) { showToast(err.message); });
  });

  var savePsych = document.getElementById('pm-save-psychiatric');
  if (savePsych) savePsych.addEventListener('click', function () {
    var id = currentPatientId();
    if (!id) return;
    trackPatientAction(savePsych, apiFetch(base + '/' + id + '/psychiatric-history', {
      method: 'PUT',
      body: JSON.stringify(collectPsychiatricHistory()),
    })).then(function (data) {
      if (CURRENT_PATIENT) CURRENT_PATIENT.psychiatric_history = data.psychiatric_history;
      showToast(data.message || 'Personal history updated.');
    }).catch(function (err) { showToast(err.message); });
  });

  var saveLifestyle = document.getElementById('pm-save-lifestyle');
  if (saveLifestyle) saveLifestyle.addEventListener('click', function () {
    var id = currentPatientId();
    if (!id) return;
    var missingDietaryField = Array.from(document.querySelectorAll('.ls-dietary-field[required]')).find(function (field) {
      return !field.value.trim();
    });
    if (missingDietaryField) {
      missingDietaryField.closest('details')?.setAttribute('open', '');
      missingDietaryField.focus();
      showToast('Complete all 3 days of dietary history before saving.');
      return;
    }
    trackPatientAction(saveLifestyle, apiFetch(base + '/' + id + '/lifestyle', {
      method: 'PUT',
      body: JSON.stringify(collectLifestyle()),
    })).then(function (data) {
      if (CURRENT_PATIENT) CURRENT_PATIENT.lifestyle_assessment = data.lifestyle_assessment;
      var lsIdx = LIFESTYLE_PATIENTS.findIndex(function (p) { return String(p.id) === String(id); });
      var entry = {
        id: Number(id),
        patient_id: CURRENT_PATIENT ? CURRENT_PATIENT.patient_id : null,
        name: CURRENT_PATIENT ? CURRENT_PATIENT.name : 'Patient',
        age: CURRENT_PATIENT ? CURRENT_PATIENT.age : null,
        sex: CURRENT_PATIENT ? CURRENT_PATIENT.sex : null,
        lifestyle_assessment: data.lifestyle_assessment,
      };
      if (lsIdx >= 0) LIFESTYLE_PATIENTS[lsIdx] = Object.assign({}, LIFESTYLE_PATIENTS[lsIdx], entry);
      else LIFESTYLE_PATIENTS.push(entry);
      filterLifestyle();
      showToast(data.message || 'Lifestyle assessment updated.');
    }).catch(function (err) { showToast(err.message); });
  });

  var saveSpiritual = document.getElementById('pm-save-spiritual');
  if (saveSpiritual) saveSpiritual.addEventListener('click', function () {
    var id = currentPatientId();
    if (!id) return;
    trackPatientAction(saveSpiritual, apiFetch(base + '/' + id + '/spiritual-intake', {
      method: 'PUT',
      body: JSON.stringify(collectSpiritualIntake()),
    })).then(function (data) {
      if (CURRENT_PATIENT) CURRENT_PATIENT.spiritual_intake = data.spiritual_intake;
      showToast(data.message || 'Spiritual intake updated.');
    }).catch(function (err) { showToast(err.message); });
  });

  var saveInterventions = document.getElementById('pm-save-interventions');
  if (saveInterventions) saveInterventions.addEventListener('click', function () {
    var id = currentPatientId();
    if (!id) return;
    trackPatientAction(saveInterventions, apiFetch(base + '/' + id + '/interventions', {
      method: 'PUT',
      body: JSON.stringify(collectInterventions()),
    })).then(function (data) {
      if (CURRENT_PATIENT) CURRENT_PATIENT.interventions = data.interventions;
      showToast(data.message || 'Interventions updated.');
    }).catch(function (err) { showToast(err.message); });
  });

  var saveCoach = document.getElementById('pm-save-coach');
  if (saveCoach) saveCoach.addEventListener('click', function () {
    var id = currentPatientId();
    if (!id) return;
    var coachId = getVal('pm-coach-select') || null;
    trackPatientAction(saveCoach, apiFetch(base + '/' + id, {
      method: 'PUT',
      body: JSON.stringify({ life_coach_id: coachId }),
    })).then(function (data) {
      upsertPatientLocal(data.patient);
      populatePatientModal(data.patient);
      buildPatients(PATIENTS);
      showToast('Life coach assignment saved.');
    }).catch(function (err) { showToast(err.message); });
  });
}

// Patient search
function filterPatients() {
  var searchEl = document.getElementById('patient-search');
  if (!searchEl) return;
  var q = (searchEl.value || '').toLowerCase();
  var list = PATIENTS.filter(function (p) {
    var pid = String(p.patient_id || p.id || '').toLowerCase();
    return !q || (p.name || '').toLowerCase().includes(q) || pid.includes(q);
  });
  buildPatients(list);
}

var psearch = document.getElementById('patient-search');
if (psearch) psearch.addEventListener('input', filterPatients);

consultPatientPicker = createPatientPicker({
  searchId: 'consult-patient-search',
  hiddenId: 'consult-patient',
  dropdownId: 'consult-patient-dropdown',
});
rxPatientPicker = createPatientPicker({
  searchId: 'rx-patient-search',
  hiddenId: 'rx-patient',
  dropdownId: 'rx-patient-dropdown',
  ageId: 'rx-age',
});
dxPatientPicker = createPatientPicker({
  searchId: 'dx-patient-search',
  hiddenId: 'dx-patient',
  dropdownId: 'dx-patient-dropdown',
  ageId: 'dx-age',
});
lxPatientPicker = createPatientPicker({
  searchId: 'lx-patient-search',
  hiddenId: 'lx-patient',
  dropdownId: 'lx-patient-dropdown',
  ageId: 'lx-age',
});

