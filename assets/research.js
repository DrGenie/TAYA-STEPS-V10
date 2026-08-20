(function () {
  'use strict';

  function randomId(prefix) {
    const suffix = (window.crypto && window.crypto.randomUUID)
      ? window.crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
    return prefix + '-' + suffix.toUpperCase();
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  const record = {
    schemaVersion: 'TAYA-STEPS-RESEARCH-1.0',
    build: window.TAYA_CONFIG.build,
    modelVersion: window.TAYA_MODEL.MODEL_VERSION,
    scenarioVersion: window.TAYA_MODEL.SCENARIO_VERSION,
    sessionId: randomId('SESSION'),
    dyadId: randomId('DYAD'),
    createdAt: new Date().toISOString(),
    completedAt: null,
    activeScenarioId: 'balanced',
    participantMode: 'adolescent-first',
    events: [],
    adolescent: null,
    parent: null,
    sharedDecision: null,
    feedback: null,
    transport: {
      mode: window.TAYA_CONFIG.dataMode,
      endpointConfigured: Boolean(window.TAYA_CONFIG.studyEndpoint),
      submitted: false,
      submittedAt: null
    }
  };

  function log(type, payload) {
    record.events.push({
      seq: record.events.length + 1,
      at: new Date().toISOString(),
      type: type,
      payload: clone(payload || {})
    });
  }

  function setScenario(scenarioId) {
    record.activeScenarioId = scenarioId;
    log('scenario_selected', { scenarioId: scenarioId });
  }

  function saveProfile(role, profile) {
    const compact = {
      posterior: profile.posterior.slice(),
      answers: clone(profile.answers || []),
      validationAnswers: clone(profile.validationAnswers || []),
      completed: Boolean(profile.completed),
      validationCompleted: Boolean(profile.validationCompleted),
      recommendationSnapshot: clone(profile.recommendationSnapshot || null)
    };
    if (role === 'parent') record.parent = compact;
    else record.adolescent = compact;
  }

  function saveSharedDecision(value) {
    record.sharedDecision = clone(value);
    log('shared_decision_saved', value);
  }

  function saveFeedback(value) {
    record.feedback = clone(value);
    log('feedback_saved', value);
  }

  function complete() {
    record.completedAt = new Date().toISOString();
    log('session_completed', {});
  }

  function getRecord() {
    return clone(record);
  }

  function download(filename) {
    const blob = new Blob([JSON.stringify(getRecord(), null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || ('taya-steps-' + record.sessionId.toLowerCase() + '.json');
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function submit() {
    if (!window.TAYA_CONFIG.studyEndpoint) {
      return { ok: false, reason: 'No study endpoint is configured in this shareable prototype.' };
    }
    const response = await fetch(window.TAYA_CONFIG.studyEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getRecord()),
      credentials: 'omit',
      cache: 'no-store'
    });
    if (!response.ok) {
      return { ok: false, reason: 'The configured study endpoint returned HTTP ' + response.status + '.' };
    }
    record.transport.submitted = true;
    record.transport.submittedAt = new Date().toISOString();
    log('record_submitted', { status: response.status });
    return { ok: true };
  }

  function resetForNewSession() {
    record.sessionId = randomId('SESSION');
    record.dyadId = randomId('DYAD');
    record.createdAt = new Date().toISOString();
    record.completedAt = null;
    record.events = [];
    record.adolescent = null;
    record.parent = null;
    record.sharedDecision = null;
    record.feedback = null;
    record.transport.submitted = false;
    record.transport.submittedAt = null;
    log('new_session_started', { build: window.TAYA_CONFIG.build });
  }

  log('session_started', { build: window.TAYA_CONFIG.build, dataMode: window.TAYA_CONFIG.dataMode });

  window.TAYA_RESEARCH = {
    log: log,
    setScenario: setScenario,
    saveProfile: saveProfile,
    saveSharedDecision: saveSharedDecision,
    saveFeedback: saveFeedback,
    complete: complete,
    getRecord: getRecord,
    download: download,
    submit: submit,
    resetForNewSession: resetForNewSession
  };
}());
