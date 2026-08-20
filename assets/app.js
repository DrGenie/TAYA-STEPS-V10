(function () {
  'use strict';

  const M = window.TAYA_MODEL;
  const R = window.TAYA_RESEARCH;
  const C = window.TAYA_CONFIG;
  const app = document.getElementById('app');
  const homeLink = document.getElementById('home-link');
  const researchButton = document.getElementById('research-view-button');
  const quickExitButton = document.getElementById('quick-exit-action');
  const ADAPTIVE_TASKS = 5;
  const VALIDATION_TASKS = 3;

  const state = {
    viewMode: 'participant',
    person: 'adolescent',
    activeScenarioId: 'balanced',
    adolescent: freshProfile(),
    parent: freshProfile(),
    filter: null,
    selectedPlanOptionId: null,
    selectedPlanReason: 'first_recommended',
    acknowledgementComplete: false,
    featureGuideSeen: false,
    feedback: null
  };

  function freshProfile() {
    return {
      posterior: M.prior(),
      usedTaskIds: [],
      answers: [],
      validationAnswers: [],
      currentTask: null,
      currentTaskStartedAt: null,
      completed: false,
      validationCompleted: false,
      recommendationSnapshot: null
    };
  }

  function resetState() {
    state.viewMode = 'participant';
    state.person = 'adolescent';
    state.activeScenarioId = 'balanced';
    state.adolescent = freshProfile();
    state.parent = freshProfile();
    state.filter = null;
    state.selectedPlanOptionId = null;
    state.selectedPlanReason = 'first_recommended';
    state.acknowledgementComplete = false;
    state.featureGuideSeen = false;
    state.feedback = null;
    R.resetForNewSession();
    R.setScenario(state.activeScenarioId);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>'"]/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char];
    });
  }

  function pct(value, digits) {
    if (value == null || !Number.isFinite(value)) return 'Not available';
    return (value * 100).toFixed(digits == null ? 0 : digits) + '%';
  }

  function msToSeconds(ms) {
    return Math.max(0, Math.round(ms / 100) / 10);
  }

  function icon(name) {
    const paths = {
      check: '<path d="m9.55 18.2-5.75-5.75 2.1-2.1 3.65 3.65 8.55-8.55 2.1 2.1L9.55 18.2Z"/>',
      info: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z"/>',
      lock: '<path d="M17 8h-1V6a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4V6Zm3 10.73V18h-2v-1.27a2 2 0 1 1 2 0Z"/>',
      compare: '<path d="M7 3h2v18H7V3Zm8 0h2v18h-2V3ZM3 7h4v2H3V7Zm14 8h4v2h-4v-2ZM9 12h6v2H9v-2Z"/>',
      download: '<path d="M11 3h2v10.17l3.59-3.58L18 11l-6 6-6-6 1.41-1.41L11 13.17V3Zm-6 16h14v2H5v-2Z"/>',
      arrow: '<path d="m13 5 7 7-7 7-1.4-1.4 4.6-4.6H4v-2h12.2l-4.6-4.6L13 5Z"/>',
      eye: '<path d="M12 5c-5.5 0-9.5 5.4-9.67 5.63L1.5 12l.83 1.37C2.5 13.6 6.5 19 12 19s9.5-5.4 9.67-5.63L22.5 12l-.83-1.37C21.5 10.4 17.5 5 12 5Zm0 12c-3.73 0-6.8-3.3-8.12-5C5.2 10.3 8.27 7 12 7s6.8 3.3 8.12 5C18.8 13.7 15.73 17 12 17Zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/>'
    };
    return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">' + (paths[name] || paths.info) + '</svg>';
  }

  function setMode(mode) {
    state.viewMode = mode;
    document.body.dataset.viewMode = mode;
    researchButton.textContent = mode === 'participant' ? 'Research view' : 'Participant view';
    researchButton.setAttribute('aria-pressed', mode === 'researcher' ? 'true' : 'false');
  }

  function scrollToMain() {
    const main = document.getElementById('main-content');
    main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function activeProfile() {
    return state.person === 'parent' ? state.parent : state.adolescent;
  }

  function roleLabel() {
    return state.person === 'parent' ? 'Parent or carer' : 'Young person';
  }

  function logProfile(role) {
    R.saveProfile(role, role === 'parent' ? state.parent : state.adolescent);
  }

  function researchStatusStrip() {
    if (state.viewMode !== 'researcher') return '';
    const record = R.getRecord();
    const scenario = M.getScenario(state.activeScenarioId);
    return [
      '<aside class="research-strip" aria-label="Researcher view status">',
        '<div class="container research-strip__grid">',
          '<div><span>Build</span><strong>' + esc(C.build) + '</strong></div>',
          '<div><span>Model</span><strong>' + esc(M.MODEL_VERSION) + '</strong></div>',
          '<div><span>Scenario</span><strong>' + esc(scenario.version) + '</strong></div>',
          '<div><span>Session events</span><strong>' + record.events.length + '</strong></div>',
          '<button class="au-btn au-btn--secondary au-btn--small" type="button" id="research-download-inline">Download record</button>',
        '</div>',
      '</aside>'
    ].join('');
  }

  function wireResearchStrip() {
    const button = document.getElementById('research-download-inline');
    if (button) button.addEventListener('click', function () { R.download(); });
  }

  function renderHome() {
    setMode(state.viewMode);
    const scenario = M.getScenario(state.activeScenarioId);
    app.innerHTML = researchStatusStrip() + [
      '<section class="health-hero">',
        '<div class="health-hero__bg" aria-hidden="true"></div>',
        '<div class="container health-hero__content">',
          '<p class="eyebrow">Early anxiety support research prototype</p>',
          '<h1>Find a support setup that fits what matters to you</h1>',
          '<p class="au-introduction">TAYA-STEPS asks a small number of choices about how early anxiety support could be organised. It uses those choices to rank the support configurations included in this simulated research scenario.</p>',
          '<div class="action-row">',
            '<button class="au-btn au-btn--large" id="start-flow" type="button">Start the preference check</button>',
            '<button class="au-btn au-btn--tertiary" id="open-research-home" type="button">How this research prototype works</button>',
          '</div>',
          '<p class="hero-note">This version uses simulated DCE estimates and simulated service scenarios. It does not diagnose anxiety, decide whether support is clinically appropriate, book care, or predict treatment outcomes.</p>',
        '</div>',
      '</section>',

      '<section class="section">',
        '<div class="container">',
          '<div class="section-heading"><h2>What you will do</h2><p>The participant pathway separates learning your preferences from checking how well the short preference model predicts later choices.</p></div>',
          '<div class="steps-grid">',
            stepCard('1', 'Learn the features', 'Read short explanations of the six service features used in this simulation.'),
            stepCard('2', 'Make five choices', 'Choose between support setups. You can also say they feel about the same or that you are not sure.'),
            stepCard('3', 'Check the short model', 'Make three final comparisons that are not used to update your preference profile.'),
            stepCard('4', 'Review recommendations', 'See a best-fit option, close alternatives, reasons and trade-offs, then compare them side by side.'),
            stepCard('5', 'Add a parent or carer', 'If you choose, their assessment is completed independently before results are compared.'),
            stepCard('6', 'Create a discussion plan', 'Choose the option you would take forward and complete a short feasibility feedback module.') ,
          '</div>',
        '</div>',
      '</section>',

      '<section class="section section--alt">',
        '<div class="container">',
          '<div class="section-heading"><h2>Active simulated service scenario</h2><p>The recommendation engine ranks only configurations marked available in the active research scenario.</p></div>',
          '<div class="scenario-summary">',
            '<div><span class="metadata-label">Scenario</span><strong>' + esc(scenario.label) + '</strong><p>' + esc(scenario.description) + '</p></div>',
            '<div><span class="metadata-label">Available options</span><strong>' + M.feasibleServices(scenario.id).length + ' of ' + M.serviceOptions.length + '</strong><p>Availability is simulated and is not a claim about any Australian service.</p></div>',
          '</div>',
          (state.viewMode === 'researcher' ? researcherScenarioControls() : ''),
        '</div>',
      '</section>'
    ].join('');

    document.getElementById('start-flow').addEventListener('click', renderAcknowledgement);
    document.getElementById('open-research-home').addEventListener('click', renderResearcherOverview);
    wireResearchStrip();
    wireScenarioControls();
    scrollToMain();
  }

  function stepCard(number, title, text) {
    return '<div class="step-card"><span class="step-number">' + number + '</span><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div>';
  }

  function researcherScenarioControls() {
    return [
      '<div class="research-panel top-gap-24">',
        '<h3>Researcher scenario control</h3>',
        '<p>Changing the scenario changes which service configurations can enter the recommendation set. It does not change the simulated DCE coefficients.</p>',
        '<div class="au-form__item top-gap-16">',
          '<label for="scenario-select">Active service scenario</label>',
          '<select class="au-select" id="scenario-select">',
            M.scenarios.map(function (scenario) { return '<option value="' + esc(scenario.id) + '"' + (scenario.id === state.activeScenarioId ? ' selected' : '') + '>' + esc(scenario.label) + '</option>'; }).join(''),
          '</select>',
        '</div>',
      '</div>'
    ].join('');
  }

  function wireScenarioControls() {
    const select = document.getElementById('scenario-select');
    if (!select) return;
    select.addEventListener('change', function () {
      state.activeScenarioId = select.value;
      state.filter = null;
      R.setScenario(state.activeScenarioId);
      renderHome();
    });
  }

  function renderResearcherOverview() {
    setMode('researcher');
    const record = R.getRecord();
    const scenario = M.getScenario(state.activeScenarioId);
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container">',
          '<div class="results-header">',
            '<div><p class="eyebrow">Researcher view</p><h1>How V10 works</h1><p class="au-introduction">This view exposes the simulated model, scenario logic, validation design and research record that are hidden from the participant-facing flow.</p></div>',
            '<div class="results-header__meta"><p><strong>Build:</strong> ' + esc(C.build) + '</p><p><strong>Model:</strong> ' + esc(M.MODEL_VERSION) + '</p><p><strong>Scenario:</strong> ' + esc(scenario.version) + '</p><p><strong>Data mode:</strong> ' + esc(C.dataMode) + '</p></div>',
          '</div>',

          '<div class="research-grid">',
            researchCard('Adaptive elicitation', 'Five tasks are selected sequentially using simulated class-specific choice probabilities and posterior-weighted task discrimination. “Not sure” records uncertainty without updating the posterior.'),
            researchCard('Validation', 'Three hold-out choices are answered after the adaptive stage. They are not used to update the posterior. Agreement with the model prediction is stored for methodological evaluation.'),
            researchCard('Service feasibility', 'Only options marked available in the active simulated service scenario are ranked. A must-have filter can further restrict the feasible set.'),
            researchCard('Recommendation strength', 'The participant sees qualitative ranking strength rather than an automatic 100/100 score. Researcher output retains utility gap, share gap and normalised entropy.'),
            researchCard('Dyad separation', 'The young person and parent or carer complete independent profiles. The concordance view compares them without averaging utilities.'),
            researchCard('Research record', 'The client records non-identifying study events, model and scenario versions, timings, choices, posterior snapshots, validation predictions, recommendations, shared choice and feedback.') ,
          '</div>',

          '<section class="top-gap-40">',
            '<div class="section-heading"><h2>Simulated latent class prior</h2><p>These values are demonstration inputs only and do not pre-empt the results of the proposed national DCE.</p></div>',
            '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Simulated class</th><th>Prior probability</th></tr></thead><tbody>',
              M.latentClasses.map(function (cls) { return '<tr><td>' + esc(cls.label) + '</td><td>' + pct(cls.prior, 0) + '</td></tr>'; }).join(''),
            '</tbody></table></div>',
          '</section>',

          '<section class="top-gap-40">',
            '<div class="section-heading"><h2>Service scenario</h2><p>' + esc(scenario.description) + '</p></div>',
            researcherScenarioControls(),
            '<div class="compare-table-wrap top-gap-24"><table class="compare-table"><thead><tr><th>Configuration</th><th>Status</th><th>Reason</th></tr></thead><tbody>',
              M.serviceOptions.map(function (option) {
                const entry = scenario.availability[option.id];
                return '<tr><td><strong>' + esc(option.name) + '</strong></td><td>' + (entry.available ? 'Included' : 'Excluded') + '</td><td>' + esc(entry.reason) + '</td></tr>';
              }).join(''),
            '</tbody></table></div>',
          '</section>',

          '<section class="top-gap-40">',
            '<div class="section-heading"><h2>Current research record</h2><p>The shareable build keeps this record in memory and allows JSON export. No remote endpoint is configured in the public build.</p></div>',
            '<div class="metric-grid">',
              metricCard('Session ID', record.sessionId),
              metricCard('Dyad ID', record.dyadId),
              metricCard('Events logged', String(record.events.length)),
              metricCard('Remote endpoint', C.studyEndpoint ? 'Configured' : 'Not configured'),
            '</div>',
            '<div class="action-row"><button class="au-btn" id="research-download" type="button">Download JSON research record</button><button class="au-btn au-btn--secondary" id="research-start" type="button">Start participant demonstration</button><button class="au-btn au-btn--tertiary" id="research-home" type="button">Back to home</button></div>',
          '</section>',
        '</div>',
      '</section>'
    ].join('');

    wireResearchStrip();
    wireScenarioControls();
    document.getElementById('research-download').addEventListener('click', function () { R.download(); });
    document.getElementById('research-start').addEventListener('click', function () { setMode('participant'); renderAcknowledgement(); });
    document.getElementById('research-home').addEventListener('click', renderHome);
    scrollToMain();
  }

  function researchCard(title, text) {
    return '<article class="research-card"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></article>';
  }

  function metricCard(label, value) {
    return '<div class="metric-card"><span>' + esc(label) + '</span><strong>' + esc(value) + '</strong></div>';
  }

  function renderAcknowledgement() {
    R.log('acknowledgement_opened', { role: 'adolescent' });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<p class="eyebrow">Before the demonstration</p>',
          '<h1>Know what this version does</h1>',
          '<p class="au-introduction">This shareable build is for research development and demonstration. It is not an ethics-approved participant consent form and it does not provide care.</p>',
          '<div class="au-callout au-callout--warning"><h2>Simulation only</h2><p>All DCE estimates, latent classes, service configurations, service availability and recommendations in V10 are simulated. The final study would replace this screen with the ethics-approved information and consent or assent process.</p></div>',
          '<fieldset class="au-fieldset top-gap-32" id="ack-fieldset">',
            '<legend>I understand that:</legend>',
            checkbox('ack-1', 'This prototype uses simulated data and simulated service options.'),
            checkbox('ack-2', 'The results are preference-based research outputs, not clinical advice or a diagnosis.'),
            checkbox('ack-3', 'Nothing I choose here books an appointment or confirms that a real service can provide the option.'),
            checkbox('ack-4', 'This demonstration stores a non-identifying session record in this browser memory so the research workflow can be reviewed.'),
          '</fieldset>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="ack-continue" type="button" disabled>Continue</button><button class="au-btn au-btn--tertiary" id="ack-back" type="button">Back</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    const checks = Array.from(document.querySelectorAll('#ack-fieldset input[type="checkbox"]'));
    const continueButton = document.getElementById('ack-continue');
    function update() { continueButton.disabled = !checks.every(function (x) { return x.checked; }); }
    checks.forEach(function (check) { check.addEventListener('change', update); });
    continueButton.addEventListener('click', function () {
      state.acknowledgementComplete = true;
      R.log('acknowledgement_completed', { items: checks.length });
      renderDecisionAndFeatureGuide();
    });
    document.getElementById('ack-back').addEventListener('click', renderHome);
    scrollToMain();
  }

  function checkbox(id, text) {
    return '<div class="au-form__item-type--checkbox"><div class="au-control-input"><input class="au-control-input__input" type="checkbox" id="' + id + '"><label class="au-control-input__text" for="' + id + '">' + esc(text) + '</label></div></div>';
  }

  function renderDecisionAndFeatureGuide() {
    R.log('feature_guide_opened', { role: 'adolescent' });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container">',
          '<div class="decision-banner">',
            '<p class="eyebrow">The decision</p>',
            '<h1>Which way of receiving early anxiety support would work best for you?</h1>',
            '<p>The options in this demonstration compare <strong>how support is organised and delivered</strong>. TAYA-STEPS does not decide whether you need treatment or which treatment is clinically best.</p>',
          '</div>',
          '<div class="section-heading top-gap-40"><h2>Six features you will compare</h2><p>Open any feature for a short explanation. The same six features appear in every choice so you can compare options consistently.</p></div>',
          '<div class="feature-guide">',
            Object.keys(M.attributes).map(function (attr) {
              const a = M.attributes[attr];
              return '<details class="feature-guide__item"><summary><span>' + esc(a.label) + '</span><span class="summary-hint">What does this mean?</span></summary><div><p>' + esc(a.help) + '</p><ul>' + Object.keys(a.levels).map(function (level) { return '<li>' + esc(a.levels[level]) + '</li>'; }).join('') + '</ul></div></details>';
            }).join(''),
          '</div>',
          '<div class="au-callout"><h2>How to answer</h2><p>Choose the option that would work better for you. If both would work about the same, say so. If you cannot decide or do not understand enough to choose, select <strong>I am not sure</strong>. Those responses are handled differently in the model.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="features-continue" type="button">Start my five choices</button><button class="au-btn au-btn--tertiary" id="features-back" type="button">Back</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('features-continue').addEventListener('click', function () {
      state.featureGuideSeen = true;
      R.log('feature_guide_completed', { role: 'adolescent' });
      state.person = 'adolescent';
      startAdaptiveTask();
    });
    document.getElementById('features-back').addEventListener('click', renderAcknowledgement);
    scrollToMain();
  }

  function startAdaptiveTask() {
    const profile = activeProfile();
    if (profile.answers.length >= ADAPTIVE_TASKS) {
      renderValidationIntro();
      return;
    }
    const task = M.selectNextTask(profile.posterior, profile.usedTaskIds);
    if (!task) { renderValidationIntro(); return; }
    profile.currentTask = task;
    profile.currentTaskStartedAt = performance.now();
    R.log('adaptive_task_presented', {
      role: state.person,
      taskNumber: profile.answers.length + 1,
      taskId: task.id,
      differingAttributes: M.differentAttributes(task)
    });
    renderChoiceTask(task, false);
  }

  function renderChoiceTask(task, isValidation) {
    const profile = activeProfile();
    const number = isValidation ? profile.validationAnswers.length + 1 : profile.answers.length + 1;
    const total = isValidation ? VALIDATION_TASKS : ADAPTIVE_TASKS;
    const differing = M.differentAttributes(task);
    const progressText = isValidation ? 'Final comparison ' + number + ' of ' + total : 'Preference choice ' + number + ' of ' + total;
    const heading = isValidation ? 'Which support setup would work better for you?' : 'Which support setup would work better for you?';
    const intro = isValidation
      ? 'These final comparisons check how well the short preference model predicts choices. They do not change your preference profile.'
      : 'Focus on the features that matter to you. Features with different levels are highlighted.';

    app.innerHTML = researchStatusStrip() + [
      '<div class="progress-region"><div class="container progress-wrap"><div class="progress-meta"><strong>' + esc(progressText) + '</strong><span>' + number + '/' + total + '</span></div><div class="progress-track" aria-hidden="true"><div class="progress-bar" style="width:' + Math.round((number - 1) / total * 100) + '%"></div></div></div></div>',
      '<section class="page-shell page-shell--compact">',
        '<div class="container">',
          '<div class="choice-heading"><p class="eyebrow">' + (isValidation ? 'Validation check' : roleLabel() + ' preference check') + '</p><h1>' + esc(heading) + '</h1><p>' + esc(intro) + '</p></div>',
          '<div class="choice-grid">',
            choiceCard('a', 'Option A', task.a, differing),
            choiceCard('b', 'Option B', task.b, differing),
          '</div>',
          '<div class="choice-secondary" aria-label="Other response options">',
            '<button class="au-btn au-btn--secondary" type="button" data-answer="same">These would work about the same</button>',
            '<button class="au-btn au-btn--secondary" type="button" data-answer="unsure">I am not sure</button>',
          '</div>',
          '<p class="choice-note">“About the same” means you see little preference between the two. “I am not sure” means you do not have enough confidence to choose. In this prototype, an unsure response is recorded but does not change the preference posterior.</p>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.querySelectorAll('[data-answer]').forEach(function (button) {
      button.addEventListener('click', function () {
        handleChoiceAnswer(task, button.dataset.answer, isValidation);
      });
    });
    scrollToMain();
  }

  function choiceCard(side, title, values, differing) {
    return [
      '<article class="choice-card" aria-label="' + esc(title) + '">',
        '<div class="choice-card__header"><h2>' + esc(title) + '</h2></div>',
        '<div class="choice-card__body"><dl>',
          Object.keys(M.attributes).map(function (attr) {
            const different = differing.indexOf(attr) !== -1;
            return '<div class="attribute-row' + (different ? ' attribute-row--different' : '') + '"><dt>' + esc(M.attributes[attr].short) + (different ? '<span class="difference-badge">Different</span>' : '') + '</dt><dd>' + esc(M.attributes[attr].levels[values[attr]]) + '</dd></div>';
          }).join(''),
        '</dl></div>',
        '<div class="choice-card__footer"><button class="au-btn au-btn--large" type="button" data-answer="' + side + '">Choose ' + esc(title) + '</button></div>',
      '</article>'
    ].join('');
  }

  function handleChoiceAnswer(task, answer, isValidation) {
    const profile = activeProfile();
    const elapsed = msToSeconds(performance.now() - profile.currentTaskStartedAt);
    if (isValidation) {
      const prediction = M.predictTask(profile.posterior, task);
      profile.validationAnswers.push({
        taskId: task.id,
        answer: answer,
        responseSeconds: elapsed,
        prediction: prediction
      });
      R.log('validation_answer', {
        role: state.person,
        taskId: task.id,
        answer: answer,
        responseSeconds: elapsed,
        prediction: prediction
      });
      logProfile(state.person);
      if (profile.validationAnswers.length >= VALIDATION_TASKS) {
        profile.validationCompleted = true;
        logProfile(state.person);
        finishProfile();
      } else {
        startValidationTask();
      }
      return;
    }

    const before = profile.posterior.slice();
    const after = M.updatePosterior(before, task, answer);
    profile.posterior = after;
    profile.usedTaskIds.push(task.id);
    profile.answers.push({
      taskId: task.id,
      answer: answer,
      responseSeconds: elapsed,
      posteriorBefore: before,
      posteriorAfter: after
    });
    R.log('adaptive_answer', {
      role: state.person,
      taskId: task.id,
      answer: answer,
      responseSeconds: elapsed,
      posteriorBefore: before,
      posteriorAfter: after,
      posteriorChanged: answer !== 'unsure'
    });
    logProfile(state.person);
    startAdaptiveTask();
  }

  function renderValidationIntro() {
    const profile = activeProfile();
    profile.currentTask = null;
    R.log('validation_intro_opened', { role: state.person });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<p class="eyebrow">Final comparisons</p>',
          '<h1>Three quick checks before your results</h1>',
          '<p class="au-introduction">Your preference profile is now fixed. The next three comparisons are used only to check how well the short preference model predicts choices it has not used to learn your profile.</p>',
          '<div class="au-callout"><h2>They will not change your result</h2><p>The recommendation engine will continue to use the preference profile estimated from your five adaptive choices. The three validation choices are stored separately.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="start-validation" type="button">Start final comparisons</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('start-validation').addEventListener('click', startValidationTask);
    scrollToMain();
  }

  function startValidationTask() {
    const profile = activeProfile();
    const task = M.validationTasks[profile.validationAnswers.length];
    if (!task) { finishProfile(); return; }
    profile.currentTask = task;
    profile.currentTaskStartedAt = performance.now();
    R.log('validation_task_presented', {
      role: state.person,
      taskNumber: profile.validationAnswers.length + 1,
      taskId: task.id,
      differingAttributes: M.differentAttributes(task),
      prediction: M.predictTask(profile.posterior, task)
    });
    renderChoiceTask(task, true);
  }

  function finishProfile() {
    const profile = activeProfile();
    profile.completed = true;
    profile.validationCompleted = true;
    const ranking = M.rankServices(profile.posterior, state.activeScenarioId);
    profile.recommendationSnapshot = recommendationSnapshot(ranking);
    logProfile(state.person);
    R.log('profile_completed', {
      role: state.person,
      validation: M.validationSummary(profile),
      recommendation: profile.recommendationSnapshot
    });
    state.filter = null;
    if (state.person === 'parent') renderParentResults();
    else renderResults();
  }

  function recommendationSnapshot(ranking) {
    if (!ranking.length) return null;
    return {
      scenarioId: state.activeScenarioId,
      optionIds: ranking.map(function (x) { return x.id; }),
      topOptionId: ranking[0].id,
      choiceShares: ranking.map(function (x) { return { id: x.id, share: x.choiceShare }; }),
      strength: ranking[0].rankingStrength
    };
  }

  function topPriorities(profile) {
    return M.attributeImportance(profile.posterior).slice(0, 3);
  }

  function renderResults() {
    state.person = 'adolescent';
    renderProfileResults('adolescent');
  }

  function renderParentResults() {
    state.person = 'parent';
    renderProfileResults('parent');
  }

  function renderProfileResults(role) {
    const profile = role === 'parent' ? state.parent : state.adolescent;
    const rankings = M.rankServices(profile.posterior, state.activeScenarioId, state.filter);
    const unfiltered = M.rankServices(profile.posterior, state.activeScenarioId);
    const importance = M.attributeImportance(profile.posterior);
    const validation = M.validationSummary(profile);
    const scenario = M.getScenario(state.activeScenarioId);
    const roleTitle = role === 'parent' ? 'Your parent or carer preference results' : 'Your preference results';
    const roleIntro = role === 'parent'
      ? 'These results were calculated independently from the parent or carer answers. The young person results remained hidden while this profile was completed.'
      : 'These results use your five adaptive choices. The three final validation comparisons did not change your preference profile.';

    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container">',
          '<div class="results-header">',
            '<div><p class="eyebrow">' + esc(role === 'parent' ? 'Independent parent or carer profile' : 'Personalised preference profile') + '</p><h1>' + esc(roleTitle) + '</h1><p class="au-introduction">' + esc(roleIntro) + '</p></div>',
            '<div class="results-header__meta"><p><strong>Research scenario:</strong> ' + esc(scenario.label) + '</p><p><strong>Feasible options before filtering:</strong> ' + unfiltered.length + '</p><p><strong>Adaptive choices:</strong> ' + profile.answers.length + '</p><p><strong>Validation choices:</strong> ' + profile.validationAnswers.length + '</p></div>',
          '</div>',

          recommendationStrengthCallout(unfiltered),

          '<section class="top-gap-40">',
            '<div class="section-heading"><h2>What seems most important to you</h2><p>The first three features have the greatest relative importance in this simulated posterior preference profile.</p></div>',
            '<div class="preference-grid">',
              '<div class="preference-bars">' + importance.slice(0, 3).map(preferenceBar).join('') + '</div>',
              '<div class="profile-summary"><h3>Your top three</h3><ol>' + importance.slice(0, 3).map(function (row) { return '<li>' + esc(row.label) + '</li>'; }).join('') + '</ol><details><summary>See all six features</summary><div class="preference-bars top-gap-16">' + importance.map(preferenceBar).join('') + '</div></details></div>',
            '</div>',
          '</section>',

          '<section class="top-gap-48" id="recommendation-section">',
            '<div class="section-heading"><h2>' + (state.filter ? 'Recommendations after your must-have filter' : 'Your personalised support options') + '</h2><p>These are preference rankings within the active simulated service scenario. They are not clinical recommendations.</p></div>',
            rankings.length ? '<div class="recommendations">' + rankings.slice(0, 3).map(function (option, index) { return recommendationCard(option, index, profile.posterior, rankings); }).join('') + '</div>' : noFilteredOptions(),
          '</section>',

          rankings.length ? compareSection(rankings.slice(0, 3), importance) : '',
          mustHaveExplorer(role),

          '<section class="top-gap-48">',
            '<div class="au-callout"><h2>How the short model performed on your final comparisons</h2><p>For this demonstration session, ' + validationText(validation) + ' This is an individual simulation output, not evidence of the tool’s predictive validity.</p></div>',
            (state.viewMode === 'researcher' ? validationResearchDetails(validation, profile) : ''),
          '</section>',

          role === 'adolescent' ? adolescentNextActions() : parentNextActions(),
        '</div>',
      '</section>'
    ].join('');

    wireResearchStrip();
    wireResultActions(role);
    scrollToMain();
  }

  function recommendationStrengthCallout(rankings) {
    if (!rankings.length) return '';
    const strength = rankings[0].rankingStrength;
    const title = strength.code === 'close' ? 'Two options are very close' : strength.label;
    return '<div class="au-callout ' + (strength.code === 'close' ? 'au-callout--warning' : '') + '"><h2>' + esc(title) + '</h2><p>' + esc(strength.detail) + '</p>' + (strength.code === 'close' ? '<p><strong>Compare the first two carefully.</strong> The tool does not force a stronger distinction than the simulated model supports.</p>' : '') + '</div>';
  }

  function preferenceBar(row) {
    return '<div class="preference-bar"><div class="preference-bar__label"><strong>' + esc(row.label) + '</strong><span>' + row.percent + '% relative importance</span></div><div class="preference-bar__track" aria-hidden="true"><div class="preference-bar__fill" style="width:' + Math.max(2, row.percent) + '%"></div></div></div>';
  }

  function recommendationCard(option, index, posterior, comparisonOptions) {
    const explanation = M.optionExplanation(option, posterior, comparisonOptions);
    const rankText = index === 0 ? 'Best fit for your preferences' : (index === 1 ? 'Close alternative' : 'Another available option');
    const positives = explanation.positives.length ? explanation.positives : M.serviceFeatureRows(option).slice(0, 2).map(function (row) { return { text: row.value }; });
    const tradeoff = explanation.negatives.length
      ? '<div class="tradeoff"><strong>Main compromise:</strong> ' + esc(explanation.negatives[0].text) + ' is less aligned with the pattern estimated from your choices.</div>'
      : '<div class="tradeoff tradeoff--neutral"><strong>Main compromise:</strong> No single feature is markedly below the average contribution of the other feasible options in this simulated model.</div>';
    return [
      '<article class="recommendation' + (index === 0 ? ' recommendation--top' : '') + '">',
        '<div class="recommendation__topline">',
          '<div><p class="recommendation__rank">' + esc(rankText) + '</p><h3>' + esc(option.name) + '</h3><p>' + esc(option.summary) + '</p></div>',
          '<div class="rank-chip" aria-label="Rank ' + option.rank + '"><span>Rank</span><strong>' + option.rank + '</strong></div>',
        '</div>',
        '<div class="recommendation__body">',
          '<div><h4>Why this option ranked here</h4><p class="small">Your answers suggest greater preference for features such as:</p><ul class="reason-list">',
            positives.map(function (row) { return '<li>' + icon('check') + '<span>' + esc(row.text) + '</span></li>'; }).join(''),
          '</ul>' + tradeoff + '</div>',
          '<div><h4>Key features</h4><dl class="mini-feature-list">' + M.serviceFeatureRows(option).slice(0, 4).map(function (row) { return '<div><dt>' + esc(row.label) + '</dt><dd>' + esc(row.value) + '</dd></div>'; }).join('') + '</dl></div>',
        '</div>',
        '<details class="service-details"><summary>See all six service features</summary><dl>' + M.serviceFeatureRows(option).map(function (row) { return '<div class="attribute-row"><dt>' + esc(row.label) + '</dt><dd>' + esc(row.value) + '</dd></div>'; }).join('') + '</dl></details>',
      '</article>'
    ].join('');
  }

  function compareSection(options, importance) {
    const attrOrder = importance.map(function (row) { return row.attr; });
    return [
      '<section class="top-gap-48">',
        '<div class="section-heading"><h2>Compare your top options</h2><p>Your most important features are shown first. This makes the trade-offs easier to see.</p></div>',
        '<div class="compare-table-wrap"><table class="compare-table compare-table--options">',
          '<thead><tr><th>Feature</th>' + options.map(function (o, i) { return '<th>' + (i === 0 ? '<span class="table-best">Best fit</span>' : '') + esc(o.name) + '</th>'; }).join('') + '</tr></thead>',
          '<tbody>' + attrOrder.map(function (attr, idx) {
            return '<tr><th scope="row">' + esc(M.attributes[attr].short) + (idx < 3 ? '<span class="priority-tag">Top priority</span>' : '') + '</th>' + options.map(function (o) { return '<td>' + esc(M.attributes[attr].levels[o.values[attr]]) + '</td>'; }).join('') + '</tr>';
          }).join('') + '</tbody>',
        '</table></div>',
      '</section>'
    ].join('');
  }

  function mustHaveExplorer(role) {
    return [
      '<section class="top-gap-48">',
        '<div class="section-heading"><h2>Try a must-have feature</h2><p>Choose one service feature you would require. TAYA-STEPS will then re-rank only the simulated options that meet that requirement.</p></div>',
        '<div class="explorer">',
          '<div class="explorer-grid">',
            '<div class="au-form__item"><label for="filter-attr">Feature</label><select class="au-select" id="filter-attr"><option value="">Choose a feature</option>' + Object.keys(M.attributes).map(function (attr) { return '<option value="' + attr + '">' + esc(M.attributes[attr].label) + '</option>'; }).join('') + '</select></div>',
            '<div class="au-form__item"><label for="filter-level">Required level</label><select class="au-select" id="filter-level" disabled><option value="">Choose a level</option></select></div>',
            '<button class="au-btn" type="button" id="apply-filter" disabled>Apply</button>',
          '</div>',
          state.filter ? '<div class="filter-active top-gap-16"><strong>Current must-have:</strong> ' + esc(M.attributes[state.filter.attr].levels[state.filter.level]) + '<button class="au-btn au-btn--tertiary au-btn--small" type="button" id="clear-filter">Clear filter</button></div>' : '',
        '</div>',
      '</section>'
    ].join('');
  }

  function noFilteredOptions() {
    return '<div class="au-callout au-callout--warning"><h3>No simulated option meets that must-have feature</h3><p>The active research scenario contains no available configuration with that level. Clear the filter or choose a different requirement.</p></div>';
  }

  function validationText(summary) {
    if (!summary.total) return 'no validation choices were recorded.';
    if (!summary.evaluable) return 'all final comparisons were answered as about the same or not sure, so directional agreement could not be calculated.';
    return summary.matches + ' of ' + summary.evaluable + ' directional validation choice' + (summary.evaluable === 1 ? '' : 's') + ' matched the option given the higher modelled probability';
  }

  function validationResearchDetails(summary, profile) {
    return [
      '<details class="research-panel top-gap-16"><summary>Researcher validation details</summary><div class="top-gap-16">',
        '<div class="metric-grid">',
          metricCard('Evaluable choices', String(summary.evaluable)),
          metricCard('Directional agreement', summary.agreement == null ? 'Not estimable' : pct(summary.agreement, 0)),
          metricCard('Mean probability of chosen option', summary.meanChosenProbability == null ? 'Not estimable' : pct(summary.meanChosenProbability, 1)),
          metricCard('Same / unsure', summary.same + ' / ' + summary.unsure),
        '</div>',
        '<div class="compare-table-wrap top-gap-16"><table class="compare-table"><thead><tr><th>Task</th><th>Response</th><th>Predicted higher option</th><th>P(A)</th><th>Response time</th></tr></thead><tbody>' + profile.validationAnswers.map(function (row) {
          return '<tr><td>' + esc(row.taskId) + '</td><td>' + esc(row.answer) + '</td><td>' + esc(row.prediction.predicted) + '</td><td>' + pct(row.prediction.pA, 1) + '</td><td>' + row.responseSeconds + ' s</td></tr>';
        }).join('') + '</tbody></table></div>',
      '</div></details>'
    ].join('');
  }

  function adolescentNextActions() {
    return [
      '<section class="top-gap-48">',
        '<div class="next-step-panel">',
          '<div><p class="eyebrow">Next step</p><h2>Would you like to add a parent or carer?</h2><p>If you do, your results will be hidden while they complete the same preference process independently.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="add-parent" type="button">Add parent or carer</button><button class="au-btn au-btn--secondary" id="plan-without-parent" type="button">Continue without parent or carer</button></div>',
        '</div>',
      '</section>'
    ].join('');
  }

  function parentNextActions() {
    return [
      '<section class="top-gap-48">',
        '<div class="next-step-panel">',
          '<div><p class="eyebrow">Independent profiles complete</p><h2>Now compare the two preference profiles</h2><p>The comparison keeps the young person and parent or carer profiles separate. It does not average them into one utility function.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="compare-dyad" type="button">Compare our preferences</button></div>',
        '</div>',
      '</section>'
    ].join('');
  }

  function wireResultActions(role) {
    const attrSelect = document.getElementById('filter-attr');
    const levelSelect = document.getElementById('filter-level');
    const applyButton = document.getElementById('apply-filter');
    if (attrSelect && levelSelect && applyButton) {
      attrSelect.addEventListener('change', function () {
        const attr = attrSelect.value;
        levelSelect.innerHTML = '<option value="">Choose a level</option>';
        if (!attr) { levelSelect.disabled = true; applyButton.disabled = true; return; }
        Object.keys(M.attributes[attr].levels).forEach(function (level) {
          const option = document.createElement('option');
          option.value = level;
          option.textContent = M.attributes[attr].levels[level];
          levelSelect.appendChild(option);
        });
        levelSelect.disabled = false;
        applyButton.disabled = true;
      });
      levelSelect.addEventListener('change', function () { applyButton.disabled = !levelSelect.value; });
      applyButton.addEventListener('click', function () {
        state.filter = { attr: attrSelect.value, level: levelSelect.value };
        R.log('must_have_filter_applied', { role: role, filter: state.filter });
        renderProfileResults(role);
      });
    }
    const clear = document.getElementById('clear-filter');
    if (clear) clear.addEventListener('click', function () { state.filter = null; R.log('must_have_filter_cleared', { role: role }); renderProfileResults(role); });
    const addParent = document.getElementById('add-parent');
    if (addParent) addParent.addEventListener('click', renderParentHandoff);
    const planNoParent = document.getElementById('plan-without-parent');
    if (planNoParent) planNoParent.addEventListener('click', function () { renderPlanChoice(false); });
    const compareDyad = document.getElementById('compare-dyad');
    if (compareDyad) compareDyad.addEventListener('click', renderConcordance);
  }

  function renderParentHandoff() {
    R.log('parent_handoff_started', { dyadId: R.getRecord().dyadId });
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<div class="handoff-lock">' + icon('lock') + '<div><p class="eyebrow">Private handover</p><h1>Young person results are now hidden</h1><p>Hand the device to your parent or carer. They should answer from their own point of view without reviewing your results first.</p></div></div>',
          '<div class="au-callout"><h2>For the parent or carer</h2><p>Please complete the questions independently. The young person’s preference profile and recommendations will remain hidden until you finish your own results.</p></div>',
          '<fieldset class="au-fieldset top-gap-32"><legend>Before continuing</legend>',
            checkbox('parent-ready', 'I am the parent or carer completing this section, and I will answer based on my own preferences for how support could be organised.'),
          '</fieldset>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="parent-start" type="button" disabled>Start parent or carer section</button><button class="au-btn au-btn--tertiary" id="parent-cancel" type="button">Cancel and return to young person results</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    const ready = document.getElementById('parent-ready');
    const start = document.getElementById('parent-start');
    ready.addEventListener('change', function () { start.disabled = !ready.checked; });
    start.addEventListener('click', function () {
      state.person = 'parent';
      state.parent = freshProfile();
      state.filter = null;
      R.log('parent_independent_section_started', {});
      renderParentFeatureGuide();
    });
    document.getElementById('parent-cancel').addEventListener('click', renderResults);
    scrollToMain();
  }

  function renderParentFeatureGuide() {
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<p class="eyebrow">Parent or carer section</p>',
          '<h1>Think about what would make support workable for the young person and family</h1>',
          '<p class="au-introduction">You will see the same six service features and make five independent choices, followed by three final validation comparisons.</p>',
          '<div class="feature-list top-gap-24">' + Object.keys(M.attributes).map(function (attr) { return '<div class="feature-item">' + icon('check') + '<div><strong>' + esc(M.attributes[attr].label) + '</strong><span>' + esc(M.attributes[attr].help) + '</span></div></div>'; }).join('') + '</div>',
          '<div class="au-callout"><h2>Your answers stay separate</h2><p>TAYA-STEPS will not average your utility estimates with the young person’s estimates. The comparison screen will show where priorities and option rankings differ.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="parent-feature-continue" type="button">Start parent or carer choices</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('parent-feature-continue').addEventListener('click', startAdaptiveTask);
    scrollToMain();
  }

  function renderConcordance() {
    const comparisons = M.compareProfiles(state.adolescent.posterior, state.parent.posterior);
    const aRank = M.rankServices(state.adolescent.posterior, state.activeScenarioId);
    const pRank = M.rankServices(state.parent.posterior, state.activeScenarioId);
    const pMap = {}; pRank.forEach(function (row) { pMap[row.id] = row.rank; });
    const common = aRank.map(function (option) {
      return { option: option, aRank: option.rank, pRank: pMap[option.id], maxRank: Math.max(option.rank, pMap[option.id]), sumRank: option.rank + pMap[option.id] };
    }).sort(function (x, y) { return x.maxRank - y.maxRank || x.sumRank - y.sumRank; });
    R.log('dyad_concordance_viewed', { priorityDifferences: comparisons, rankings: common.map(function (x) { return { optionId: x.option.id, adolescentRank: x.aRank, parentRank: x.pRank }; }) });

    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container">',
          '<div class="section-heading"><p class="eyebrow">Young person and parent or carer</p><h1>Where your preferences align and differ</h1><p>The two profiles remain separate. Differences are shown as percentage-point gaps in relative attribute importance. V10 does not label arbitrary cut-offs as “close” or “different”.</p></div>',

          '<section class="top-gap-32">',
            '<div class="section-heading"><h2>Priority comparison</h2><p>Larger gaps identify features that may be especially useful to discuss together.</p></div>',
            '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Service feature</th><th>Young person</th><th>Parent or carer</th><th>Absolute gap</th></tr></thead><tbody>' + comparisons.map(function (row) {
              return '<tr><td><strong>' + esc(row.label) + '</strong></td><td>' + row.adolescent + '%</td><td>' + row.parent + '%</td><td><strong>' + row.difference + ' percentage points</strong></td></tr>';
            }).join('') + '</tbody></table></div>',
          '</section>',

          '<section class="top-gap-40">',
            '<div class="section-heading"><h2>How you rank the same feasible options</h2><p>The first row minimises the worse rank across the two independent profiles. It is shown as a conversation starter, not as a combined recommendation.</p></div>',
            '<div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Simulated option</th><th>Young person rank</th><th>Parent or carer rank</th><th>Discussion use</th></tr></thead><tbody>' + common.map(function (row, index) {
              const note = index === 0 ? 'Conversation starter with the best worst-rank position' : (row.maxRank <= 3 ? 'In both top-three sets' : 'Lower for at least one profile');
              return '<tr><td><strong>' + esc(row.option.name) + '</strong><br><span class="small muted">' + esc(row.option.summary) + '</span></td><td><span class="rank-pill">' + row.aRank + '</span></td><td><span class="rank-pill">' + row.pRank + '</span></td><td>' + esc(note) + '</td></tr>';
            }).join('') + '</tbody></table></div>',
          '</section>',

          '<div class="au-callout top-gap-40"><h2>No automatic averaging</h2><p>TAYA-STEPS does not decide whose preferences count more. The purpose of this screen is to make agreement and disagreement visible before a shared discussion.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="make-plan" type="button">Choose a shared discussion plan</button><button class="au-btn au-btn--secondary" id="back-young-results" type="button">Review young person results</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('make-plan').addEventListener('click', function () { renderPlanChoice(true); });
    document.getElementById('back-young-results').addEventListener('click', renderResults);
    scrollToMain();
  }

  function planOptions(includeParent) {
    const youth = M.rankServices(state.adolescent.posterior, state.activeScenarioId);
    if (!includeParent || !state.parent.completed) return youth;
    const parent = M.rankServices(state.parent.posterior, state.activeScenarioId);
    const pMap = {}; parent.forEach(function (x) { pMap[x.id] = x.rank; });
    return youth.slice().sort(function (x, y) {
      const xMax = Math.max(x.rank, pMap[x.id]);
      const yMax = Math.max(y.rank, pMap[y.id]);
      return xMax - yMax || (x.rank + pMap[x.id]) - (y.rank + pMap[y.id]);
    });
  }

  function renderPlanChoice(includeParent) {
    const options = planOptions(includeParent);
    const youthRank = M.rankServices(state.adolescent.posterior, state.activeScenarioId);
    const parentRank = state.parent.completed ? M.rankServices(state.parent.posterior, state.activeScenarioId) : [];
    const yMap = {}; youthRank.forEach(function (x) { yMap[x.id] = x.rank; });
    const pMap = {}; parentRank.forEach(function (x) { pMap[x.id] = x.rank; });
    state.selectedPlanOptionId = options[0] ? options[0].id : null;
    state.selectedPlanReason = state.selectedPlanOptionId === (youthRank[0] && youthRank[0].id) ? 'first_recommended' : 'alternative_after_comparison';

    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure-wide">',
          '<p class="eyebrow">Discussion plan</p>',
          '<h1>Choose the simulated option you would take forward for discussion</h1>',
          '<p class="au-introduction">The ranking is a starting point. You can select any option available in the active research scenario.</p>',
          '<fieldset class="au-fieldset plan-options" id="plan-options"><legend>Available simulated options</legend>' + options.map(function (option, index) {
            const rankLine = state.parent.completed ? 'Young person rank ' + yMap[option.id] + ', parent or carer rank ' + pMap[option.id] : 'Young person rank ' + yMap[option.id];
            return '<div class="au-form__item-type--radio"><div class="au-control-input"><input class="au-control-input__input" type="radio" name="plan-option" id="plan-' + option.id + '" value="' + option.id + '"' + (index === 0 ? ' checked' : '') + '><label class="au-control-input__text" for="plan-' + option.id + '"><span class="option-title">' + esc(option.name) + '</span><span class="option-summary">' + esc(option.summary) + '</span><span class="option-ranks">' + esc(rankLine) + '</span></label></div></div>';
          }).join('') + '</fieldset>',
          '<div class="au-form__item top-gap-24"><label for="plan-reason">Why are you taking this option forward?</label><select class="au-select" id="plan-reason">',
            '<option value="first_recommended">It is the young person’s first-ranked option</option>',
            '<option value="alternative_after_comparison">Another option felt more workable after comparing trade-offs</option>',
            '<option value="parent_discussion">The parent or carer discussion changed which option felt workable</option>',
            '<option value="must_have_feature">A must-have service feature influenced the choice</option>',
            '<option value="other_preference_reason">Another preference-related reason</option>',
          '</select></div>',
          '<div class="au-callout au-callout--warning"><h2>Prototype limitation</h2><p>This selection does not book care or confirm that the configuration exists in a real service. All options and availability in this build are simulated.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="confirm-plan" type="button">Create support summary</button><button class="au-btn au-btn--secondary" id="cancel-plan" type="button">Back</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.querySelectorAll('input[name="plan-option"]').forEach(function (input) {
      input.addEventListener('change', function () { state.selectedPlanOptionId = input.value; });
    });
    document.getElementById('plan-reason').addEventListener('change', function (event) { state.selectedPlanReason = event.target.value; });
    document.getElementById('confirm-plan').addEventListener('click', function () {
      R.saveSharedDecision({ optionId: state.selectedPlanOptionId, reason: state.selectedPlanReason, parentIncluded: state.parent.completed });
      renderPlanSummary();
    });
    document.getElementById('cancel-plan').addEventListener('click', function () { state.parent.completed ? renderConcordance() : renderResults(); });
    scrollToMain();
  }

  function renderPlanSummary() {
    const option = M.serviceOptions.find(function (x) { return x.id === state.selectedPlanOptionId; });
    const youthTop = topPriorities(state.adolescent);
    const parentTop = state.parent.completed ? topPriorities(state.parent) : [];
    if (!option) { renderResults(); return; }
    R.log('support_summary_viewed', { optionId: option.id });

    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure-wide">',
          '<p class="eyebrow no-print">Discussion summary</p>',
          '<h1 class="no-print">Your TAYA-STEPS support summary</h1>',
          '<p class="au-introduction no-print">This is a preference discussion summary from simulated data. It is not a treatment plan or clinical recommendation.</p>',

          '<article class="plan-sheet top-gap-32" id="plan-sheet">',
            '<div class="plan-sheet__header"><h2>TAYA-STEPS support discussion summary</h2><p>V10 research prototype using simulated DCE and service data</p></div>',
            '<div class="plan-sheet__body">',
              '<section class="plan-section"><p class="eyebrow">Option selected for discussion</p><h3>' + esc(option.name) + '</h3><p>' + esc(option.summary) + '</p><dl class="plan-grid">' + M.serviceFeatureRows(option).map(function (row) { return '<div><dt>' + esc(row.label) + '</dt><dd>' + esc(row.value) + '</dd></div>'; }).join('') + '</dl></section>',
              '<section class="plan-section"><h3>Young person’s main preference priorities</h3><ol>' + youthTop.map(function (row) { return '<li>' + esc(row.label) + '</li>'; }).join('') + '</ol></section>',
              (state.parent.completed ? '<section class="plan-section"><h3>Parent or carer main preference priorities</h3><ol>' + parentTop.map(function (row) { return '<li>' + esc(row.label) + '</li>'; }).join('') + '</ol><p>The two profiles were estimated separately and were not averaged.</p></section>' : ''),
              '<section class="plan-section"><h3>Why this option was taken forward</h3><p>' + esc(planReasonText(state.selectedPlanReason)) + '</p></section>',
              '<section class="plan-section"><h3>How to use this summary</h3><p>If this were used in a real service, the option would still need to be checked for clinical appropriateness and actual service availability. If it were not feasible, the next preference-aligned feasible alternatives would be reviewed.</p></section>',
              '<section class="plan-section"><h3>Important</h3><p>TAYA-STEPS V10 does not diagnose anxiety, estimate treatment effectiveness or predict clinical outcomes. All numerical inputs and service configurations in this version are simulated.</p></section>',
            '</div>',
          '</article>',

          '<div class="action-row no-print"><button class="au-btn" id="print-plan" type="button">Print or save as PDF</button><button class="au-btn au-btn--secondary" id="download-summary" type="button">Download text summary</button><button class="au-btn au-btn--large" id="continue-feedback" type="button">Continue to study feedback</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('print-plan').addEventListener('click', function () { window.print(); });
    document.getElementById('download-summary').addEventListener('click', function () { downloadSummary(option, youthTop, parentTop); });
    document.getElementById('continue-feedback').addEventListener('click', renderFeedback);
    scrollToMain();
  }

  function planReasonText(code) {
    const map = {
      first_recommended: 'It was the young person’s first-ranked preference option.',
      alternative_after_comparison: 'Another option felt more workable after comparing the trade-offs.',
      parent_discussion: 'The parent or carer discussion changed which option felt workable.',
      must_have_feature: 'A must-have service feature influenced the option taken forward.',
      other_preference_reason: 'Another preference-related reason influenced the option taken forward.'
    };
    return map[code] || map.other_preference_reason;
  }

  function downloadSummary(option, youthTop, parentTop) {
    const lines = [
      'TAYA-STEPS V10 support discussion summary',
      'Research prototype using simulated preference and service data',
      '',
      'Option selected for discussion: ' + option.name,
      option.summary,
      '',
      'Service features:'
    ];
    M.serviceFeatureRows(option).forEach(function (row) { lines.push('- ' + row.label + ': ' + row.value); });
    lines.push('', 'Young person priorities:');
    youthTop.forEach(function (row, index) { lines.push((index + 1) + '. ' + row.label); });
    if (parentTop.length) {
      lines.push('', 'Parent or carer priorities:');
      parentTop.forEach(function (row, index) { lines.push((index + 1) + '. ' + row.label); });
    }
    lines.push('', 'Reason for taking this option forward: ' + planReasonText(state.selectedPlanReason));
    lines.push('', 'Important: This is not a treatment plan. V10 does not diagnose anxiety, estimate treatment effectiveness or predict clinical outcomes. All numerical inputs and service configurations are simulated.');
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'taya-steps-v10-support-summary.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderFeedback() {
    R.log('feedback_opened', {});
    const items = [
      { id: 'easy_use', text: 'The tool was easy to use.' },
      { id: 'questions_clear', text: 'The choice questions were easy to understand.' },
      { id: 'results_fit', text: 'The results reflected what seemed important to me.' },
      { id: 'why_helped', text: 'The explanations helped me understand why options were ranked.' },
      { id: 'compare_helped', text: 'The comparison helped me understand the trade-offs between options.' },
      { id: 'would_use', text: 'I would be willing to use a tool like this when considering early anxiety support.' }
    ];
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure">',
          '<p class="eyebrow">Study 3 feasibility feedback</p>',
          '<h1>Tell us how the tool worked for you</h1>',
          '<p class="au-introduction">These demonstration feedback items assess usability, comprehension, personal relevance, decision support and willingness to use the tool. They are not presented as a validated scale.</p>',
          '<form id="feedback-form" class="au-form top-gap-32">',
            items.map(function (item, index) { return feedbackItem(item, index + 1); }).join(''),
            '<div class="au-form__item"><label for="confidence">How confident are you that you could explain why you chose the final option?</label><select class="au-select" id="confidence" required><option value="">Choose one</option><option value="1">1, not confident</option><option value="2">2</option><option value="3">3, somewhat confident</option><option value="4">4</option><option value="5">5, very confident</option></select></div>',
            '<div class="au-form__item"><label for="most-useful">Which part was most useful?</label><select class="au-select" id="most-useful" required><option value="">Choose one</option><option value="adaptive_choices">The five preference choices</option><option value="priority_profile">The priority profile</option><option value="recommendations">The ranked recommendations</option><option value="why_tradeoffs">The reasons and trade-offs</option><option value="comparison">The side-by-side comparison</option><option value="parent_comparison">The parent or carer comparison</option><option value="support_summary">The support summary</option></select></div>',
            '<div id="feedback-error" class="form-error hidden" role="alert">Please answer all feedback questions before continuing.</div>',
            '<div class="action-row"><button class="au-btn au-btn--large" type="submit">Complete demonstration</button></div>',
          '</form>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('feedback-form').addEventListener('submit', function (event) {
      event.preventDefault();
      const form = event.currentTarget;
      const values = {};
      let complete = true;
      items.forEach(function (item) {
        const checked = form.querySelector('input[name="' + item.id + '"]:checked');
        if (!checked) complete = false;
        else values[item.id] = Number(checked.value);
      });
      const confidence = document.getElementById('confidence').value;
      const mostUseful = document.getElementById('most-useful').value;
      if (!confidence || !mostUseful) complete = false;
      if (!complete) {
        const error = document.getElementById('feedback-error');
        error.classList.remove('hidden');
        error.focus();
        return;
      }
      values.confidence = Number(confidence);
      values.mostUseful = mostUseful;
      values.parentIncluded = state.parent.completed;
      state.feedback = values;
      R.saveFeedback(values);
      R.complete();
      renderCompletion();
    });
    scrollToMain();
  }

  function feedbackItem(item, index) {
    const labels = ['Strongly disagree', 'Disagree', 'Neither agree nor disagree', 'Agree', 'Strongly agree'];
    return '<fieldset class="au-fieldset feedback-item"><legend>' + index + '. ' + esc(item.text) + '</legend><div class="likert-row">' + labels.map(function (label, i) {
      const value = i + 1;
      const id = item.id + '-' + value;
      return '<div class="likert-option"><input type="radio" id="' + id + '" name="' + item.id + '" value="' + value + '"><label for="' + id + '"><span>' + value + '</span><small>' + esc(label) + '</small></label></div>';
    }).join('') + '</div></fieldset>';
  }

  function renderCompletion() {
    const record = R.getRecord();
    const validation = M.validationSummary(state.adolescent);
    app.innerHTML = researchStatusStrip() + [
      '<section class="page-shell">',
        '<div class="container measure-wide">',
          '<div class="completion-mark">' + icon('check') + '</div>',
          '<p class="eyebrow">Demonstration complete</p>',
          '<h1>TAYA-STEPS V10 session complete</h1>',
          '<p class="au-introduction">The full preference, validation, recommendation, dyad and feedback workflow has been completed for this simulated session.</p>',
          '<div class="metric-grid top-gap-32">',
            metricCard('Adaptive choices', String(state.adolescent.answers.length)),
            metricCard('Validation choices', String(state.adolescent.validationAnswers.length)),
            metricCard('Validation agreement', validation.agreement == null ? 'Not estimable' : pct(validation.agreement, 0)),
            metricCard('Research events', String(record.events.length)),
          '</div>',
          '<div class="au-callout top-gap-32"><h2>Research data status</h2><p>This public shareable build does not send data to a remote server. The non-identifying research record can be downloaded as JSON. For an actual Study 3 deployment, the same record schema can be sent to an institutionally approved endpoint by configuring the study endpoint.</p></div>',
          '<div class="action-row"><button class="au-btn au-btn--large" id="complete-download" type="button">Download research record</button><button class="au-btn au-btn--secondary" id="complete-restart" type="button">Start a new session</button><button class="au-btn au-btn--tertiary" id="complete-research" type="button">Open researcher view</button></div>',
        '</div>',
      '</section>'
    ].join('');
    wireResearchStrip();
    document.getElementById('complete-download').addEventListener('click', function () { R.download(); });
    document.getElementById('complete-restart').addEventListener('click', function () { resetState(); renderHome(); });
    document.getElementById('complete-research').addEventListener('click', renderResearcherOverview);
    scrollToMain();
  }

  function quickExit() {
    try {
      app.innerHTML = '';
      resetState();
      history.replaceState(null, '', location.pathname);
    } catch (_error) {
      app.innerHTML = '';
    }
    window.location.replace(C.quickExitUrl);
  }

  homeLink.addEventListener('click', function (event) {
    event.preventDefault();
    renderHome();
  });

  researchButton.addEventListener('click', function () {
    if (state.viewMode === 'participant') renderResearcherOverview();
    else { setMode('participant'); renderHome(); }
  });

  quickExitButton.addEventListener('click', quickExit);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') quickExit();
  });

  resetState();
  renderHome();
}());
