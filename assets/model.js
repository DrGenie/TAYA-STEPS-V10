(function () {
  'use strict';

  const MODEL_VERSION = 'SIM-DCE-2026.10';
  const SCENARIO_VERSION = 'SIM-SVC-2026.10';

  const attributes = {
    wait: {
      label: 'How soon support starts',
      short: 'Start time',
      help: 'How long you would wait before your first support contact.',
      levels: {
        one_week: 'Within 1 week',
        two_weeks: 'Within 2 weeks',
        four_weeks: 'Within 4 weeks'
      }
    },
    mode: {
      label: 'How you meet',
      short: 'Contact',
      help: 'Whether appointments are by video, in person, or chosen by you.',
      levels: {
        choice: 'You choose video or in person',
        video: 'Video appointments',
        in_person: 'In-person appointments'
      }
    },
    support: {
      label: 'Professional support',
      short: 'Support',
      help: 'How much direct time you would have with a practitioner while using the support program.',
      levels: {
        self_guided: 'Self-guided activities with practitioner help available if needed',
        brief_weekly: 'Online activities plus a 15-minute practitioner check-in each week',
        structured: '45-minute practitioner sessions every two weeks plus between-session activities'
      }
    },
    parent: {
      label: 'Parent or carer involvement',
      short: 'Parent involvement',
      help: 'How often a parent or carer would be involved in support discussions, within what the service considers appropriate.',
      levels: {
        youth_choice: 'You decide when your parent or carer joins',
        first_review: 'Parent or carer joins the first meeting and a review meeting',
        regular: 'Parent or carer joins every second meeting'
      }
    },
    continuity: {
      label: 'Who you see',
      short: 'Continuity',
      help: 'Whether you usually see the same practitioner or a practitioner from the same team.',
      levels: {
        same: 'The same practitioner each time',
        team: 'A practitioner from the same team, which may vary'
      }
    },
    cost: {
      label: 'Family cost per appointment',
      short: 'Family cost',
      help: 'The amount the family would pay for each appointment in this simulated research scenario.',
      levels: {
        zero: '$0',
        twenty: '$20',
        fifty: '$50'
      }
    }
  };

  const latentClasses = [
    {
      id: 'flexible_autonomy',
      label: 'Flexible autonomy',
      prior: 0.33,
      coefficients: {
        wait: { one_week: 0.55, two_weeks: 0.20, four_weeks: -0.50 },
        mode: { choice: 1.25, video: 0.20, in_person: 0.05 },
        support: { self_guided: 0.30, brief_weekly: 0.65, structured: 0.15 },
        parent: { youth_choice: 1.15, first_review: 0.10, regular: -0.85 },
        continuity: { same: 0.55, team: 0.00 },
        cost: { zero: 0.85, twenty: 0.15, fifty: -0.80 }
      }
    },
    {
      id: 'fast_start',
      label: 'Fast start',
      prior: 0.24,
      coefficients: {
        wait: { one_week: 1.55, two_weeks: 0.55, four_weeks: -1.10 },
        mode: { choice: 0.45, video: 0.35, in_person: 0.10 },
        support: { self_guided: 0.20, brief_weekly: 0.65, structured: 0.40 },
        parent: { youth_choice: 0.35, first_review: 0.20, regular: -0.30 },
        continuity: { same: 0.35, team: 0.00 },
        cost: { zero: 0.65, twenty: 0.10, fifty: -0.65 }
      }
    },
    {
      id: 'guided_continuity',
      label: 'Guided continuity',
      prior: 0.27,
      coefficients: {
        wait: { one_week: 0.40, two_weeks: 0.35, four_weeks: -0.45 },
        mode: { choice: 0.35, video: -0.05, in_person: 0.45 },
        support: { self_guided: -0.70, brief_weekly: 0.35, structured: 1.35 },
        parent: { youth_choice: 0.25, first_review: 0.45, regular: 0.05 },
        continuity: { same: 1.20, team: 0.00 },
        cost: { zero: 0.60, twenty: 0.15, fifty: -0.55 }
      }
    },
    {
      id: 'family_partnership',
      label: 'Family partnership',
      prior: 0.16,
      coefficients: {
        wait: { one_week: 0.45, two_weeks: 0.35, four_weeks: -0.45 },
        mode: { choice: 0.25, video: 0.00, in_person: 0.30 },
        support: { self_guided: -0.45, brief_weekly: 0.35, structured: 0.85 },
        parent: { youth_choice: -0.55, first_review: 0.80, regular: 1.25 },
        continuity: { same: 0.75, team: 0.00 },
        cost: { zero: 0.70, twenty: 0.10, fifty: -0.70 }
      }
    }
  ];

  const serviceOptions = [
    {
      id: 'flex_guided',
      name: 'Flexible guided start',
      summary: 'Start quickly, choose video or in person, and have a short practitioner check-in each week.',
      values: { wait: 'one_week', mode: 'choice', support: 'brief_weekly', parent: 'youth_choice', continuity: 'same', cost: 'zero' }
    },
    {
      id: 'clinic_continuity',
      name: 'In-person continuity',
      summary: 'Meet the same practitioner in person for structured sessions, with parent or carer involvement at key points.',
      values: { wait: 'two_weeks', mode: 'in_person', support: 'structured', parent: 'first_review', continuity: 'same', cost: 'twenty' }
    },
    {
      id: 'video_fast',
      name: 'Fast video support',
      summary: 'Start within a week by video, with brief weekly check-ins and flexible parent or carer involvement.',
      values: { wait: 'one_week', mode: 'video', support: 'brief_weekly', parent: 'youth_choice', continuity: 'team', cost: 'zero' }
    },
    {
      id: 'family_supported',
      name: 'Family-supported structured care',
      summary: 'Structured practitioner sessions with regular parent or carer involvement and continuity with the same practitioner.',
      values: { wait: 'two_weeks', mode: 'in_person', support: 'structured', parent: 'regular', continuity: 'same', cost: 'twenty' }
    },
    {
      id: 'self_directed',
      name: 'Self-directed online start',
      summary: 'Begin quickly with self-guided activities and choose when to involve a parent or carer, with practitioner help available if needed.',
      values: { wait: 'one_week', mode: 'video', support: 'self_guided', parent: 'youth_choice', continuity: 'team', cost: 'zero' }
    },
    {
      id: 'choice_structured',
      name: 'Flexible structured support',
      summary: 'Choose video or in person for structured sessions with the same practitioner and parent or carer involvement at key points.',
      values: { wait: 'four_weeks', mode: 'choice', support: 'structured', parent: 'first_review', continuity: 'same', cost: 'fifty' }
    }
  ];

  const scenarios = [
    {
      id: 'balanced',
      label: 'Balanced simulated service scenario',
      version: 'SIM-SVC-BAL-2026.10',
      description: 'A broad simulated menu used to demonstrate how TAYA-STEPS ranks only the options included in the active research scenario.',
      availability: {
        flex_guided: { available: true, reason: 'Included in this simulated service scenario.' },
        clinic_continuity: { available: true, reason: 'Included in this simulated service scenario.' },
        video_fast: { available: true, reason: 'Included in this simulated service scenario.' },
        family_supported: { available: true, reason: 'Included in this simulated service scenario.' },
        self_directed: { available: true, reason: 'Included in this simulated service scenario.' },
        choice_structured: { available: false, reason: 'Excluded from this simulated scenario because the modelled four-week wait and $50 cost combination is not offered in this demonstration set.' }
      }
    },
    {
      id: 'digital_first',
      label: 'Digital-first simulated scenario',
      version: 'SIM-SVC-DIG-2026.10',
      description: 'A simulated scenario with more limited face-to-face capacity and greater digital availability.',
      availability: {
        flex_guided: { available: true, reason: 'Included in this simulated service scenario.' },
        clinic_continuity: { available: false, reason: 'Excluded to represent limited face-to-face capacity in this simulated scenario.' },
        video_fast: { available: true, reason: 'Included in this simulated service scenario.' },
        family_supported: { available: false, reason: 'Excluded to represent limited structured face-to-face capacity in this simulated scenario.' },
        self_directed: { available: true, reason: 'Included in this simulated service scenario.' },
        choice_structured: { available: true, reason: 'Included as the higher-intensity flexible option in this simulated scenario.' }
      }
    },
    {
      id: 'continuity_limited',
      label: 'Continuity-limited simulated scenario',
      version: 'SIM-SVC-CON-2026.10',
      description: 'A simulated scenario in which capacity constraints reduce access to options guaranteeing the same practitioner.',
      availability: {
        flex_guided: { available: false, reason: 'Excluded because guaranteed same-practitioner continuity is unavailable in this simulated scenario.' },
        clinic_continuity: { available: false, reason: 'Excluded because guaranteed same-practitioner continuity is unavailable in this simulated scenario.' },
        video_fast: { available: true, reason: 'Included in this simulated service scenario.' },
        family_supported: { available: false, reason: 'Excluded because guaranteed same-practitioner continuity is unavailable in this simulated scenario.' },
        self_directed: { available: true, reason: 'Included in this simulated service scenario.' },
        choice_structured: { available: false, reason: 'Excluded because guaranteed same-practitioner continuity is unavailable in this simulated scenario.' }
      }
    }
  ];

  const candidateTasks = [
    { id: 'a1', a: { wait: 'one_week', mode: 'video', support: 'brief_weekly', parent: 'youth_choice', continuity: 'team', cost: 'zero' }, b: { wait: 'two_weeks', mode: 'in_person', support: 'structured', parent: 'first_review', continuity: 'same', cost: 'twenty' } },
    { id: 'a2', a: { wait: 'two_weeks', mode: 'choice', support: 'brief_weekly', parent: 'youth_choice', continuity: 'same', cost: 'twenty' }, b: { wait: 'one_week', mode: 'video', support: 'self_guided', parent: 'regular', continuity: 'team', cost: 'zero' } },
    { id: 'a3', a: { wait: 'four_weeks', mode: 'choice', support: 'structured', parent: 'first_review', continuity: 'same', cost: 'zero' }, b: { wait: 'one_week', mode: 'video', support: 'brief_weekly', parent: 'youth_choice', continuity: 'team', cost: 'twenty' } },
    { id: 'a4', a: { wait: 'one_week', mode: 'choice', support: 'self_guided', parent: 'youth_choice', continuity: 'team', cost: 'zero' }, b: { wait: 'two_weeks', mode: 'in_person', support: 'structured', parent: 'regular', continuity: 'same', cost: 'twenty' } },
    { id: 'a5', a: { wait: 'two_weeks', mode: 'video', support: 'brief_weekly', parent: 'first_review', continuity: 'same', cost: 'zero' }, b: { wait: 'two_weeks', mode: 'choice', support: 'brief_weekly', parent: 'youth_choice', continuity: 'team', cost: 'twenty' } },
    { id: 'a6', a: { wait: 'one_week', mode: 'in_person', support: 'structured', parent: 'regular', continuity: 'same', cost: 'fifty' }, b: { wait: 'four_weeks', mode: 'choice', support: 'brief_weekly', parent: 'youth_choice', continuity: 'team', cost: 'zero' } },
    { id: 'a7', a: { wait: 'two_weeks', mode: 'in_person', support: 'self_guided', parent: 'youth_choice', continuity: 'same', cost: 'zero' }, b: { wait: 'one_week', mode: 'video', support: 'structured', parent: 'first_review', continuity: 'team', cost: 'twenty' } },
    { id: 'a8', a: { wait: 'four_weeks', mode: 'in_person', support: 'structured', parent: 'regular', continuity: 'same', cost: 'zero' }, b: { wait: 'one_week', mode: 'choice', support: 'brief_weekly', parent: 'youth_choice', continuity: 'team', cost: 'fifty' } },
    { id: 'a9', a: { wait: 'one_week', mode: 'choice', support: 'brief_weekly', parent: 'first_review', continuity: 'same', cost: 'twenty' }, b: { wait: 'two_weeks', mode: 'video', support: 'structured', parent: 'regular', continuity: 'team', cost: 'zero' } },
    { id: 'a10', a: { wait: 'two_weeks', mode: 'choice', support: 'structured', parent: 'youth_choice', continuity: 'same', cost: 'fifty' }, b: { wait: 'one_week', mode: 'video', support: 'self_guided', parent: 'first_review', continuity: 'team', cost: 'zero' } },
    { id: 'a11', a: { wait: 'four_weeks', mode: 'choice', support: 'brief_weekly', parent: 'regular', continuity: 'same', cost: 'twenty' }, b: { wait: 'two_weeks', mode: 'in_person', support: 'structured', parent: 'youth_choice', continuity: 'team', cost: 'zero' } },
    { id: 'a12', a: { wait: 'one_week', mode: 'in_person', support: 'brief_weekly', parent: 'first_review', continuity: 'team', cost: 'zero' }, b: { wait: 'two_weeks', mode: 'choice', support: 'structured', parent: 'youth_choice', continuity: 'same', cost: 'twenty' } }
  ];

  const validationTasks = [
    { id: 'v1', a: { wait: 'one_week', mode: 'choice', support: 'structured', parent: 'first_review', continuity: 'team', cost: 'twenty' }, b: { wait: 'two_weeks', mode: 'in_person', support: 'brief_weekly', parent: 'youth_choice', continuity: 'same', cost: 'zero' } },
    { id: 'v2', a: { wait: 'four_weeks', mode: 'video', support: 'structured', parent: 'regular', continuity: 'same', cost: 'zero' }, b: { wait: 'one_week', mode: 'choice', support: 'self_guided', parent: 'youth_choice', continuity: 'team', cost: 'twenty' } },
    { id: 'v3', a: { wait: 'two_weeks', mode: 'choice', support: 'brief_weekly', parent: 'regular', continuity: 'same', cost: 'fifty' }, b: { wait: 'one_week', mode: 'video', support: 'structured', parent: 'first_review', continuity: 'team', cost: 'zero' } }
  ];

  function utilityForClass(values, cls) {
    return Object.keys(attributes).reduce(function (sum, attr) {
      return sum + cls.coefficients[attr][values[attr]];
    }, 0);
  }

  function logistic(x) {
    if (x > 35) return 1;
    if (x < -35) return 0;
    return 1 / (1 + Math.exp(-x));
  }

  function normalise(probabilities) {
    const total = probabilities.reduce(function (sum, value) { return sum + value; }, 0);
    if (!Number.isFinite(total) || total <= 0) return latentClasses.map(function (cls) { return cls.prior; });
    return probabilities.map(function (value) { return value / total; });
  }

  function prior() {
    return latentClasses.map(function (cls) { return cls.prior; });
  }

  function taskProbabilityA(task, classIndex) {
    const cls = latentClasses[classIndex];
    return logistic(utilityForClass(task.a, cls) - utilityForClass(task.b, cls));
  }

  function answerLikelihood(answer, pA) {
    if (answer === 'a') return Math.max(0.02, pA);
    if (answer === 'b') return Math.max(0.02, 1 - pA);
    if (answer === 'same') {
      const distance = Math.abs(pA - 0.5);
      return Math.max(0.05, Math.exp(-Math.pow(distance / 0.18, 2)));
    }
    if (answer === 'unsure') return 1;
    return 1;
  }

  function updatePosterior(posterior, task, answer) {
    if (answer === 'unsure') return posterior.slice();
    return normalise(posterior.map(function (weight, classIndex) {
      return weight * answerLikelihood(answer, taskProbabilityA(task, classIndex));
    }));
  }

  function taskDiscrimination(task, posterior) {
    const probs = latentClasses.map(function (_cls, i) { return taskProbabilityA(task, i); });
    const mean = probs.reduce(function (sum, p, i) { return sum + p * posterior[i]; }, 0);
    const variance = probs.reduce(function (sum, p, i) { return sum + posterior[i] * Math.pow(p - mean, 2); }, 0);
    const balance = 1 - Math.abs(mean - 0.5) * 1.4;
    return variance * Math.max(0.25, balance);
  }

  function selectNextTask(posterior, usedTaskIds) {
    const unused = candidateTasks.filter(function (task) { return usedTaskIds.indexOf(task.id) === -1; });
    if (!unused.length) return null;
    return unused.slice().sort(function (x, y) {
      return taskDiscrimination(y, posterior) - taskDiscrimination(x, posterior);
    })[0];
  }

  function posteriorCoefficient(posterior, attr, level) {
    return latentClasses.reduce(function (sum, cls, index) {
      return sum + posterior[index] * cls.coefficients[attr][level];
    }, 0);
  }

  function posteriorUtility(values, posterior) {
    return Object.keys(attributes).reduce(function (sum, attr) {
      return sum + posteriorCoefficient(posterior, attr, values[attr]);
    }, 0);
  }

  function attributeImportance(posterior) {
    const rows = Object.keys(attributes).map(function (attr) {
      const scores = Object.keys(attributes[attr].levels).map(function (level) {
        return posteriorCoefficient(posterior, attr, level);
      });
      const range = Math.max.apply(null, scores) - Math.min.apply(null, scores);
      return { attr: attr, label: attributes[attr].label, short: attributes[attr].short, raw: range };
    });
    const total = rows.reduce(function (sum, row) { return sum + row.raw; }, 0) || 1;
    return rows.map(function (row) {
      return Object.assign({}, row, { percent: Math.round((row.raw / total) * 100) });
    }).sort(function (a, b) { return b.percent - a.percent; });
  }

  function getScenario(scenarioId) {
    return scenarios.find(function (scenario) { return scenario.id === scenarioId; }) || scenarios[0];
  }

  function feasibleServices(scenarioId, filter) {
    const scenario = getScenario(scenarioId);
    let options = serviceOptions.filter(function (option) {
      const entry = scenario.availability[option.id];
      return entry && entry.available;
    });
    if (filter && filter.attr && filter.level) {
      options = options.filter(function (option) { return option.values[filter.attr] === filter.level; });
    }
    return options;
  }

  function normalisedEntropy(shares) {
    if (shares.length <= 1) return 0;
    const entropy = shares.reduce(function (sum, p) {
      return p > 0 ? sum - p * Math.log(p) : sum;
    }, 0);
    return entropy / Math.log(shares.length);
  }

  function rankingStrength(scored) {
    if (scored.length < 2) {
      return { code: 'single', label: 'Only one option is available', detail: 'The active research scenario contains only one option after filtering.', utilityGap: null, shareGap: null, entropy: 0 };
    }
    const utilityGap = scored[0].utility - scored[1].utility;
    const shareGap = scored[0].choiceShare - scored[1].choiceShare;
    const entropy = normalisedEntropy(scored.map(function (x) { return x.choiceShare; }));
    if (utilityGap < 0.18 || shareGap < 0.06) {
      return { code: 'close', label: 'Two options are very close', detail: 'Your answers do not strongly separate the first two options in this simulated model.', utilityGap: utilityGap, shareGap: shareGap, entropy: entropy };
    }
    if (utilityGap >= 0.55 && shareGap >= 0.14) {
      return { code: 'clearer', label: 'One option stands out more clearly', detail: 'Your answers separate the first-ranked option more strongly from the alternatives in this simulated model.', utilityGap: utilityGap, shareGap: shareGap, entropy: entropy };
    }
    return { code: 'moderate', label: 'There is a leading option, with alternatives still worth comparing', detail: 'The first-ranked option leads, but the alternatives still have meaningful preference support in this simulated model.', utilityGap: utilityGap, shareGap: shareGap, entropy: entropy };
  }

  function rankServices(posterior, scenarioId, filter) {
    const options = feasibleServices(scenarioId, filter);
    if (!options.length) return [];
    const scored = options.map(function (option) {
      return Object.assign({}, option, { utility: posteriorUtility(option.values, posterior) });
    });
    const maxU = Math.max.apply(null, scored.map(function (x) { return x.utility; }));
    const exp = scored.map(function (x) { return Math.exp(x.utility - maxU); });
    const total = exp.reduce(function (sum, x) { return sum + x; }, 0) || 1;
    scored.forEach(function (item, index) { item.choiceShare = exp[index] / total; });
    scored.sort(function (a, b) { return b.utility - a.utility; });
    scored.forEach(function (item, index) { item.rank = index + 1; });
    const strength = rankingStrength(scored);
    scored.forEach(function (item) { item.rankingStrength = strength; });
    return scored;
  }

  function bestLevelForAttribute(posterior, attr) {
    return Object.keys(attributes[attr].levels).map(function (level) {
      return { level: level, score: posteriorCoefficient(posterior, attr, level) };
    }).sort(function (a, b) { return b.score - a.score; })[0];
  }

  function optionExplanation(option, posterior, comparisonOptions) {
    const pool = comparisonOptions && comparisonOptions.length ? comparisonOptions : serviceOptions;
    const importance = attributeImportance(posterior);
    const importanceMap = {};
    importance.forEach(function (x) { importanceMap[x.attr] = x.percent; });
    const contributions = Object.keys(attributes).map(function (attr) {
      const own = posteriorCoefficient(posterior, attr, option.values[attr]);
      const mean = pool.reduce(function (sum, candidate) {
        return sum + posteriorCoefficient(posterior, attr, candidate.values[attr]);
      }, 0) / pool.length;
      const best = bestLevelForAttribute(posterior, attr);
      return {
        attr: attr,
        difference: own - mean,
        importance: importanceMap[attr],
        text: attributes[attr].levels[option.values[attr]],
        alignsWithBestLevel: option.values[attr] === best.level
      };
    });
    const positives = contributions.filter(function (x) { return x.difference > 0.04; }).sort(function (a, b) {
      return (b.difference * (1 + b.importance / 100)) - (a.difference * (1 + a.importance / 100));
    }).slice(0, 3);
    const negatives = contributions.filter(function (x) { return x.difference < -0.04; }).sort(function (a, b) { return a.difference - b.difference; }).slice(0, 1);
    return { positives: positives, negatives: negatives };
  }

  function compareProfiles(a, b) {
    const aRows = attributeImportance(a);
    const bRows = attributeImportance(b);
    const aMap = {}; const bMap = {};
    aRows.forEach(function (x) { aMap[x.attr] = x; });
    bRows.forEach(function (x) { bMap[x.attr] = x; });
    return Object.keys(attributes).map(function (attr) {
      return {
        attr: attr,
        label: attributes[attr].label,
        adolescent: aMap[attr].percent,
        parent: bMap[attr].percent,
        difference: Math.abs(aMap[attr].percent - bMap[attr].percent)
      };
    }).sort(function (x, y) { return y.difference - x.difference; });
  }

  function serviceFeatureRows(option) {
    return Object.keys(attributes).map(function (attr) {
      return { label: attributes[attr].short, fullLabel: attributes[attr].label, value: attributes[attr].levels[option.values[attr]], attr: attr };
    });
  }

  function differentAttributes(task) {
    return Object.keys(attributes).filter(function (attr) { return task.a[attr] !== task.b[attr]; });
  }

  function predictTask(posterior, task) {
    const uA = posteriorUtility(task.a, posterior);
    const uB = posteriorUtility(task.b, posterior);
    const pA = logistic(uA - uB);
    let predicted = 'close';
    if (pA > 0.55) predicted = 'a';
    else if (pA < 0.45) predicted = 'b';
    return { pA: pA, pB: 1 - pA, predicted: predicted, utilityDifference: uA - uB };
  }

  function validationSummary(profile) {
    const responses = profile.validationAnswers || [];
    let evaluable = 0;
    let matches = 0;
    let chosenProbabilityTotal = 0;
    let same = 0;
    let unsure = 0;
    responses.forEach(function (row) {
      if (row.answer === 'same') { same += 1; return; }
      if (row.answer === 'unsure') { unsure += 1; return; }
      if (row.answer === 'a' || row.answer === 'b') {
        evaluable += 1;
        if (row.prediction.predicted === row.answer) matches += 1;
        chosenProbabilityTotal += row.answer === 'a' ? row.prediction.pA : row.prediction.pB;
      }
    });
    return {
      total: responses.length,
      evaluable: evaluable,
      matches: matches,
      agreement: evaluable ? matches / evaluable : null,
      meanChosenProbability: evaluable ? chosenProbabilityTotal / evaluable : null,
      same: same,
      unsure: unsure
    };
  }

  function classPosteriorRows(posterior) {
    return latentClasses.map(function (cls, index) {
      return { id: cls.id, label: cls.label, probability: posterior[index] };
    }).sort(function (a, b) { return b.probability - a.probability; });
  }

  window.TAYA_MODEL = {
    MODEL_VERSION: MODEL_VERSION,
    SCENARIO_VERSION: SCENARIO_VERSION,
    attributes: attributes,
    latentClasses: latentClasses,
    serviceOptions: serviceOptions,
    scenarios: scenarios,
    candidateTasks: candidateTasks,
    validationTasks: validationTasks,
    prior: prior,
    updatePosterior: updatePosterior,
    selectNextTask: selectNextTask,
    taskDiscrimination: taskDiscrimination,
    taskProbabilityA: taskProbabilityA,
    posteriorUtility: posteriorUtility,
    attributeImportance: attributeImportance,
    getScenario: getScenario,
    feasibleServices: feasibleServices,
    rankServices: rankServices,
    rankingStrength: rankingStrength,
    optionExplanation: optionExplanation,
    compareProfiles: compareProfiles,
    serviceFeatureRows: serviceFeatureRows,
    differentAttributes: differentAttributes,
    predictTask: predictTask,
    validationSummary: validationSummary,
    classPosteriorRows: classPosteriorRows
  };
}());
