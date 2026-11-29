import {
  PEDIATRIC_AGES,
  PEDIATRIC_QRS_COLUMNS,
  PEDIATRIC_R_VOLTAGES,
  PEDIATRIC_S_VOLTAGES,
  PEDIATRIC_Q_VOLTAGES
} from './pediatric-ecg-data.js?v=ecg-ui-copy-repair-1';

const $ = (selector) => document.querySelector(selector);
const VOLTAGE_SCALE_NOTE = 'RCH voltage references are millimetres at 10 mm/mV. The upper limit is the 98th percentile, not a stand-alone diagnostic cut-off.';

function normaliseAxis(value) {
  if (value === 180) return 180;
  return ((value + 180) % 360 + 360) % 360 - 180;
}

function classifyAxis(value, age) {
  const angle = normaliseAxis(value);
  if (angle >= age.axisMin && angle <= age.axisMax) {
    return { key: 'normal', label: 'Within the age-specific reference range', detail: 'This measured axis falls inside the published age-band range.' };
  }
  if (angle > age.axisMax) {
    return { key: 'rad', label: 'Right axis deviation for age', detail: 'The axis is more rightward than the upper limit for this age band.' };
  }
  if (angle >= -90) {
    return { key: 'lad', label: 'Leftward / left axis deviation for age', detail: 'The axis is more leftward than the lower limit for this age band.' };
  }
  return { key: 'extreme', label: 'Extreme axis deviation', detail: 'The axis lies in the extreme quadrant and is outside the age-specific reference range.' };
}

function optionMarkup(items, selected) {
  return items.map((item) => '<option value="' + item.id + '"' + (item.id === selected ? ' selected' : '') + '>' +
    item.label + ' — ' + item.axisBand + '</option>').join('');
}

function initAxisAssessment() {
  const angleInput = $('#ecg-change-axis-angle');
  const ageSelect = $('#ecg-axis-age');
  if (!angleInput || !ageSelect) return;

  ageSelect.innerHTML = optionMarkup(PEDIATRIC_AGES, 'newborn');
  ageSelect.value = 'newborn';

  const refresh = () => {
    const age = PEDIATRIC_AGES.find((item) => item.id === ageSelect.value) || PEDIATRIC_AGES[0];
    const angle = Number(angleInput.value);
    const result = classifyAxis(angle, age);
    const range = $('#ecg-axis-age-range');
    const classification = $('#ecg-change-axis-classification');
    const explanation = $('#ecg-axis-age-explanation');
    if (range) range.textContent = 'RCH reference for ' + age.axisBand + ': ' + age.axis + ' (mean ' + age.axisMean + '°).';
    if (classification) classification.textContent = result.label;
    if (explanation) {
      explanation.textContent = result.detail + (age.id === 'newborn'
        ? ' The published RCH band shown here is 1 week–1 month; the first 7 days require neonatal-specific interpretation.'
        : '');
    }
  };

  ageSelect.addEventListener('change', refresh);
  angleInput.addEventListener('input', refresh);
  refresh();
  initAxisPractice();
}

const AXIS_CASES = [
  { ageId: 'newborn', patient: 'A 3-week-old newborn', angle: 150, answer: 'normal', why: 'The RCH 1 week–1 month range is +30° to +180°. A +150° axis is rightward, but it remains within the expected neonatal range.' },
  { ageId: 'oneToThreeMonths', patient: 'A 10-week-old infant', angle: 140, answer: 'rad', why: 'The RCH 1–3 month range is +10° to +125°. At +140°, the axis is beyond the upper age-specific limit.' },
  { ageId: 'fouryears', patient: 'A 4-year-old child', angle: 125, answer: 'rad', why: 'For children older than 3 years, the RCH range is +20° to +120°. A +125° axis is just beyond that upper limit.' },
  { ageId: 'tenyears', patient: 'A 10-year-old child', angle: -45, answer: 'lad', why: 'For children older than 3 years, the lower RCH reference limit is +20°. A −45° axis is leftward and outside the age-specific range, but it is not in the extreme quadrant.' },
  { ageId: 'tenyears', patient: 'A 10-year-old child', angle: -120, answer: 'extreme', why: 'A −120° axis lies in the extreme quadrant (−90° to −180°) and is clearly outside the age-specific reference range.' }
];

function initAxisPractice() {
  const prompt = $('#ecg-axis-case-prompt');
  const options = $('#ecg-axis-case-options');
  const feedback = $('#ecg-axis-case-feedback');
  const next = $('#ecg-axis-case-next');
  if (!prompt || !options || !feedback || !next) return;

  let current = -1;
  const answerLabels = {
    normal: 'Within age-specific range',
    rad: 'Right axis deviation for age',
    lad: 'Left axis deviation for age',
    extreme: 'Extreme axis deviation'
  };

  const load = () => {
    let nextIndex = Math.floor(Math.random() * AXIS_CASES.length);
    if (AXIS_CASES.length > 1 && nextIndex === current) nextIndex = (nextIndex + 1) % AXIS_CASES.length;
    current = nextIndex;
    const item = AXIS_CASES[current];
    const age = PEDIATRIC_AGES.find((entry) => entry.id === item.ageId);
    prompt.textContent = item.patient + ' has a mean frontal QRS axis of ' + (item.angle > 0 ? '+' : '') + item.angle + '°. The age-specific range is ' + age.axis + '. How should it be classified?';
    options.innerHTML = Object.entries(answerLabels).map(([key, label]) =>
      '<button type="button" class="ecg-axis-answer" data-axis-answer="' + key + '">' + label + '</button>'
    ).join('');
    feedback.textContent = '';
    feedback.className = 'ecg-axis-case-feedback';
    options.querySelectorAll('[data-axis-answer]').forEach((button) => {
      button.addEventListener('click', () => {
        options.querySelectorAll('button').forEach((candidate) => { candidate.disabled = true; });
        const correct = button.dataset.axisAnswer === item.answer;
        feedback.className = 'ecg-axis-case-feedback ' + (correct ? 'is-correct' : 'is-incorrect');
        feedback.textContent = (correct ? 'Correct. ' : 'Not quite. Correct classification: ' + answerLabels[item.answer] + '. ') + item.why;
      });
    });
  };

  next.addEventListener('click', load);
  load();
}

function referenceRow(table, lead, column) {
  const row = table.find((item) => item.lead === lead);
  const cell = row?.values?.[column];
  return cell?.[1] ?? null;
}

const HYPERTROPHY_CASES = [
  {
    id: 'newborn-normal',
    patient: '3-week-old newborn',
    ageId: 'newborn',
    axis: 150,
    answer: 'none',
    measurements: [
      ['R in V1', 'R', 'V1', 20],
      ['R in V4R', 'R', 'V4R', 10],
      ['S in V6', 'S', 'V6', 8],
      ['R in V6', 'R', 'V6', 13],
      ['S in V1', 'S', 'V1', 15]
    ],
    clues: ['No additional pathological Q-wave or repolarisation feature is supplied.', 'The R/S pattern is considered with age and lead progression, not in isolation.'],
    reasoning: 'The neonatal QRS axis is rightward by physiology. Here +150° is within the RCH newborn range (+30° to +180°), and the measured voltages remain within the age-specific 98th-percentile limits. Do not call RVH from a rightward axis or a relatively tall V1 R wave in isolation.'
  },
  {
    id: 'rvh-school',
    patient: '10-year-old child',
    ageId: 'tenyears',
    axis: 150,
    answer: 'rvh',
    measurements: [
      ['R in V1', 'R', 'V1', 16],
      ['R in V4R', 'R', 'V4R', 9],
      ['S in V6', 'S', 'V6', 8]
    ],
    clues: ['qR pattern in V1 is also described.', 'Increased R/S pattern in V1–V2 supports right ventricular dominance.', 'R/S ratio below 1 in V6 after one month is a described RVH clue.', 'The axis is rightward beyond the age-specific upper limit.'],
    reasoning: 'Several findings point in the same direction: right axis deviation for age, R in V1 and V4R above their age-specific upper limits, deep S in V6 above its limit, and a qR pattern in V1. Together these support an RVH pattern for learning purposes; they do not replace echocardiography or clinical assessment.'
  },
  {
    id: 'lvh-school',
    patient: '10-year-old child',
    ageId: 'tenyears',
    axis: -35,
    answer: 'lvh',
    measurements: [
      ['R in V6', 'R', 'V6', 30],
      ['R in V5', 'R', 'V5', 41],
      ['S in V1', 'S', 'V1', 28],
      ['Q in V5', 'Q', 'V5', 5],
      ['Q in V6', 'Q', 'V6', 4]
    ],
    clues: ['Leftward axis outside the age-specific range.', 'Reduced R/S pattern in V1–V2 supports left ventricular dominance.', 'Lateral T-wave inversion / strain pattern in I and aVL.', 'Q waves in V5–V6 exceed the age-specific reference limits.'],
    reasoning: 'The axis is leftward for age, R waves in V5/V6 exceed the age-specific upper limits, and S in V1 is also above its limit. The added lateral repolarisation and Q-wave clues make this a multi-feature LVH teaching pattern, not a diagnosis based on one voltage.'
  },
  {
    id: 'isolated-voltage',
    patient: '10-year-old child',
    ageId: 'tenyears',
    axis: 70,
    answer: 'none',
    measurements: [
      ['R in V6', 'R', 'V6', 29],
      ['S in V1', 'S', 'V1', 18]
    ],
    clues: ['No age-adjusted axis deviation.', 'No lateral strain pattern or abnormal Q waves.'],
    reasoning: 'Only the R wave in V6 is mildly above the age-specific reference limit. The axis and other supplied findings are not supportive. Mildly elevated precordial voltages are a frequent normal variant; isolated voltage does not establish LVH.'
  },
  {
    id: 'biventricular',
    patient: '4-year-old child',
    ageId: 'fouryears',
    axis: 135,
    answer: 'both',
    measurements: [
      ['R in V1', 'R', 'V1', 18],
      ['R in V4R', 'R', 'V4R', 9],
      ['S in V6', 'S', 'V6', 7],
      ['R in V6', 'R', 'V6', 30],
      ['S in V1', 'S', 'V1', 25]
    ],
    clues: ['Right-sided and left-sided voltage features are both above age-specific upper limits.', 'Large equiphasic QRS complexes across more than one limb lead and mid-precordial leads support considering a biventricular pattern.'],
    reasoning: 'This synthetic teaching tracing has positive voltage features for both ventricles, with rightward axis and increased right- and left-sided voltages. RCH describes biventricular hypertrophy when voltage criteria are positive for both ventricles or when mixed voltage patterns are present. Treat this as a pattern to escalate for full clinical assessment, not a definitive diagnosis.'
  }
];

function ageById(id) {
  return PEDIATRIC_AGES.find((age) => age.id === id) || PEDIATRIC_AGES[0];
}

function voltageLabel(kind, lead) {
  return (kind === 'R' ? 'PEDIATRIC_R_VOLTAGES' : 'PEDIATRIC_S_VOLTAGES') + ':' + lead;
}

function tableFor(kind) {
  if (kind === 'R') return PEDIATRIC_R_VOLTAGES;
  if (kind === 'S') return PEDIATRIC_S_VOLTAGES;
  return PEDIATRIC_Q_VOLTAGES;
}

function renderReferenceTable(age) {
  const rows = [
    ['R', 'V4R'], ['R', 'V1'], ['R', 'V5'], ['R', 'V6'],
    ['S', 'V4R'], ['S', 'V1'], ['S', 'V5'], ['S', 'V6'],
    ['Q', 'III'], ['Q', 'aVF'], ['Q', 'V5'], ['Q', 'V6']
  ];
  const body = rows.map(([kind, lead], index) => {
    const value = referenceRow(tableFor(kind), lead, age.qrsCol);
    const groupStart = index === 0 || rows[index - 1][0] !== kind;
    const heading = groupStart ? '<tr class="hv-reference-group"><th colspan="2">' + kind + '-wave limits</th></tr>' : '';
    return heading + '<tr><th>' + kind + ' in ' + lead + '</th><td>' + (value == null ? 'Not published' : value + ' mm') + '</td></tr>';
  }).join('');
  $('#hypertrophy-reference-table').innerHTML =
    '<div class="hv-reference-caption">' + age.age + ' · ' + PEDIATRIC_QRS_COLUMNS[age.qrsCol] + ' reference column · 98th percentile ULN</div>' +
    '<table><thead><tr><th>Lead / wave</th><th>Upper limit</th></tr></thead><tbody>' + body + '</tbody></table>';
}

function initHypertrophyLab() {
  const ageSelect = $('#hypertrophy-reference-age');
  const caseDisplay = $('#hypertrophy-case-display');
  const answerRoot = $('#hypertrophy-case-options');
  const feedback = $('#hypertrophy-case-feedback');
  const next = $('#hypertrophy-case-next');
  if (!ageSelect || !caseDisplay || !answerRoot || !feedback || !next) return;

  ageSelect.innerHTML = PEDIATRIC_AGES.map((age) =>
    '<option value="' + age.id + '">' + age.label + ' · ' + age.age + '</option>'
  ).join('');
  ageSelect.value = 'newborn';
  renderReferenceTable(PEDIATRIC_AGES[0]);
  ageSelect.addEventListener('change', () => {
    renderReferenceTable(ageById(ageSelect.value));
  });

  const answerLabels = {
    none: 'No convincing multi-feature hypertrophy pattern',
    rvh: 'Right ventricular hypertrophy pattern',
    lvh: 'Left ventricular hypertrophy pattern',
    both: 'Biventricular features'
  };

  let queue = [];
  let cursor = -1;
  let current = null;

  const shuffleQueue = () => {
    queue = HYPERTROPHY_CASES.map((_, index) => index).sort(() => Math.random() - 0.5);
    cursor = -1;
  };

  const loadCase = () => {
    if (cursor + 1 >= queue.length) shuffleQueue();
    current = HYPERTROPHY_CASES[queue[++cursor]];
    const age = ageById(current.ageId);
    const axis = classifyAxis(current.axis, age);
    const voltageRows = current.measurements.map(([label, kind, lead, value]) => {
      const upper = referenceRow(tableFor(kind), lead, age.qrsCol);
      const status = upper == null ? 'No published value' : (value > upper ? 'Above ULN' : 'Within ULN');
      return '<tr><th>' + label + '</th><td>' + value + ' mm</td><td>' +
        (upper == null ? '—' : upper + ' mm') + '</td><td><span class="hv-value-status ' +
        (upper != null && value > upper ? 'is-high' : 'is-within') + '">' + status + '</span></td></tr>';
    }).join('');

    caseDisplay.innerHTML =
      '<div class="hv-case-head" data-case-id="' + current.id + '"><div><span class="learning-overline">SYNTHETIC PAEDIATRIC 12-LEAD CASE</span><h4>' + current.patient + '</h4></div>' +
      '<span class="hv-case-age">' + age.age + '</span></div>' +
      '<div class="hv-axis-reading"><strong>Mean QRS axis: ' + (current.axis > 0 ? '+' : '') + current.axis + '°</strong><span>' +
      axis.label + ' · reference ' + age.axis + '</span></div>' +
      '<div class="hv-table-wrap"><table><thead><tr><th>Measured finding</th><th>Observed</th><th>Age ULN</th><th>Comparison</th></tr></thead><tbody>' + voltageRows + '</tbody></table></div>' +
      '<div class="hv-associated"><strong>Other ECG clues</strong><ul>' + current.clues.map((clue) => '<li>' + clue + '</li>').join('') + '</ul></div>' +
      '<p class="hv-disclaimer">' + VOLTAGE_SCALE_NOTE + '</p>';

    answerRoot.innerHTML = Object.entries(answerLabels).map(([key, label]) =>
      '<button type="button" class="hv-answer" data-hv-answer="' + key + '">' + label + '</button>'
    ).join('');
    feedback.textContent = '';
    feedback.className = 'hv-case-feedback';
    answerRoot.querySelectorAll('[data-hv-answer]').forEach((button) => {
      button.addEventListener('click', () => {
        answerRoot.querySelectorAll('button').forEach((candidate) => { candidate.disabled = true; });
        const correct = button.dataset.hvAnswer === current.answer;
        feedback.className = 'hv-case-feedback ' + (correct ? 'is-correct' : 'is-incorrect');
        feedback.innerHTML = '<strong>' + (correct ? 'Correct.' : 'Review the combination of findings. Best answer: ' + answerLabels[current.answer] + '.') +
          '</strong><p>' + current.reasoning + '</p>';
      });
    });
  };

  next.addEventListener('click', loadCase);
  loadCase();
}

export function initECGAxisHypertrophyLearning() {
  initAxisAssessment();
  initHypertrophyLab();
}
