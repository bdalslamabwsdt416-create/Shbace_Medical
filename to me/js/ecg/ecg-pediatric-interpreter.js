import { PEDIATRIC_PR_ROWS, PEDIATRIC_QRS } from './pediatric-ecg-data.js?v=ecg-ui-copy-repair-1';
import { PEDIATRIC_COURSE_HR, PEDIATRIC_PALS_TACHY_REFERENCE, PEDIATRIC_COURSE_QRS_AGE_REFERENCE } from './pediatric-course-reference.js?v=course-2026-4';
import { evaluatePaediatricECGPatterns } from './paediatric-ecg-expert-engine.js?v=local-rules-v5';

(() => {
  'use strict';
  const root = document.getElementById('paediatric-ecg-interpreter-root');
  if (!root) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const val = id => document.getElementById(id)?.value ?? '';
  const checked = group => [...root.querySelectorAll('[data-group="' + group + '"]:checked')].map(x => x.value);
  const num = value => value === '' || value == null ? null : Number(value);
  const option = (value,label) => '<option value="' + value + '">' + label + '</option>';
  const field = (label,control,hint='') => '<label class="pedi-field"><span>' + label + '</span>' + control + (hint ? '<small>' + hint + '</small>' : '') + '</label>';
  const select = (id,choices,placeholder='Not assessed',defaultValue='') => '<select id="' + id + '">' + option('',placeholder) + choices.map(([v,l])=>'<option value="'+v+'"'+(v===defaultValue?' selected':'')+'>'+l+'</option>').join('') + '</select>';
  const input = (id,type='number',placeholder='',attrs='') => '<input id="' + id + '" type="' + type + '" placeholder="' + placeholder + '" ' + attrs + '>';
  const checkGroup = (group,choices) => '<div class="pedi-check-grid">' + choices.map(([v,l])=>'<label class="pedi-check"><input type="checkbox" data-group="' + group + '" value="' + v + '"><span>' + l + '</span></label>').join('') + '</div>';

  root.innerHTML = `
    <section class="pedi-interpreter">
      <header class="pedi-hero">
        <div class="pedi-hero-copy">
          <h2>Pediatric ECG Interpreter</h2>
          <p class="pedi-hero-hint">Enter what you know. Leave the rest blank.</p>
        </div>
      </header>
      <div class="pedi-workspace-head">
        <div><span class="pedi-step-kicker">INTERPRETATION WORKSPACE</span><h3>Build the ECG picture</h3><p>Complete only the sections relevant to this tracing. A blank field is treated as unknown, never as normal.</p></div>
        <div class="pedi-progress"><strong id="pedi-completion">0/10</strong><span>Quick Core domains reviewed</span><div><i id="pedi-completion-bar"></i></div></div>
      </div>
      <div class="pedi-mode-switch" role="group" aria-label="Interpretation input mode">
        <button type="button" class="is-active" data-pedi-mode="quick" aria-pressed="true">Quick Core · C1–C10</button>
        <button type="button" data-pedi-mode="coreplus" aria-pressed="false">Core+ · C1–C20</button>
        <button type="button" data-pedi-mode="advanced" aria-pressed="false">Advanced Review · full fields</button>
      </div>
      <div class="pedi-reference-strip">
        <div><b>Age changes the ECG.</b><span>Rate, axis, PR, QRS, voltages and T-wave patterns must be compared with pediatric references.</span></div>
        <a href="ecg.html?tab=knowledge#knowledge-pediatric-ecg" class="pedi-reference-link">Open pediatric reference tables <span>↗</span></a>
      </div>

      <form id="pedi-ecg-form" novalidate>
        <section class="pedi-card pedi-card-featured">
          <div class="pedi-card-heading"><span class="pedi-card-number">01</span><div><h3>Patient & ECG calibration</h3><p>Age and printed calibration determine the pediatric comparisons.</p></div><span class="pedi-card-status">BASIC</span></div>
          <div class="pedi-field-grid">${field('Patient age','<div class="pedi-inline-input pedi-age-input">' + select('pedi-age-unit',[['days','days'],['months','months'],['years','years']],'Unit') + input('pedi-age','number','Enter age','min="0" max="6574" step="1"') + '</div>','Age selects pediatric reference ranges.')} ${field('State when recorded',select('pedi-activity',[['unknown','Not known'],['awake','Awake · resting'],['sleeping','Asleep'],['distressed','Crying / distressed'],['fever','Fever / unwell'],['exercise','During / after exercise']],'Not known','unknown'))} ${field('Cardiopulmonary state · C10',select('pedi-state',[['unknown','Not assessed / uncertain'],['stable','No cardiopulmonary compromise'],['compromise','Compromise · poor perfusion / shock / altered mental state']],'Not assessed','unknown'))} ${field('Pulse present?',select('pedi-pulse',[['unknown','Not assessed / unknown'],['present','Yes · pulse present'],['absent','No · pulseless']],'Not assessed','unknown'))} ${field('Paper speed + gain',select('pedi-calibration-preset',[
  ['25|10','25 mm/s + 10 mm/mV · standard'],
  ['25|5','25 mm/s + 5 mm/mV'],
  ['25|20','25 mm/s + 20 mm/mV'],
  ['50|10','50 mm/s + 10 mm/mV'],
  ['50|5','50 mm/s + 5 mm/mV'],
  ['50|20','50 mm/s + 20 mm/mV'],
  ['custom','Other / non-standard · set separately']
],'25 mm/s + 10 mm/mV','25|10'),'Choose the combined calibration printed on the ECG.')}
<div id="pedi-custom-calibration" class="pedi-custom-calibration" hidden>
  <div class="pedi-field-grid">
    ${field('Paper speed',select('pedi-speed',[['25','25 mm/s'],['50','50 mm/s'],['other','Other / non-standard']],'25 mm/s · default','25'))}
    ${field('Gain / calibration',select('pedi-gain',[['10','10 mm/mV'],['5','5 mm/mV'],['20','20 mm/mV'],['other','Other / non-standard']],'10 mm/mV · default','10'))}
  </div>
</div></div>
          <input id="pedi-recording" type="hidden" value="12lead">
          <details class="pedi-inline-details pedi-grid-wide" id="pedi-tech-extra">
            <summary>C10 · Technical quality and lead placement</summary>
            <div class="pedi-field-grid">${field('Lead placement',select('pedi-leads',[['verified','Checked / appropriate'],['uncertain','Uncertain'],['incorrect','Possible misplacement / reversal']]))} ${field('Signal quality',select('pedi-quality',[['good','Good / interpretable'],['minor','Minor artefact'],['limited','Significant artefact'],['poor','Poor / repeat needed']]))}</div>
          </details>
          <p class="pedi-inline-note">Defaults are 25 mm/s and 10 mm/mV. Verify both against the calibration mark printed on THIS ECG and change either value when the paper shows a different setting.</p>
        </section>

        <section class="pedi-card">
          <div class="pedi-card-heading"><span class="pedi-card-number">02</span><div><h3>Heart rate & rhythm</h3><p>Choose how the R–R spacing looks. The app calculates the rate from the correct method.</p></div></div>
          <div class="pedi-field-grid">${field('R–R spacing',select('pedi-regularity-choice',[['regular','Regular · even spacing'],['irregular','Irregular · varying gaps'],['uncertain','Not sure']],'Choose pattern'))} ${field('R–R interval · Lead II',input('pedi-rr-squares','number','Small squares','min="1" max="250" step="0.5" inputmode="decimal"'),'Lead II rhythm strip: measure from one R peak to the next R peak. Use one representative interval only when spacing is regular.')} ${field('QRS count in 6 seconds · Lead II',input('pedi-six-sec-count','number','Number of QRS complexes','min="0" max="60" step="1" inputmode="numeric"'),'Lead II rhythm strip: count all QRS complexes in exactly 6 seconds; the app multiplies the count by 10.')} ${field('P-wave appearance · Lead II',select('pedi-pwaves',[['sinus','Upright P waves with a consistent shape'],['abnormal','P waves visible, but direction / shape differs'],['absent','No separate P wave visible / hidden'],['retrograde','Small wave just after QRS'],['flutter','Repeated organised flutter waves'],['fibrillatory','Uneven baseline without separate P waves'],['multiple','Three or more P-wave shapes'],['uncertain','Cannot identify P waves']]),'Observe shape and direction only. Assess whether each P is followed by QRS in the separate relationship field.')}
            ${field('P–QRS relationship · Lead II',select('pedi-pqrs-observation',[['all','Each P wave is followed by one QRS'],['some-missed','Some P waves are not followed by QRS'],['twoone','Every second P is not followed by QRS'],['highgrade','Several P waves in a row are not followed by QRS'],['more-p','More P waves than QRS complexes'],['independent','P waves and QRS occur independently'],['uncertain','Relationship is unclear']]),'Follow the sequence along the Lead II rhythm strip. Do not name a type of AV block.')} ${field('Ventricular run pattern · visual',select('pedi-wide-run-pattern',[['isolated','Isolated wide beats only'],['same-runs','Runs of consecutive wide QRS · same shape'],['varying-runs','Runs of consecutive wide QRS · varying shapes'],['uncertain','Cannot assess']]),'Use this when the tracing shows consecutive wide complexes. Different QRS shapes in a run are an important ventricular-rhythm clue.')} ${field('Tachycardia onset · C10',select('pedi-onset',[['sudden','Sudden onset / offset'],['gradual','Gradual onset / offset'],['persistent','Persistent / no clear start'],['unknown','Unknown / not applicable']],'Not assessed'))} </div>
          <details class="pedi-rhythm-extra" id="pedi-atrial-extra">
            <summary>Atrial rate · only for organised flutter / atrial waves</summary>
            <div class="pedi-field-grid">${field('Organised atrial waves in 6 seconds · Lead II',input('pedi-six-sec-p-count','number','Count atrial waves','min="0" max="60" step="1" inputmode="numeric"'),'For flutter / organised atrial activity only: count distinct waves أ— 10.')}</div>
          </details>
          <details class="pedi-rhythm-extra" id="pedi-av-extra">
            <summary>PR sequence check · only when P waves are not all conducted</summary>
            <div class="pedi-field-grid">${field('PR interval 2 · Lead I',input('pedi-pr-squares-2','number','Small squares','min="1" max="30" step="0.5" inputmode="decimal"'),'On the next conducted beat: start of P wave → start of QRS in Lead I.')}
            ${field('PR interval 3 · Lead I',input('pedi-pr-squares-3','number','Small squares','min="1" max="30" step="0.5" inputmode="decimal"'),'On the following conducted beat: start of P wave → start of QRS in Lead I.')}</div>
            <p class="pedi-inline-note">Enter these only when some P waves are not conducted and you need to assess whether conducted PR intervals stay fixed or lengthen. Leave blank for an ordinary 1:1 rhythm.</p>
          </details>
          <details class="pedi-rhythm-extra" id="pedi-ectopy-extra">
            <summary>Early beat check · optional</summary>
            <div class="pedi-field-grid">${field('Any beat earlier than expected?',select('pedi-early-beat',[['no','No early beat noticed'],['yes','One or more early beats'],['uncertain','Not sure']]))} ${field('P wave before the early beat?',select('pedi-early-beat-p',[['yes','Yes'],['no','No'],['uncertain','Cannot tell']]))} ${field('Shape of the early beat QRS',select('pedi-early-beat-shape',[['same','Similar to other QRS'],['different','Wider / different'],['uncertain','Cannot compare']]))}</div>
          </details>
          <div class="pedi-calculation" id="pedi-regularity-live" aria-live="polite"><span>R–R pattern</span><strong id="pedi-regularity-live-value">Choose regular or irregular</strong><small id="pedi-regularity-live-note">One interval is enough only after regular spacing has been observed.</small></div>
          <div class="pedi-calculation" id="pedi-rate-live" aria-live="polite"><span>Calculated heart rate</span><strong id="pedi-rate-live-value">Enter the R–R interval or 6-second count</strong><small id="pedi-rate-live-note">The app uses the paper speed and age/state reference.</small></div>
          <div class="pedi-calculation" id="pedi-atrial-rate-live" aria-live="polite"><span>Atrial rate</span><strong id="pedi-atrial-rate-live-value">Not required for a usual sinus rhythm</strong><small id="pedi-atrial-rate-live-note">For flutter, count organised atrial waves in 6 seconds.</small></div>
        </section>

        <section class="pedi-card">
          <div class="pedi-card-heading"><span class="pedi-card-number">03</span><div><h3>Axis & intervals</h3><p>Only two quick polarity choices and three interval measurements.</p></div></div>
          <div class="pedi-field-grid">${field('QRS axis · Lead I polarity',select('pedi-axis-i',[['positive','Positive'],['negative','Negative'],['isoelectric','Nearly isoelectric'],['uncertain','Unclear']]),'In Lead I, compare the net positive and negative QRS deflections; record the dominant polarity.')} ${field('QRS axis · aVF polarity',select('pedi-axis-avf',[['positive','Positive'],['negative','Negative'],['isoelectric','Nearly isoelectric'],['uncertain','Unclear']]),'In aVF, compare the net positive and negative QRS deflections; record the dominant polarity.')} ${field('P-wave polarity · Lead I (C7)',select('pedi-p-polarity-i',[['positive','Positive'],['negative','Negative'],['isoelectric','Nearly isoelectric'],['uncertain','Not assessed']]),'A negative P wave in Lead I may be a technical clue; interpret with QRS and T polarity and precordial R progression.')} ${field('T-wave polarity · Lead I (C7)',select('pedi-t-polarity-i',[['positive','Positive'],['negative','Negative'],['isoelectric','Nearly isoelectric'],['uncertain','Not assessed']]),'Use with P and QRS polarity to screen for limb-lead reversal; confirm on the original 12-lead tracing.')} ${field('Most isoelectric limb lead · optional',select('pedi-axis-iso',[['I','Lead I'],['II','Lead II'],['III','Lead III'],['aVR','aVR'],['aVL','aVL'],['aVF','aVF'],['none','Not identified']]),'Optional refinement: select the limb lead with the smallest net QRS deflection.')} ${field('PR interval · Lead I',input('pedi-pr-squares','number','Small squares','min="1" max="30" step="0.5" inputmode="decimal"'),'Lead I: measure from the start of the P wave → the start of the QRS. Use only when a discrete P wave is visible.')} ${field('QRS width impression · tachycardia',select('pedi-qrs-width-visual',[['narrow','Narrow'],['wide','Wide'],['uncertain','Cannot tell']]),'Visual QRS-width category from this tracing. Exact measured QRS duration takes priority.')} ${field('QRS duration · Lead II',input('pedi-qrs-squares','number','Small squares','min="1" max="20" step="0.25" inputmode="decimal"'),'Lead II: first QRS deflection → end of S / final QRS deflection. Compare simultaneous leads; if another lead has an earlier onset or later end, use the widest global duration.')} ${field('QT interval · Lead II or V5',input('pedi-qt-squares','number','Small squares','min="1" max="40" step="0.5" inputmode="decimal"'),'Measure on the selected lead: Lead II by default, or V5 only if the T-wave end is clearer. QRS onset → T-wave end; exclude a separate U wave.')} ${field('QT lead','<select id="pedi-qt-lead"><option value="II" selected>Lead II</option><option value="V5">V5 · if T end is clearer</option></select>','Use Lead II unless the end of the T wave is clearer in V5.')} ${field('RR immediately before QT · irregular rhythm only',input('pedi-qt-rr-squares','number','Small squares','min="1" max="250" step="0.5" inputmode="decimal"'),'In the same Lead you selected for QT (Lead II or V5), measure from the R peak before the measured beat to the next R peak. Use this exact preceding RR for QT correction.')}</div>
          <div class="pedi-field-grid">${field('C8 · QT / QTc review status',select('pedi-c8-status',[['measured','QT / QTc measured and entered'],['not-assessed','Not assessed / cannot measure']]))}</div>
          <input type="hidden" id="pedi-qtc-formula" value="bazett">
          <div class="pedi-interval-note" id="pedi-axis-live">Select the net QRS direction in Lead I and aVF to estimate the frontal axis.</div>
          <div class="pedi-calculation" id="pedi-interval-live" aria-live="polite"><span>Converted intervals</span><strong id="pedi-interval-live-value">Enter PR, QRS or QT squares</strong><small id="pedi-interval-live-note">25 mm/s: 40 ms per square · 50 mm/s: 20 ms per square.</small></div>
          <div class="pedi-calculation" id="pedi-qtc-live" aria-live="polite"><span>QTc calculation</span><strong id="pedi-qtc-live-value">Enter QT and its preceding RR</strong><small id="pedi-qtc-live-note">The app calculates Bazett QTc; an irregular rhythm requires its exact preceding RR.</small></div>
          <div class="pedi-interval-note" id="pedi-qrs-reference">QRS duration is compared with the child’s age-specific upper limit.</div>
        </section>

        <section class="pedi-card pedi-coreplus-card" id="pedi-c9-quick" aria-label="Core quick morphology and ST-T review">
          <div class="pedi-card-heading"><span class="pedi-card-number">09</span><div><h3>C9 · Morphology / ST–T quick review</h3><p>Record the overall status first, then choose the main abnormal category if present. Use Advanced Review for full lead-by-lead detail.</p></div></div>
          <div class="pedi-field-grid">
            ${field('Overall morphology / ST–T status',select('pedi-c9-status',[['normal','Normal / no abnormality identified'],['abnormal','Abnormal feature identified'],['not-assessed','Not assessed on this tracing']],'Choose status','not-assessed'))}
            ${field('Main abnormal feature · C9',select('pedi-c9-type',[['p-wave','P-wave morphology'],['qrs','QRS morphology / bundle branch / delta'],['voltage','Chamber voltage / hypertrophy clues'],['q-wave','Q-wave or R-wave progression'],['st','ST-segment elevation / depression'],['t-wave','T-wave inversion / peaked / flat'],['u-wave','Prominent U wave'],['ectopy','Premature / ectopic beats'],['repolarisation','Other repolarisation pattern'],['other','Other / not classified'],['none','No specific abnormal type']],'Select type when abnormal'))}
          </div>
          <p class="pedi-inline-note" id="pedi-c9-help">A quick category is not a diagnosis. Confirm the actual lead, morphology and age-adjusted reference in the full tracing.</p>
        </section>
        <section class="pedi-card pedi-coreplus-card" id="pedi-coreplus" hidden aria-label="Core plus expanded input review">
          <div class="pedi-card-heading"><span class="pedi-card-number">C+</span><div><h3>Core+ · C11–C20</h3><p>Five short screens. Use only what can be confirmed on the original tracing; leave uncertain values unassessed.</p></div></div>
          <div class="pedi-coreplus-progress"><strong id="pedi-cplus-status">Screen 1 of 5</strong><span id="pedi-cplus-caption">Atrial activity and P-wave detail</span></div>
          <section class="pedi-coreplus-step" data-cplus-step="1">
            <h4>Screen 1 · Atrial activity</h4>
            <div class="pedi-field-grid">
              ${field('C11 · P waves in 6 seconds · Lead II',input('pedi-c11-pcount','number','Count distinct P waves','min="0" max="60" step="1" inputmode="numeric"'),'Count distinct atrial P waves in a 6-second rhythm strip, then أ—10. Do not count fibrillatory baseline undulations as P waves.')}
              ${field('C12 · Number of P-wave morphologies',select('pedi-c12-p-count',[['one','One consistent morphology'],['two','Two morphologies'],['three-plus','Three or more morphologies'],['uncertain','Not assessed / unclear']]))}
              ${field('C12 · P polarity in Lead II',select('pedi-c12-p-ii',[['positive','Positive'],['negative','Negative'],['isoelectric','Nearly isoelectric'],['uncertain','Not assessed']]))}
              ${field('C12 · P polarity in aVF',select('pedi-c12-p-avf',[['positive','Positive'],['negative','Negative'],['isoelectric','Nearly isoelectric'],['uncertain','Not assessed']]))}
              ${field('C12 · P-wave amplitude (age-aware)',select('pedi-c12-p-amplitude',[['within','Within age/lead reference'],['high','Above age/lead reference'],['low','Below expected / low amplitude'],['uncertain','Not measured / uncertain']]))}
              ${field('C12 · P-wave duration (age-aware)',select('pedi-c12-p-duration',[['within','Within age reference'],['prolonged','Prolonged for age'],['uncertain','Not measured / uncertain']]))}
            </div>
          </section>
          <section class="pedi-coreplus-step" data-cplus-step="2" hidden>
            <h4>Screen 2 · AV conduction and PR behaviour</h4>
            <div class="pedi-field-grid">
              ${field('C13 · AV conduction pattern',select('pedi-c13-av-pattern',[['all','All P waves conducted'],['some','Some P waves blocked'],['twoone','Every second P wave blocked'],['several','Several consecutive P waves blocked'],['independent','P waves and QRS complexes independent'],['uncertain','Not assessed / unclear']]))}
              ${field('C14 · PR behaviour across conducted beats',select('pedi-c14-pr-behaviour',[['fixed','Fixed PR intervals'],['progressive','Progressively lengthening before a dropped beat'],['variable','Variable PR intervals'],['na','Not applicable / cannot assess'],['uncertain','Not assessed']]))}
              ${field('C14 · Pause after a dropped / early beat?',select('pedi-c14-pause',[['yes','Pause present'],['no','No pause identified'],['uncertain','Not assessed / unclear']]))}
              ${field('C14 · Pause description (optional)',select('pedi-c14-pause-type',[['compensatory','Compensatory pause'],['noncompensatory','Non-compensatory pause'],['sinus-pause','Possible sinus pause'],['uncertain','Not classified']]))}
            </div>
            <p class="pedi-inline-note">A 2:1 pattern alone does not establish Mobitz I or Mobitz II. Compare the full atrial and ventricular sequence and exclude blocked premature atrial beats.</p>
          </section>
          <section class="pedi-coreplus-step" data-cplus-step="3" hidden>
            <h4>Screen 3 · QRS morphology and ectopy</h4>
            <div class="pedi-field-grid">
              ${field('C15 · QRS morphology',select('pedi-c15-qrs-morph',[['normal','No unusual morphology'],['rbbb','RBBB-like morphology'],['lbbb','LBBB-like morphology'],['delta','Delta wave / slurred initial upstroke'],['indeterminate','Indeterminate / not assessed']]))}
              ${field('C16 · Ectopic beats',select('pedi-c16-ectopy',[['absent','No ectopic beat seen'],['present','One or more ectopic beats'],['uncertain','Not assessed / unclear']]))}
              ${field('C16 · P wave before the ectopic beat?',select('pedi-c16-ectopy-p',[['yes','Yes'],['no','No'],['uncertain','Not assessed']]))}
              ${field('C16 · Ectopic QRS width',select('pedi-c16-ectopy-qrs',[['narrow','Narrow / similar width'],['wide','Wide / different morphology'],['uncertain','Not assessed']]))}
              ${field('C16 · Pause after ectopic beat?',select('pedi-c16-ectopy-pause',[['yes','Pause present'],['no','No pause'],['uncertain','Not assessed']]))}
              ${field('C16 · Ectopy pattern',select('pedi-c16-ectopy-pattern',[['isolated','Isolated beat'],['couplet','Couplet'],['repeated','Repeated / bigeminy / trigeminy'],['run','Consecutive run'],['uncertain','Not assessed']]))}
            </div>
          </section>
          <section class="pedi-coreplus-step" data-cplus-step="4" hidden>
            <h4>Screen 4 · Voltage, Q waves and ST segment</h4>
            <div class="pedi-field-grid">
              ${field('C17 · Right-sided voltage (R in V1 / S in V6)',select('pedi-c17-right-voltage',[['within','Within age-specific reference'],['high','Above age-specific reference'],['low','Below expected / low'],['uncertain','Not measured / uncertain']]))}
              ${field('C17 · Left-sided voltage (R in V6 / S in V1)',select('pedi-c17-left-voltage',[['within','Within age-specific reference'],['high','Above age-specific reference'],['low','Below expected / low'],['uncertain','Not measured / uncertain']]))}
              ${field('C17 · Pathological Q waves?',select('pedi-c17-path-q',[['no','No pathological Q wave identified'],['yes','Possible pathological Q wave'],['uncertain','Not assessed']]))}
              ${field('C17 · R-wave progression V1–V6',select('pedi-c17-r-progression',[['normal','Progresses towards V5–V6'],['poor','Poor progression'],['reverse','Reverse / abnormal progression'],['uncertain','Not assessed']]))}
              ${field('C18 · ST segment',select('pedi-c18-st',[['normal','No clear deviation'],['elevated','ST elevation'],['depressed','ST depression'],['uncertain','Not assessed / unclear']]))}
              ${field('C18 · ST distribution',select('pedi-c18-st-distribution',[['diffuse','Diffuse / many leads'],['anterior','Anterior'],['inferior','Inferior'],['lateral','Lateral'],['v1-v3','Right precordial V1–V3'],['multiple','Multiple territories'],['uncertain','Not assessed']]))}
              ${field('C18 · Leads involved (optional)',input('pedi-c18-st-leads','text','e.g. II, III, aVF'),'Record only leads where the deviation is actually visible.') }
            </div>
          </section>
          <section class="pedi-coreplus-step" data-cplus-step="5" hidden>
            <h4>Screen 5 · T/U waves and supporting context</h4>
            <div class="pedi-field-grid">
              ${field('C19 · T-wave pattern (age-aware)',select('pedi-c19-t-pattern',[['age-normal','Expected for age and lead'],['inverted','Inverted'],['peaked','Peaked / tall'],['flat','Flat / low amplitude'],['uncertain','Not assessed']]))}
              ${field('C19 · T-wave inversion distribution',select('pedi-c19-t-distribution',[['v1-v3','V1–V3'],['lateral','Lateral leads (I, aVL, V5–V6)'],['diffuse','Diffuse / multiple leads'],['other','Other distribution'],['uncertain','Not assessed / not applicable']]))}
              ${field('C19 · U wave',select('pedi-c19-u-wave',[['absent','No prominent U wave'],['prominent','Prominent U wave'],['uncertain','Not assessed']]))}
              ${field('C20 · Previous ECG available?',select('pedi-c20-previous-ecg',[['yes','Yes — comparison available'],['no','No previous ECG'],['unknown','Unknown']]))}
              ${field('C20 · Known electrolyte status',select('pedi-c20-electrolytes',[['normal','Known normal'],['abnormal','Known abnormal'],['pending','Not checked / pending']]))}
              ${field('C20 · Relevant medication exposure',select('pedi-c20-medication',[['yes','Yes / possible relevant medication'],['no','No known relevant medication'],['unknown','Unknown']]))}
              ${field('C20 · Syncope / family history',select('pedi-c20-family',[['yes','Syncope or relevant family history'],['no','None reported'],['unknown','Unknown / not asked']]))}
              ${field('C20 · Previous cardiac surgery',select('pedi-c20-surgery',[['yes','Yes'],['no','No'],['unknown','Unknown']]))}
            </div>
          </section>
          <div class="pedi-coreplus-controls"><button type="button" class="pedi-secondary-button" id="pedi-cplus-prev" disabled>Previous</button><span id="pedi-cplus-step-label">1 / 5</span><button type="button" class="pedi-primary-button" id="pedi-cplus-next">Next</button></div>
        </section>
        <details class="pedi-card pedi-optional-card" id="pedi-morph-extra">
          <summary class="pedi-optional-summary"><span>12-lead morphology & ST–T review</span><small>Open when an observation is unusual or uncertain</small></summary>
          <div class="pedi-optional-content">
            <div class="pedi-subheading">P waves, QRS shape and Q waves</div>
            <div class="pedi-field-grid">${field('P-wave shape · Lead II',select('pedi-p-morph',[['normal','Similar / narrow'],['tall','Tall / pointed'],['broad','Broad / notched'],['abnormal','Different shape / direction'],['uncertain','Cannot tell']]))} ${field('QRS appearance · compare V1 and V6',select('pedi-qrs-morph',[['normal','No unusual shape'],['rbbb','Second positive peak / rSr′ in V1'],['lbbb','V1 mainly negative and broad / notched R in V6'],['ivcd','Broad QRS without a clear pattern'],['delta','Slurred first upstroke'],['low','Small QRS in several leads'],['high','Unusually tall QRS in chest leads'],['epsilon','Small extra signal after QRS in V1–V3'],['paced','Pacing spike before QRS'],['other','Other / uncertain']]),'Choose the visible shape; the app interprets its significance.')} ${field('Q waves · review all 12 leads',select('pedi-qwaves',[['normal','No unusual Q wave seen'],['deep','One or more Q waves look deep / wide'],['v1','Q wave visible in V1'],['lateral-absent','No small Q in V5 / V6'],['uncertain','Cannot assess']]))} ${field('R-wave progression · V1 to V6',select('pedi-r-progression',[['normal','R wave grows towards V5–V6'],['poor','R remains small through V1–V4'],['reverse','Growth / transition appears reversed'],['uncertain','Cannot assess']]))} ${field('QRS voltage · describe visible pattern',select('pedi-voltage',[['normal','No obvious voltage change'],['rvh','Tall R in V1 and deep S in V6'],['lvh','Tall R in V5–V6 and deep S in V1'],['both','High-voltage clues in right and left chest leads'],['borderline','Only one voltage clue is high'],['low','Small QRS complexes in several leads'],['uncertain','Cannot assess']]))} ${field('Other visible clue',select('pedi-special',[['none','None seen'],['wpw','Short PR with slurred QRS onset'],['brugada1','Coved ST shape in V1–V3'],['brugada2','Saddleback ST shape in V1–V3'],['preexcitation','Slurred initial QRS upstroke'],['paced','Pacing spike before QRS'],['uncertain','Cannot tell']]))}</div>
            <div class="pedi-field-grid pedi-field-grid-single">${field('Only abnormal lead(s) / details · optional','<textarea id="pedi-morph-notes" rows="2" placeholder="e.g. Q wave in III: deep and wide; V1: tall R; V6: deep S."></textarea>','Do not measure every lead. Record only the finding that needs documenting.')}</div>
            <p class="pedi-inline-note">Compare QRS morphology in V1 and V6; check R-wave progression from V1 to V6. Do not measure every lead or assign a diagnosis from voltage alone.</p>
            <div class="pedi-subheading">ST segment, T wave and U wave</div>
            <div class="pedi-field-grid">${field('ST segment · review all 12 leads',select('pedi-st',[['normal','No clear ST deviation'],['diffuse','ST appears elevated in many leads'],['regional-up','ST elevated in neighbouring leads'],['regional-down','ST below baseline in neighbouring leads'],['horizontal','ST is flat / downsloping below baseline'],['early','Concave-up ST elevation with J point'],['coved','Coved / saddleback in V1–V3'],['nonspecific','Different / uncertain'],['uncertain','Cannot assess']]),'Review all 12 leads. For a visible deviation, compare the J point with the TP baseline; record only the affected leads below.')} ${field('T wave · review all 12 leads',select('pedi-t',[['normal','Expected direction for age / lead'],['juvenile','Inverted in V1–V3'],['inversion','Inverted in other lead(s)'],['upright-v1','Upright in V1'],['peaked','Tall / pointed'],['flat','Flat / very small'],['discordant','Opposite to main QRS direction'],['uncertain','Cannot assess']]),'Review T-wave direction in all 12 leads against the age-appropriate pattern; list only leads with an unusual change below.')} ${field('U wave · after T',select('pedi-u',[['absent','No separate U wave'],['present','Separate wave after T'],['uncertain','Cannot tell']]))} ${field('Affected ST / T lead(s)',input('pedi-st-leads','text','e.g. II, III, aVF'),'Enter only leads with an ST-segment or T-wave change. Do not list all 12 leads.')} ${field('Maximum ST deviation · mm (optional)',input('pedi-st-deviation-mm','number','mm from baseline','min="0" max="10" step="0.5" inputmode="decimal"'),'Measure vertically from the TP baseline to the J point in the most affected lead. Enter the greatest absolute deviation only; the ST field records whether it is elevation or depression.')}</div>
            <details class="pedi-inline-details"><summary>Additional ST–T notes (optional)</summary><div class="pedi-field-grid pedi-field-grid-single">${field('Additional observation','<textarea id="pedi-st-notes" rows="2" placeholder="e.g. reciprocal change, PR deviation, T-wave morphology..."></textarea>')}</div></details>
            <p class="pedi-inline-note">Review all 12 leads. For a visible ST change, compare it with the TP baseline and list only the affected leads. The app does not assume unentered leads are normal.</p>
          </div>
        </details>

        <details class="pedi-card pedi-optional-card" id="pedi-clinical-extra">
          <summary class="pedi-optional-summary"><span>C10 · Clinical context and symptoms</span><small>Open to record symptoms, family history and relevant clinical factors</small></summary>
          <div class="pedi-optional-content">
            <div class="pedi-field-grid">${field('Reason for ECG',select('pedi-indication',[['palpitations','Palpitations'],['syncope','Syncope / collapse'],['chest','Chest pain'],['exertional','Exertional symptoms'],['seizure','Seizure / unexplained episode'],['cyanosis','Cyanosis / desaturation'],['murmur','Abnormal examination / murmur'],['screening','Screening / routine'],['drug','Drug exposure / overdose'],['electrolyte','Electrolyte concern'],['postop','Known heart disease / post-operative'],['other','Other / not specified']]))} ${field('Known cardiac history',select('pedi-heart-history',[['none','No known cardiac diagnosis'],['congenital','Congenital heart disease'],['surgery','Previous cardiac surgery'],['myocarditis','Previous / suspected myocarditis'],['cardiomyopathy','Cardiomyopathy'],['channelopathy','Known inherited arrhythmia'],['pacemaker','Pacemaker / device'],['other','Other / uncertain']]))}</div>
            <div class="pedi-subheading">Symptoms and cardiac red flags</div>
            ${checkGroup('symptoms',[['syncope','Syncope / near-syncope'],['exertional-syncope','Syncope during exercise'],['exertional-chest','Chest pain during exercise'],['palpitations','Palpitations'],['dyspnoea','Dyspnoea / exercise intolerance'],['cyanosis','Cyanotic episode'],['seizure','Seizure-like episode'],['asymptomatic','No symptoms']])}
            <div class="pedi-subheading">Relevant clinical context</div>
            ${checkGroup('context',[['fever','Fever / infection'],['dehydration','Dehydration / pain / distress'],['hypoxia','Hypoxia / respiratory illness'],['medication','Medicine affecting rate / QT / conduction'],['toxin','Possible toxin / overdose'],['electrolyte','Electrolyte disturbance'],['family-sudden','Family history of premature sudden death'],['family-arrhythmia','Family history of inherited arrhythmia'],['athlete','Trained athlete / high vagal tone'],['pregnancy','Maternal / perinatal context'],['none','No relevant context known']])}
            <p class="pedi-inline-note">Include exertional syncope / chest pain, palpitations, family history of sudden death, known cardiac disease, medicines and electrolyte concerns when present.</p>
          </div>
        </details>

        <details class="pedi-card pedi-optional-card" id="pedi-additional-extra">
          <summary class="pedi-optional-summary"><span>Medication, laboratory & device information</span><small>Optional · complete when known</small></summary>
          <div class="pedi-optional-content">
            <div class="pedi-field-grid">${field('Laboratory result / medication exposure',select('pedi-metabolic',[['none','No known abnormality / exposure'],['hyperk','High potassium on blood test'],['hypok','Low potassium on blood test'],['hypocal','Low calcium on blood test'],['hypercal','High calcium on blood test'],['digoxin','Digoxin use / possible toxicity'],['drugqt','Medicine may prolong QT / slow conduction'],['uncertain','Not known / not checked']]))} ${field('QT-risk history',select('pedi-qt-risk',[['none','No known additional risk'],['drug','QT-prolonging medicine'],['electrolyte','Electrolyte disturbance'],['family','Family history of long QT / sudden death'],['multiple','More than one risk factor'],['unknown','Unknown']]))} ${field('Pacing · visible on ECG?',select('pedi-device',[['none','No pacing spike seen'],['paced','Pacing spike followed by QRS'],['spikes','Spike visible but no QRS follows'],['malfunction','Expected spike absent / unclear'],['uncertain','Cannot assess']]))} ${field('Other ECG observation',select('pedi-other-pattern',[['none','No additional clue'],['pericarditis','Widespread ST elevation with PR depression'],['myocarditis','ST–T change with low voltage / rhythm change'],['ischemia','Regional ST change with reciprocal change'],['pulmonary','Right-heart strain clues across leads'],['dextro','Lead polarity / chest orientation suggests right-sided heart'],['other','Other / uncertain']]))}</div>
            <div class="pedi-field-grid pedi-field-grid-single">${field('Additional clinical notes','<textarea id="pedi-other-notes" rows="2" placeholder="Previous ECG, examination, echo or laboratory context..."></textarea>')}</div>
          </div>
        </details>

        <div class="pedi-actions"><button type="button" id="pedi-interpret" class="pedi-primary-button"><span>◈</span> Generate ECG interpretation</button><button type="reset" id="pedi-reset" class="pedi-secondary-button">Reset all fields</button><span class="pedi-action-note">Blank fields remain unknown; they are never treated as normal.</span></div>
        <div id="pedi-validation-feedback" class="pedi-validation-feedback" role="alert" aria-live="assertive" hidden></div>
      </form>
            <section id="pedi-result" class="pedi-result" hidden aria-live="polite">
        <header class="pedi-result-header"><div><span class="pedi-overline">SHBACE · STRUCTURED REPORT</span><h3>ECG interpretation</h3><p id="pedi-result-subtitle"></p></div><div id="pedi-result-status" class="pedi-result-status"></div></header>
        <div id="pedi-result-body"></div>
        <footer class="pedi-result-footer"><p><b>Educational use only.</b> This tool interprets ECG measurements and visual descriptors entered by the learner; it does not automatically analyse an uploaded ECG image. It generates an educational pattern-based impression, not a confirmed diagnosis.</p><div><button type="button" id="pedi-print" class="pedi-secondary-button">Print report</button><button type="button" id="pedi-edit" class="pedi-secondary-button">Back to inputs</button></div></footer>
      </section>
      <p class="pedi-source-line">ECG framework: rhythm, rate, axis, intervals, morphology and ST–T pattern, interpreted against age-specific pediatric references. See the linked reference tables and original guidance before using any numerical threshold.</p>
    </section>`;

  // Keep essential inputs in view and fold the remaining existing controls without changing their values or IDs.
  const pediForm=root.querySelector('#pedi-ecg-form');
  if(pediForm&&!pediForm.querySelector('.pedi-more-findings')){
    const directCards=Array.from(pediForm.children).filter(node=>node.matches?.('.pedi-card'));
    const more=document.createElement('details');
    more.className='pedi-more-findings';
    const summary=document.createElement('summary');
    summary.innerHTML='<span>More findings</span><span class="pedi-more-findings-count">0 filled</span>';
    const moreBody=document.createElement('div');
    moreBody.className='pedi-more-findings-body';
    more.append(summary,moreBody);
    pediForm.insertBefore(more,directCards[2]||null);
    const essentials=new Set(['pedi-age-unit','pedi-age','pedi-activity','pedi-state','pedi-pulse','pedi-calibration-preset','pedi-speed','pedi-gain','pedi-regularity-choice','pedi-rr-squares','pedi-six-sec-count']);
    for(const card of directCards.slice(0,2)){
      for(const field of Array.from(card.querySelectorAll('.pedi-field'))){
        if(field.closest('details'))continue;
        const controls=Array.from(field.querySelectorAll('input,select,textarea'));
        if(!controls.some(control=>essentials.has(control.id)))moreBody.append(field);
      }
      for(const disclosure of Array.from(card.querySelectorAll('details.pedi-inline-details,details.pedi-rhythm-extra'))){
        if(!disclosure.closest('.pedi-more-findings'))moreBody.append(disclosure);
      }
    }
    for(const card of directCards.slice(2))moreBody.append(card);
    const countNode=summary.querySelector('.pedi-more-findings-count');
    const updateMoreCount=()=>{
      const filled=Array.from(moreBody.querySelectorAll('input,select,textarea')).filter(control=>{
        if(!control.dataset.pediTouched||control.disabled||control.type==='hidden')return false;
        if(control.type==='checkbox'||control.type==='radio')return control.checked;
        const value=String(control.value||'').trim().toLowerCase();
        return value!==''&&!['unknown','uncertain','not-assessed','not assessed','na','n/a'].includes(value);
      }).length;
      countNode.textContent=filled+' filled';
    };
    const markMoreField=event=>{if(moreBody.contains(event.target))event.target.dataset.pediTouched='true';updateMoreCount();};
    pediForm.addEventListener('input',markMoreField);
    pediForm.addEventListener('change',markMoreField);
    pediForm.addEventListener('reset',()=>setTimeout(updateMoreCount,0));
    updateMoreCount();
  }

  // All sections remain on one continuous page; optional detail groups are collapsed by default.

  function getData() {
    const speed=val('pedi-speed');
    const msPerSmallSquare=speed==='25'?40:speed==='50'?20:null;
    const squares=ids=>ids.map(id=>num(val(id))).filter(x=>x!=null&&Number.isFinite(x)&&x>0);
    const mean=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
    const spread=values=>values.length>1?Math.max(...values)-Math.min(...values):0;
    const rrWithinMeasurementTolerance=values=>values.length>1&&spread(values)<=Math.max(1,mean(values)*0.10);
    const ppWithinMeasurementTolerance=values=>values.length>1&&spread(values)<=Math.max(1,mean(values)*0.10);
    const rrValues=squares(['pedi-rr-squares','pedi-rr-squares-2','pedi-rr-squares-3']);
    const rrSquares=mean(rrValues);
    const rrMethod=val('pedi-regularity-choice');
    const sixSecondCount=num(val('pedi-six-sec-count'));
    const rrSpread=spread(rrValues);
    const rrTolerance=rrValues.length>1?Math.max(1,rrSquares*0.10):0;
    let ventricularRegularity='';
    if(rrValues.length>=2)ventricularRegularity=rrSpread<=rrTolerance?'regular':'irregular';
    else if(rrMethod==='irregular')ventricularRegularity='irregular';
    else if(rrMethod==='regular'&&rrValues.length===1&&!(sixSecondCount>0))ventricularRegularity='regular';
    const zeroQRSCount=sixSecondCount===0;
    const useSixSecondCount=!zeroQRSCount&&sixSecondCount!=null&&sixSecondCount>0&&
      (rrMethod==='irregular'||rrMethod==='uncertain'||rrValues.length<2||ventricularRegularity!=='regular');
    const rr=msPerSmallSquare!=null&&rrSquares!=null&&
      (ventricularRegularity==='regular'||(rrValues.length===1&&rrMethod==='regular'))?rrSquares*msPerSmallSquare/1000:null;
    const hr=zeroQRSCount?null:(useSixSecondCount?sixSecondCount*10:(ventricularRegularity==='regular'&&rrSquares!=null&&msPerSmallSquare!=null?Math.round(60000/(rrSquares*msPerSmallSquare)):null));
    const ppValues=squares(['pedi-pp-squares','pedi-pp-squares-2','pedi-pp-squares-3']);
    const ppSquares=mean(ppValues);
    const c12PCount=val('pedi-c12-p-count');
    const pWaveType=['two','three-plus'].includes(c12PCount)?'multiple':val('pedi-pwaves');
    const sixSecondPCount=num(val('pedi-c11-pcount'))??num(val('pedi-six-sec-p-count'));
    const distinctP=['sinus','abnormal','multiple'].includes(pWaveType);
    const organisedFlutter=pWaveType==='flutter';
    const pActivityMeasurable=distinctP||organisedFlutter;
    const ppRegular=ppValues.length<2||ppWithinMeasurementTolerance(ppValues);
    const atrialRateFromPP=distinctP&&ppValues.length>=2&&ppRegular&&msPerSmallSquare!=null
      ?Math.round(60000/(ppSquares*msPerSmallSquare)):null;
    const atrialRateFromSix=pActivityMeasurable&&sixSecondPCount!=null&&sixSecondPCount>0?sixSecondPCount*10:null;
    let atrialRate=atrialRateFromPP??atrialRateFromSix;
    let atrialRateSource=atrialRateFromPP!=null?'P–P small-square measurement':atrialRateFromSix!=null?'6-second atrial-wave count':'';
    const atrialRegularity=distinctP&&ppValues.length>=2?(ppWithinMeasurementTolerance(ppValues)?'regular':'irregular'):'';
    const qtRRSquares=num(val('pedi-qt-rr-squares'));
    const qtRR=qtRRSquares!=null&&msPerSmallSquare!=null?qtRRSquares*msPerSmallSquare/1000:
      ventricularRegularity==='regular'&&rrValues.length>=2?rr:null;
    const qtRRSource=qtRRSquares!=null&&msPerSmallSquare!=null?'manually entered immediately preceding RR':
      ventricularRegularity==='regular'&&rrValues.length>=2?'derived from repeated stable R–R intervals':'';
    const prValues=distinctP?squares(['pedi-pr-squares','pedi-pr-squares-2','pedi-pr-squares-3']):[];
    const prSquares=prValues[0]??null;
    const prMeanSquares=prValues.length?prValues[0]:null;
    const prStable=prValues.length>1&&prValues.every(value=>value===prValues[0]);
    const c13=val('pedi-c13-av-pattern');
    const pqrsObservation=c13==='all'?'all':c13==='some'?'some-missed':c13==='twoone'?'twoone':c13==='several'?'highgrade':c13==='independent'?'independent':val('pedi-pqrs-observation');
    const av=zeroQRSCount?'':(pActivityMeasurable||pWaveType==='retrograde'||c13!==''?(pqrsObservation==='all'?'one':pqrsObservation==='some-missed'?'variable':pqrsObservation==='twoone'?'twoone':pqrsObservation==='highgrade'?'highgrade':pqrsObservation==='more-p'?'atrial-more':pqrsObservation==='independent'?'dissociation':''):'');
    if(atrialRate==null&&pActivityMeasurable&&av==='one'&&hr!=null){atrialRate=hr;atrialRateSource='1:1 P–QRS conduction; equal ventricular rate';}
    let prBehaviour='';
    const c14=val('pedi-c14-pr-behaviour');
    if(c14==='progressive')prBehaviour='progressive';
    else if(c14==='fixed')prBehaviour=pqrsObservation==='some-missed'?'fixed-drop':'constant';
    else if(c14==='variable')prBehaviour='variable';
    else if(prValues.length>=2){
      const progressive=prValues.length>=3&&prValues.every((value,index)=>index===0||value>prValues[index-1]);
      prBehaviour=progressive&&pqrsObservation==='some-missed'?'progressive':prStable?(pqrsObservation==='some-missed'?'fixed-drop':'constant'):'variable';
    }
    const earlyBeat=val('pedi-early-beat');
    const earlyShape=val('pedi-early-beat-shape');
    const earlyP=val('pedi-early-beat-p');
    const c16=val('pedi-c16-ectopy');
    const c16P=val('pedi-c16-ectopy-p');
    const c16QRS=val('pedi-c16-ectopy-qrs');
    const ectopy=c16==='absent'?'none':c16==='present'?(c16P==='yes'?'pac':c16P==='no'&&c16QRS==='wide'?'pvc':'uncertain'):(earlyBeat==='no'?'none':earlyBeat!=='yes'?'uncertain':earlyP==='yes'?'pac':earlyP==='no'&&earlyShape==='different'?'pvc':'uncertain');
    const c15=val('pedi-c15-qrs-morph');
    const qrsSquares=num(val('pedi-qrs-squares'));
    const qtSquares=num(val('pedi-qt-squares'));
    const c17Right=val('pedi-c17-right-voltage'),c17Left=val('pedi-c17-left-voltage');
    const c17Voltage=c17Right==='high'&&c17Left==='high'?'both':c17Right==='high'?'rvh':c17Left==='high'?'lvh':c17Right==='low'||c17Left==='low'?'low':'';
    const c18ST=val('pedi-c18-st'),c18Distribution=val('pedi-c18-st-distribution');
    const c19T=val('pedi-c19-t-pattern'),c19Distribution=val('pedi-c19-t-distribution'),c19U=val('pedi-c19-u-wave');
    const c20Electrolytes=val('pedi-c20-electrolytes'),c20Medication=val('pedi-c20-medication'),c20Family=val('pedi-c20-family'),c20Surgery=val('pedi-c20-surgery');
    const age=num(val('pedi-age'));
    const ageUnit=val('pedi-age-unit');
    return {
      age,ageUnit,rawInputs:Object.fromEntries(['pedi-age','pedi-rr-squares','pedi-rr-squares-2','pedi-rr-squares-3','pedi-six-sec-count','pedi-six-sec-p-count','pedi-c11-pcount','pedi-pr-squares','pedi-pr-squares-2','pedi-pr-squares-3','pedi-qrs-squares','pedi-qt-squares','pedi-qt-rr-squares','pedi-st-deviation-mm'].map(id=>[id,val(id)])),zeroQRSCount,recording:val('pedi-recording'),speed,msPerSmallSquare,gain:val('pedi-gain'),leads:val('pedi-leads'),quality:val('pedi-quality'),
      indication:val('pedi-indication'),state:val('pedi-state'),pulse:val('pedi-pulse'),activity:val('pedi-activity'),heartHistory:val('pedi-heart-history'),symptoms:checked('symptoms'),context:checked('context'),pqrsObservation,
      hr,hrSource:useSixSecondCount?'6-second QRS count':'R–R small-square measurement',sixSecondCount,rrSquares,rrIntervals:rrValues,atrialRate,atrialRateSource,ppSquares,ppIntervals:ppValues,atrialRegularity,rateStatus:'unknown',regularity:ventricularRegularity,p:pWaveType,av,prBehaviour,qtRRSource,prIntervals:prValues,
      onset:val('pedi-onset'),ectopy,rhythmNotes:'',wideRunPattern:val('pedi-wide-run-pattern'),rrMethod,qtLead:val('pedi-qt-lead'),
      c8Status:val('pedi-c8-status'),c9Status:val('pedi-c9-status'),c9Type:val('pedi-c9-type'),
      c11PCountValue:sixSecondPCount,c11PCountRaw:val('pedi-c11-pcount'),
      c12PCount:c12PCount,c13AVPattern:c13,c14PRBehaviour:c14,c16EctopyStatus:c16,
      c17PathologicalQ:val('pedi-c17-path-q'),c18STStatus:c18ST,c19TPattern:c19T,c19UStatus:c19U,qrsWidthVisual:val('pedi-qrs-width-visual'),axisI:val('pedi-axis-i'),axisAVF:val('pedi-axis-avf'),axisIso:val('pedi-axis-iso'),axis:null,
      pr:prMeanSquares!=null&&msPerSmallSquare!=null?prMeanSquares*msPerSmallSquare:null,prSquares:prMeanSquares,
      qrs:qrsSquares!=null&&msPerSmallSquare!=null?qrsSquares*msPerSmallSquare:null,qrsSquares,
      qt:qtSquares!=null&&msPerSmallSquare!=null?qtSquares*msPerSmallSquare:null,qtSquares,rr,qtRR,qtc:num(val('pedi-qtc')),qtcFormula:val('pedi-qtc-formula'),
      pMorph:val('pedi-p-morph'),qrsMorph:c15&&c15!=='indeterminate'?c15:val('pedi-qrs-morph'),qwaves:val('pedi-c17-path-q')==='yes'?'deep':val('pedi-c17-path-q')==='no'?'normal':val('pedi-qwaves'),rProgression:val('pedi-c17-r-progression')||val('pedi-r-progression'),voltage:c17Voltage||val('pedi-voltage'),special:val('pedi-special'),
      pMorphCount:c12PCount,pPolarityII:val('pedi-c12-p-ii'),pPolarityAVF:val('pedi-c12-p-avf'),pAmplitudeStatus:val('pedi-c12-p-amplitude'),pDurationStatus:val('pedi-c12-p-duration'),pPolarityI:val('pedi-p-polarity-i'),tPolarityI:val('pedi-t-polarity-i'),
      qrsMorphC15:c15,prPause:val('pedi-c14-pause'),prPauseType:val('pedi-c14-pause-type'),ectopyP:c16P,ectopyQRS:c16QRS,ectopyPause:val('pedi-c16-ectopy-pause'),ectopyPattern:val('pedi-c16-ectopy-pattern'),
      rightVoltageStatus:c17Right,leftVoltageStatus:c17Left,stDistribution:c18Distribution,tDistribution:c19Distribution,
      previousECG:val('pedi-c20-previous-ecg'),electrolyteStatus:c20Electrolytes,medicationStatus:c20Medication,familyRiskStatus:c20Family,surgeryStatus:c20Surgery,
      morphNotes:val('pedi-morph-notes'),st:c18ST==='elevated'?(c18Distribution==='diffuse'?'diffuse':'regional-up'):c18ST==='depressed'?'regional-down':c18ST==='normal'?'normal':val('pedi-st'),t:c19T==='inverted'?(c19Distribution==='v1-v3'?'juvenile':'inversion'):c19T==='peaked'?'peaked':c19T==='flat'?'flat':c19T==='age-normal'?'normal':val('pedi-t'),u:c19U==='prominent'?'present':c19U==='absent'?'absent':val('pedi-u'),stLeads:val('pedi-c18-st-leads')||val('pedi-st-leads'),stDeviationMm:num(val('pedi-st-deviation-mm')),stNotes:val('pedi-st-notes'),
      metabolic:val('pedi-metabolic'),qtRisk:val('pedi-qt-risk'),device:val('pedi-device'),otherPattern:val('pedi-other-pattern'),otherNotes:val('pedi-other-notes'),
      c20PreviousECG:val('pedi-c20-previous-ecg'),c20Electrolytes:c20Electrolytes,c20Medication:c20Medication,c20Family:c20Family,c20Surgery:c20Surgery
    };
  }
  function validateInput(d) {
    const errors=[],warnings=[],raw=d.rawInputs||[];
    const rules=[
      ['pedi-age',0,d.ageUnit==='days'?6574:d.ageUnit==='months'?216:18,false,'Patient age'],
      ['pedi-rr-squares',1,250,false,'R–R interval'],
      ['pedi-pr-squares',1,30,false,'PR interval'],['pedi-pr-squares-2',1,30,false,'PR interval 2'],['pedi-pr-squares-3',1,30,false,'PR interval 3'],
      ['pedi-qrs-squares',1,20,false,'QRS duration'],['pedi-qt-squares',1,40,false,'QT interval'],['pedi-qt-rr-squares',1,250,false,'RR before QT'],
      ['pedi-six-sec-count',0,60,true,'QRS count in 6 seconds'],['pedi-six-sec-p-count',0,60,true,'Atrial-wave count in 6 seconds'],['pedi-c11-pcount',0,60,true,'C11 P-wave count in 6 seconds']
    ];
    for(const [id,min,max,integer,label] of rules){const value=raw[id];if(value==null||value==='')continue;const n=Number(value);if(!Number.isFinite(n)){errors.push(label+': enter a finite numeric value.');continue;}if(n<min||n>max)errors.push(label+': value must be between '+min+' and '+max+'.');if(integer&&!Number.isInteger(n))errors.push(label+': a count must be a whole number.');}
    if(!['regular','irregular','uncertain'].includes(d.rrMethod))warnings.push('Choose whether R–R spacing is regular, irregular or uncertain before calculating ventricular rate.');
    if(d.p!==''&&!d.pqrsObservation)warnings.push('P-wave appearance is entered, but its relationship to QRS is not yet recorded.');
    if(d.rrMethod==='regular'&&d.rrSquares==null)warnings.push('Regular spacing was selected, but the R–R measurement is missing. Enter one R–R interval in Lead II.');
    if(d.rrMethod==='irregular'&&!(d.sixSecondCount>0))warnings.push('Irregular spacing was selected. Count QRS complexes in a 6-second Lead II strip.');
    if(d.rrMethod==='uncertain'&&!(d.sixSecondCount>0))warnings.push('R–R spacing is uncertain. Use the 6-second QRS count in Lead II; HR is withheld until a valid count is entered.');
    if(d.age!=null&&!['days','months','years'].includes(d.ageUnit))errors.push('Select a valid age unit (days, months or years).');
    if(d.age===0&&d.ageUnit&&d.ageUnit!=='days')errors.push('Age zero is valid only when recorded as 0 days; check the age and unit.');
    if(raw['pedi-age']!=null&&raw['pedi-age']!==''){const ageDecimals=(String(raw['pedi-age']).split('.')[1]||'').length;const maxAgeDecimals=d.ageUnit==='days'?0:d.ageUnit==='months'?1:2;if(ageDecimals>maxAgeDecimals)errors.push('Age precision is too detailed for the selected unit; use whole days, up to 1 decimal month, or up to 2 decimal years.');}
    if(d.context?.includes('none')&&d.context.length>1)errors.push('Clinical context conflict: “No relevant context known” cannot be selected with another context.');
    if(d.symptoms?.includes('asymptomatic')&&d.symptoms.length>1)errors.push('Symptom conflict: “No symptoms” cannot be selected with a symptom.');
    if(d.zeroQRSCount)warnings.push('No QRS complexes were counted in the 6-second window. HR is not calculated as 0 bpm; verify the strip, time window, pauses, ventricular standstill and artefact urgently.');
    if((raw['pedi-c11-pcount']==='0'||raw['pedi-six-sec-p-count']==='0')&&['sinus','abnormal','multiple','flutter'].includes(d.p))warnings.push('Atrial-wave count is zero despite a selected visible atrial pattern; verify the 6-second window and P-wave identification.');
    const squareIds=['pedi-rr-squares','pedi-pr-squares','pedi-pr-squares-2','pedi-pr-squares-3','pedi-qrs-squares','pedi-qt-squares','pedi-qt-rr-squares'];
    if(squareIds.some(id=>raw[id]!=null&&raw[id]!=='')&&!['25','50'].includes(d.speed))warnings.push('Paper speed is missing or non-standard. Grid-square measurements are retained, but no milliseconds or rate conversion is made from an assumed speed.');
    if(d.gain&&d.gain!=='10')warnings.push('Gain is not 10 mm/mV. Do not apply voltage reference tables calibrated at 10 mm/mV without documented calibration conversion.');
    if(d.quality==='limited'||d.quality==='poor')warnings.push('Signal quality is limited or poor; the report must not provide an unqualified reassuring classification.');
    if(d.leads==='uncertain'||d.leads==='incorrect')warnings.push('Lead placement is uncertain or incorrect; axis, morphology and ST–T patterns require technical verification.');
    return {valid:errors.length===0,errors,warnings};
  }
  function ageInMonths(d){if(d.age==null||!d.ageUnit)return null;if(d.ageUnit==='days')return d.age/30.4375;if(d.ageUnit==='months')return d.age;return d.age*12;}
  function ageLabel(d){return d.age==null?'Age not entered':d.age+' '+d.ageUnit;}
  function ageColumnIndex(m){if(m==null)return null;if(m<=1)return 0;if(m<=6)return 1;if(m<=12)return 2;if(m<=36)return 3;if(m<=96)return 4;if(m<=144)return 5;if(m<=192)return 6;return 7;}
  function qrsUpperLimit(m){const col=ageColumnIndex(m);return col==null?null:PEDIATRIC_QRS[col]?.[1]??null;}
  function collegeQRSReference(m){if(m==null)return null;const i=m<=1?0:m<=6?1:m<=12?2:m<=36?3:m<=96?4:m<=144?5:m<=192?6:7;return PEDIATRIC_COURSE_QRS_AGE_REFERENCE[i]||null;}
  function prReference(m,rate){const col=ageColumnIndex(m);if(col==null||rate==null)return null;const i=rate<60?0:rate<80?1:rate<100?2:rate<120?3:rate<140?4:rate<160?5:rate<=180?6:7;return {band:PEDIATRIC_PR_ROWS[i]?.rate,cell:PEDIATRIC_PR_ROWS[i]?.cells?.[col]??null,column:col};}
  function courseHRForAge(m){if(m==null)return null;const id=m<1?'neonate':m<12?'infant':m<36?'toddler':m<60?'preschool':m<144?'school':'adolescent';return PEDIATRIC_COURSE_HR.find(x=>x.id===id)||null;}
  function rateComparison(d,m){
    const palsAgeGroup=m==null?null:(m<12?'infant':'child');
    const palsRateThreshold=palsAgeGroup?PEDIATRIC_PALS_TACHY_REFERENCE.ageGroups[palsAgeGroup].rateUsuallyAtLeast:null;
    const palsRateThresholdCandidate=d.hr!=null&&d.hr>0&&palsRateThreshold!=null&&d.hr>=palsRateThreshold;
    const palsRateCandidate=palsRateThresholdCandidate&&d.pulse==='present';
    if(d.hr==null||d.hr<=0)return {status:'unknown',tachyRateCandidate:palsRateCandidate,palsRateCandidate,palsRateThresholdCandidate,palsAgeGroup,palsRateThreshold,bradyRateCandidate:false,note:d.zeroQRSCount?'No ventricular rate is calculated from a zero QRS count.':'Enter valid R–R measurements or a positive 6-second QRS count.'};
    const ref=courseHRForAge(m);
    if(!ref)return {status:'unknown',tachyRateCandidate:palsRateCandidate,palsRateCandidate,palsRateThresholdCandidate,palsAgeGroup,palsRateThreshold,bradyRateCandidate:false,note:'No matching college awake/sleep age band is available; no resting-rate classification is assigned.'};
    const asleep=d.activity==='sleeping',bounds=asleep?ref.sleeping:ref.awake;
    const bradyRateCandidate=d.hr<bounds[0];
    if(['distressed','fever','exercise'].includes(d.activity))return {status:'contextual',bounds,group:ref.label,state:d.activity,tachyRateCandidate:palsRateCandidate,palsRateCandidate,palsRateThresholdCandidate,palsAgeGroup,palsRateThreshold,bradyRateCandidate,note:'Rate calculated. Fever, distress or exercise prevents a resting-rate label, but rhythm morphology and P–QRS features are still assessed. The separate AHA/AAP PALS 2025 rate screen is informational and is not a diagnosis.'};
    if(d.activity===''||d.activity==='unknown')return {status:'unknown',bounds,group:ref.label,state:'unknown',tachyRateCandidate:palsRateCandidate,palsRateCandidate,palsRateThresholdCandidate,palsAgeGroup,palsRateThreshold,bradyRateCandidate,note:'Activity state is unknown. Resting-rate classification is withheld; rhythm-feature assessment and the separate PALS 2025 rate screen remain available.'};
    const status=d.hr<bounds[0]?'slow':d.hr>bounds[1]?'fast':'within';
    return {status,bounds,group:ref.label,state:asleep?'sleeping':'awake',tachyRateCandidate:palsRateCandidate,palsRateCandidate,palsRateThresholdCandidate,palsAgeGroup,palsRateThreshold,bradyRateCandidate,note:'University of Tripoli course slide 35 · '+ref.label+' · '+(asleep?'sleeping':'awake')+' '+bounds[0]+'–'+bounds[1]+' bpm. Age-group mapping is Medara’s operational mapping because the slide does not print exact age boundaries.'};
  }
  function axisFromLeads(i,avf,iso){
    if(!i||!avf||i==='uncertain'||avf==='uncertain')return null;
    if(i==='isoelectric'&&['positive','negative'].includes(avf))return avf==='positive'?{label:'Approximately +90° (Lead I nearly isoelectric; aVF positive)',min:80,max:100,method:'isoelectric Lead I'}:{label:'Approximately −90° (Lead I nearly isoelectric; aVF negative)',min:-100,max:-80,method:'isoelectric Lead I'};
    if(avf==='isoelectric'&&['positive','negative'].includes(i))return {label:(i==='positive'?'Approximately 0°':'Approximately ±180°')+' (aVF nearly isoelectric; Lead I '+i+')',min:i==='positive'?-10:170,max:i==='positive'?10:190,method:'isoelectric aVF'};
    const quadrants={
      'positive|positive':{label:'Quadrant I · 0° to +90°',min:0,max:90},
      'positive|negative':{label:'Quadrant IV · 0° to −90°',min:-90,max:0},
      'negative|positive':{label:'Quadrant II · +90° to +180°',min:90,max:180},
      'negative|negative':{label:'Quadrant III · −90° to −180°',min:-180,max:-90}
    };
    const result=quadrants[i+'|'+avf]||null;
    return result?{...result,method:'Lead I + aVF polarity'+(iso&&iso!=='none'?' · most isoelectric lead '+iso:'')}:null;
  }
  function axisReference(m,days){if(m==null||days!=null&&days<7)return null;if(m<=1)return [30,180,'1 week–1 month'];if(m<=3)return [10,125,'1–3 months'];if(m<=36)return [10,110,'3 months–3 years'];return [20,120,'over 3 years'];}
  function makeList(items){return items.length?'<ul>'+items.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>':'<p class="pedi-empty">No additional pattern was established from the entered findings.</p>';}
  function section(title,body,accent=''){return '<section class="pedi-report-section '+accent+'"><h4>'+title+'</h4>'+body+'</section>';}
  function badge(text,tone='neutral'){return '<span class="pedi-badge pedi-badge-'+tone+'">'+esc(text)+'</span>';}

  function analyse(d){
    const obs=[],rhythmCandidates=[],differentials=[],safety=[],missing=[];
    const months=ageInMonths(d),days=d.ageUnit==='days'?d.age:(months==null?null:months*30.4375),upperQRS=qrsUpperLimit(months),courseQRSReference=collegeQRSReference(months);
    const rateInfo=rateComparison(d,months);d.rateStatus=rateInfo.status;
    const tachyRateCandidate=rateInfo.palsRateThresholdCandidate===true;
    const palsPulsePathwayApplicable=rateInfo.palsRateCandidate===true;
    const qrsAgeReferenceStatus=d.qrs==null||upperQRS==null?'not-assessed':d.qrs>upperQRS?'above-age-reference':'within-age-reference';
    const qrsAboveAgeReference=qrsAgeReferenceStatus==='above-age-reference';
    const qrsAboveCollegeReference=d.qrs!=null&&courseQRSReference!=null&&d.qrs>courseQRSReference.upperLimitMs;
    const qrsTachyClassification=(!tachyRateCandidate&&!['same-runs','varying-runs'].includes(d.wideRunPattern))?'not-applicable':d.qrs!=null&&Number.isFinite(d.qrs)&&d.qrs>0?(d.qrs<=PEDIATRIC_PALS_TACHY_REFERENCE.qrs.narrowUpperLimitMs?'narrow':'wide'):d.qrsWidthVisual==='narrow'?'narrow':d.qrsWidthVisual==='wide'?'wide':'indeterminate';
    const axisInfo=axisFromLeads(d.axisI,d.axisAVF,d.axisIso);d.axis=axisInfo;
    const axisRef=axisReference(months,days);
    const qtRR=d.qtRR;
    let calculatedQTc=null;
    if(d.qt!=null&&qtRR>0)calculatedQTc=d.qtcFormula==='fridericia'?d.qt/Math.cbrt(qtRR):d.qt/Math.sqrt(qtRR);
    const qtcMismatch=d.qtc!=null&&calculatedQTc!=null&&Math.abs(d.qtc-calculatedQTc)>1;
    const enteredQTc=qtcMismatch?null:(d.qtc!=null?d.qtc:calculatedQTc);
    const qtMethod=calculatedQTc!=null?(d.qtcFormula==='fridericia'?'Calculated Fridericia':'Calculated Bazett'):(d.qtc!=null?'Entered QTc · formula not independently verified':'Not calculated');
    const qtReferenceValue=!qtcMismatch&&d.qtcFormula==='bazett'&&calculatedQTc!=null?calculatedQTc:null;
    const manualQTcNeedsReview=d.qtc!=null&&calculatedQTc==null;
    if(d.age==null)missing.push('Exact age is not entered; age-dependent normal variants and limits cannot be selected.');
    if(d.p==='sinus')missing.push('P waves were described as sinus-compatible in Lead II only. Confirm positive P waves in II, III and aVF, an appropriate P-wave axis and a consistent P–QRS relationship before calling the rhythm sinus.');
    if(d.zeroQRSCount){obs.push('Zero QRS complexes were counted in the 6-second window. This is not a heart rate of 0 bpm and must not be interpreted as ordinary sinus bradycardia.');safety.push('No QRS complexes in the reported 6-second window: immediately verify the actual rhythm strip, recording leads, time window, pauses, artefact and possible ventricular standstill with a clinician.');missing.push('A valid ventricular rate cannot be calculated until the zero-QRS count and tracing have been rechecked.');}
    if(d.recording==='')missing.push('Recording type (12-lead or rhythm strip) is not selected.');
    if(d.speed==='')missing.push('Paper speed has not been confirmed.');
    if(d.gain==='')missing.push('Gain / calibration has not been confirmed.');
    if(d.quality==='')missing.push('Signal quality has not been assessed.');
    if(d.context.includes('none')&&d.context.length>1)obs.push('Context selection conflict: “No relevant context known” is selected together with other clinical context items.');
    if(d.symptoms.includes('asymptomatic')&&d.symptoms.length>1)obs.push('Symptom selection conflict: “No symptoms” is selected together with symptoms.');
    if(d.speed!==''&&d.speed!=='25'&&d.speed!=='50')obs.push('Recording speed is non-standard or unspecified; re-check all time measurements.');
    if(d.gain!==''&&d.gain!=='10')obs.push('Gain differs from the common 10 mm/mV setting; voltage criteria must be interpreted using the printed calibration.');
    if(d.leads==='uncertain'||d.leads==='incorrect')obs.push('Lead placement is not confirmed. Re-check electrode positions and consider repeating the ECG before accepting unusual axis, QRS or ST–T findings.');
    if(d.quality==='limited'||d.quality==='poor')obs.push('Signal quality limits interpretation. A repeat, technically adequate recording is recommended before firm conclusions.');
    if(d.recording==='rhythm'||d.recording==='single')missing.push('This is not a full 12-lead recording; axis, chamber voltage and regional ST–T interpretation are limited.');
    if(d.leads==='')missing.push('Lead placement verification was not recorded.');

    if(d.axis==null)missing.push('QRS axis is not assessed: record the net QRS direction in Lead I and aVF.');
    if(d.pr==null)missing.push('PR interval is not entered.');
    if(d.qrs==null)missing.push('QRS duration is not entered.');
    if(d.qt==null&&d.qtc==null)missing.push('QT interval is not entered.');
    if(d.qt!=null&&d.qtRR==null&&d.qtc==null)missing.push('QT is measured, but QTc is not calculated because the immediately preceding RR is unavailable. Enter that RR in small squares; the average rate is not substituted.');
    if(d.p==='')missing.push('P-wave appearance has not been observed on the tracing.');
    if(d.regularity==='')missing.push('Ventricular regularity is not established: choose the observed R–R spacing and use the matching rate method.');
    if(d.av===''&&['sinus','abnormal','multiple','flutter','retrograde'].includes(d.p))missing.push('P-wave appearance is recorded, but the P–QRS relationship has not been selected. Check the Lead II rhythm strip and record whether every visible P is conducted.');
    if(d.hr!=null)obs.push('Ventricular rate calculated automatically: '+d.hr+' bpm from '+d.hrSource+'. '+rateInfo.note);
    else missing.push(d.wideRunPattern==='varying-runs'?'No single overall ventricular rate was calculated because sinus beats, escape-appearing beats and separate wide-complex runs coexist. Use the source-reported component rates separately; do not average them into one HR.':'Heart Rate is not calculated: select regular spacing and enter one R–R interval, or select irregular / uncertain spacing and enter the 6-second QRS count in Lead II.');
    if(d.rr!=null)obs.push('R–R interval in Lead II: '+(d.rr*1000).toFixed(0)+' ms ('+d.rrSquares+' small squares). The learner selected regular spacing; this representative interval is used for HR and QTc. Confirm regularity across the full rhythm strip.');
    if(d.qtRR!=null)obs.push('RR used for QTc: '+d.qtRR.toFixed(3)+' s; source: '+(d.qtRRSource||'not recorded')+'.');
    if(d.prIntervals?.length>=2){const prSpread=Math.max(...d.prIntervals)-Math.min(...d.prIntervals);obs.push('PR sequence: '+d.prIntervals.join(', ')+' small squares; observed spread '+prSpread+' small squares ('+(d.msPerSmallSquare!=null?(prSpread*d.msPerSmallSquare).toFixed(0)+' ms':'time conversion unavailable')+'). Confirm the sequence against a longer rhythm strip.');}
    if(d.regularity==='regular')obs.push('Ventricular regularity: regular spacing was selected from visual review of the Lead II rhythm strip. The single interval is used as a representative value; verify across the full strip.');
    else if(d.regularity==='irregular')obs.push('Ventricular regularity: irregular / variable spacing was selected from visual review; the six-second QRS count in Lead II is used for rate.');
    if(d.p!=='')obs.push('P-wave appearance recorded as: '+({sinus:'sinus-compatible P-wave appearance in Lead II; confirm in multiple leads',abnormal:'visible P waves with different shape or direction',absent:'no separate P waves identified',retrograde:'wave after QRS suggesting retrograde atrial activation',flutter:'organised repeated flutter waves',fibrillatory:'irregular fibrillatory baseline without separate P waves',multiple:'more than one P-wave morphology',uncertain:'P waves could not be identified'}[d.p]||d.p)+'.');
    if(d.ppSquares!=null&&['sinus','abnormal','multiple'].includes(d.p))obs.push('Mean measured P–P interval: '+d.ppSquares.toFixed(1)+' small squares ('+(d.msPerSmallSquare!=null?(d.ppSquares*d.msPerSmallSquare).toFixed(0)+' ms':'paper speed not standardised')+'). '+(d.atrialRegularity==='regular'?'The measured P–P intervals are stable within the teaching tolerance.':d.atrialRegularity==='irregular'?'The P–P intervals vary beyond the teaching tolerance.':'Only one P–P interval was supplied, so atrial regularity is not established.'));
    if(d.atrialRate!=null)obs.push('Atrial Rate calculated separately: '+d.atrialRate+' bpm from '+d.atrialRateSource+'. Compare with Ventricular Rate; different rates can indicate AV dissociation or atrial tachyarrhythmia.');
    else if(d.p==='fibrillatory')obs.push('No distinct P waves are present in the reported fibrillatory baseline; a P–P atrial rate cannot be calculated.');
    else if(d.p==='absent'||d.p==='retrograde')obs.push('No separate antegrade P–P sequence was identified; the Atrial Rate is not calculated from this tracing description.');
    else if(d.p==='flutter')missing.push('Organised flutter waves are visible; count the atrial waves in a 6-second strip أ— 10 to estimate Atrial Rate.');
    else if(d.atrialRegularity==='irregular')missing.push('P–P intervals vary: count distinct P waves in a 6-second strip to estimate Atrial Rate.');
    if(d.av==='one')obs.push('P–QRS relationship: each observed P wave is followed by one QRS (1:1 conduction).');
    if(d.av==='variable')obs.push('P–QRS relationship: some P waves are not followed by QRS complexes. The exact block level/type requires a longer tracing and confirmation.');
    if(d.av==='atrial-more')obs.push('More atrial deflections than QRS complexes were observed; compare atrial and ventricular rates and confirm the sequence.');
    if(d.av==='dissociation')obs.push('P waves and QRS complexes were reported to occur independently; confirm AV dissociation across a sufficiently long rhythm strip.');
    if(d.prBehaviour==='constant')obs.push('PR measurements are stable across the measured conducted beats.');
    if(d.prBehaviour==='progressive')obs.push('PR measurements lengthen beat by beat before a non-conducted P wave; this pattern supports Mobitz I and needs rhythm-strip confirmation.');
    if(d.prBehaviour==='fixed-drop')obs.push('Conducted PR measurements are stable while some P waves are not followed by QRS complexes; this may support a fixed-ratio AV conduction pattern.');
    if(d.prBehaviour==='variable')obs.push('PR measurements vary; inspect the full sequence and ensure each P wave is matched to the correct following QRS.');
    if(d.ectopy==='pac')obs.push('An early beat with a preceding P wave is reported; this supports a possible premature atrial beat (PAC), not a definitive classification.');
    if(d.ectopy==='pvc')obs.push('An early beat without a visible preceding P wave and with a different/wider QRS is reported; this supports a possible PVC. Confirm morphology and compensatory pause.');
    if(d.ectopy==='uncertain')obs.push('Ectopic activity could not be classified from the observations entered; do not assume that no ectopy is present.');
    if(d.rateStatus==='unknown'&&d.hr!=null)missing.push('Select whether the child was awake at rest or asleep to apply the correct college heart-rate column.');
    if(d.qrs==null&&tachyRateCandidate&&!['narrow','wide'].includes(d.qrsWidthVisual))missing.push('QRS width is not measured or visually classified. This is the key missing ECG feature for separating a narrow-complex SVT pattern from a wide-complex tachycardia.');
    if(d.pr!=null&&d.hr==null)missing.push('PR is measured, but an age/rate-specific PR comparison needs a calculated heart rate.');
    if(d.qtRisk==='drug'||d.qtRisk==='electrolyte'||d.qtRisk==='family'||d.qtRisk==='multiple')obs.push('Additional QT / repolarisation risk was selected: '+d.qtRisk+'. Review medicines, electrolytes and family history alongside manual QTc measurement.');
    if(d.qtRisk==='family'||d.qtRisk==='multiple')safety.push('A family history or multiple long-QT risk factors was selected; do not rely on a single apparently normal ECG to exclude inherited arrhythmia.')
    if(d.axis){obs.push('QRS axis estimated from limb-lead polarity: '+d.axis.label+'. This is a quadrant / approximate estimate, not a measured degree value.');if(axisRef){const overlaps=Math.max(d.axis.min,axisRef[0])<=Math.min(d.axis.max,axisRef[1]);obs.push('RCH age reference for '+axisRef[2]+' is '+axisRef[0]+'° to +'+axisRef[1]+'°. '+(overlaps?'The estimated quadrant overlaps the age reference; refine with the most isoelectric limb lead before calling the axis normal.':'The estimated quadrant does not overlap the selected age reference; verify lead placement and re-check all limb leads.'));}else obs.push('No neonatal axis range is assigned here for the first 7 days; consult the neonatal reference.');}
    if(d.qrs!=null)obs.push('QRS duration measured in Lead II: '+d.qrs+' ms. College lecture 2026 slide 48 general range: 60–100 ms (1.5–2.5 small squares).');
    if(d.qrs!=null&&courseQRSReference){obs.push('University of Tripoli ECG 5th Year 2026, slide 48 — '+courseQRSReference.ageBand+': mean QRS '+courseQRSReference.meanMs+' ms; upper limit '+courseQRSReference.upperLimitMs+' ms. This is the primary course comparison.');if(qrsAboveCollegeReference)obs.push('Measured QRS is above the College 2026 age-band upper limit; verify global QRS onset/end, calibration and all available leads.');else obs.push('Measured QRS does not exceed the College 2026 age-band upper limit.');}
    if(d.qrs!=null&&upperQRS!=null){obs.push('RCH supplemental age-specific 98th-percentile upper reference: '+upperQRS+' ms.');if(qrsAboveAgeReference)obs.push('QRS duration is above the RCH age-specific population reference. This is supplemental to the course table and is not the PALS tachycardia cut-off.');}
    if(qrsAboveCollegeReference&&d.msPerSmallSquare!=null&&(d.qrs-courseQRSReference.upperLimitMs)<=d.msPerSmallSquare)obs.push('Borderline: the QRS exceeds the age-band limit by no more than one small square ('+d.msPerSmallSquare+' ms), which is within normal reading error. Re-measure, preferably at 50 mm/s, before calling the QRS prolonged.');
    if(d.qt!=null)obs.push('QT interval measured in Lead '+(d.qtLead||'II')+', from QRS onset to the end of the T wave: '+d.qt+' ms.');
    if(d.stDeviationMm!=null)obs.push('Maximum ST deviation magnitude recorded: '+d.stDeviationMm+' mm in '+(d.stLeads||'an unspecified lead')+'. Compare with the TP baseline and the selected ST direction.');
    if(d.pulse==='absent')safety.push('No pulse is reported. The PALS tachyarrhythmia-with-a-pulse pathway is not applicable; activate the pediatric cardiac-arrest response and follow the current local resuscitation algorithm.');
    // Pulse status is deliberately not a prerequisite for ECG rhythm classification.
    if(rateInfo.palsRateThresholdCandidate){
      obs.push('PALS 2025 rate screen: '+d.hr+' bpm meets the age-group comparator ('+(rateInfo.palsAgeGroup==='infant'?'infants ≥220 bpm':'children ≥180 bpm')+'). Rate alone is not a rhythm diagnosis.');
      if(d.pulse==='unknown'||d.pulse==='')missing.push('PALS pulse status is unknown; confirm pulse before selecting a tachycardia-with-a-pulse clinical branch.');
      if(d.pulse==='present'&&d.state==='stable')obs.push('No cardiopulmonary compromise is reported. The stable with-pulse clinical branch is documented separately from the ECG rhythm impression.');
      else if(d.pulse==='present'&&d.state==='compromise')safety.push('Cardiopulmonary compromise is reported in a rate-screen-positive child. Immediate clinician-led assessment under the current local pediatric resuscitation pathway is required.');
      else if(d.pulse==='present')missing.push('The PALS clinical branch cannot be selected until cardiopulmonary state is assessed.');
    }
    if(tachyRateCandidate)obs.push('QRS width category for rhythm differentiation: '+qrsTachyClassification+'. A measured duration takes priority; otherwise the visual narrow / wide assessment is used.');
    if(palsPulsePathwayApplicable)obs.push('The PALS tachycardia-with-a-pulse clinical pathway is applicable because pulse presence was explicitly recorded; it is separate from the ECG-only rhythm impression.');
    else if(d.qrs!=null&&upperQRS==null)obs.push('QRS duration: '+d.qrs+' ms; age-specific comparison unavailable because age was not entered.');
    const prRef=prReference(months,d.hr),prLower=prRef?.cell?.[0]??null,prUpper=prRef?.cell?.[1]??null,prOutsideCollegeRange=d.pr!=null&&(d.pr<120||d.pr>200);
    if(d.pr!=null){obs.push('PR interval measured in Lead I from P-wave onset to QRS onset: '+d.pr+' ms ('+d.prSquares+' small squares). College lecture 2026 slide 46 general range: 120–200 ms (3–5 small squares; not age-stratified).'+(prRef?' RCH supplemental age/rate reference: '+(prUpper==null?'no upper-limit value published in this cell.':'upper limit '+prUpper+' ms for HR band '+prRef.band+'.'):' No RCH age/rate-specific PR reference is available from the entered information.'));if(prOutsideCollegeRange)obs.push('Measured PR is outside the College 2026 general interval (120–200 ms); verify the landmarks and compare with the age/rate-specific supplement.');if(prUpper!=null&&d.pr>prUpper){if(prOutsideCollegeRange){obs.push('Measured PR is also above the RCH supplemental upper limit for this age and heart-rate band; review conduction and confirm the full rhythm sequence.');if(d.av==='one')differentials.push('Possible first-degree AV block if every P wave conducts with a prolonged PR for age and rate.','Vagal tone, medication effect or measurement error — correlate with state and repeat measurement.');}else{obs.push('Measured PR exceeds the RCH supplemental age/rate upper limit but remains within the College lecture general interval. Keep the two source comparisons separate; this single value does not establish AV block.');}}}
    if(d.qtc!=null&&calculatedQTc!=null&&qtcMismatch)obs.push('QTc discrepancy: manually entered '+Math.round(d.qtc)+' ms versus calculated '+Math.round(calculatedQTc)+' ms using '+(d.qtcFormula==='fridericia'?'Fridericia':'Bazett')+'. Both values are retained; verify QT endpoint, the exact preceding RR, lead and formula before applying a reference threshold.');
    if(manualQTcNeedsReview)obs.push('A QTc value was entered manually but cannot be independently recalculated from the current QT and preceding RR fields. Keep it as an unverified entered value; do not use it alone to apply a reference threshold.');
    if(enteredQTc!=null)obs.push('QTc: '+Math.round(enteredQTc)+' ms ('+qtMethod+'). Compare with age, rate, measurement lead and clinical risk; automated QTc is not definitive.');
    if(d.ectopy&&d.ectopy!=='none'&&d.ectopy!=='uncertain')obs.push('Ectopy: '+d.ectopy.replace(/-/g,' ')+'.');

    if(d.wideRunPattern==='varying-runs'&&d.qrsWidthVisual==='wide'){
      rhythmCandidates.push(['Runs of wide-complex tachycardia with changing QRS morphology — concerning for non-sustained ventricular tachycardia (NSVT)','The tracing is described as an irregular wide-QRS rhythm with repeated runs of consecutive complexes that have differing QRS morphologies. This pattern is more concerning for ventricular tachycardia than for isolated PVCs or one fixed aberrant-conduction morphology. The source tracing describes brief runs at 171–220 bpm, alongside sinus beats at 167 bpm and occasional suspected junctional / ventricular escape beats. Confirm run duration and morphology on the full recording; this is an ECG-pattern impression, not proof of the underlying cause.']);
      differentials.push('Supraventricular tachycardia with aberrant conduction — usually retains a consistent bundle-branch QRS morphology during a run; compare each morphology with baseline sinus beats and inspect for atrial activity.','Frequent multifocal ventricular ectopy / couplets — individual premature ventricular beats can have different shapes, but do not form sustained consecutive tachycardia runs. Confirm the number of consecutive ventricular beats and run duration.','Junctional or ventricular escape beats — typically isolated or slower rescue beats rather than repeated rapid runs; assess timing relative to sinus beats.','Motion / electrode artefact — exclude by confirming that the changing complexes are reproducible across simultaneous leads and are not accompanied by loss of signal in other channels.');
      obs.push('Ventricular rhythm pattern entered: repeated runs of consecutive wide QRS complexes with differing morphologies. The source caption describes likely non-sustained VT at 171–220 bpm.');
    } else if(d.wideRunPattern==='same-runs'&&d.qrsWidthVisual==='wide'){
      rhythmCandidates.push(['Runs of wide-complex tachycardia — ventricular tachycardia versus SVT with aberrancy','Consecutive wide complexes are reported. A stable morphology may represent monomorphic VT or SVT with aberrant conduction; compare with baseline QRS, atrial activity, capture / fusion beats and all available leads.']);
      differentials.push('Monomorphic ventricular tachycardia.','Supraventricular tachycardia with fixed bundle-branch aberrancy.','Ventricular pacing or another wide-complex rhythm if pacing spikes / device history are present.');
    }
    if(d.p==='fibrillatory'&&d.regularity==='irregular'){rhythmCandidates.push(['Atrial fibrillation pattern','A fibrillatory baseline with an irregular ventricular response supports an AF pattern. Confirm on a sufficiently long strip and exclude artefact.']);differentials.push('Atrial flutter with variable AV conduction — look for organised atrial activity between QRS complexes.');}
    if(d.p==='flutter'){rhythmCandidates.push(['Organised atrial flutter-like activity','Repeated organised flutter waves support an atrial tachyarrhythmia. Confirm atrial cycle length and ventricular response on a long rhythm strip.']);differentials.push('Focal atrial tachycardia with AV block — compare atrial morphology and cycle length.');}
    if(d.av==='atrial-more'){rhythmCandidates.push(['Atrial activity exceeds ventricular activation','More atrial deflections than QRS complexes are reported. Consider AV conduction block or an atrial tachyarrhythmia; use P–P / atrial rate and PR behaviour to refine the pattern.']);differentials.push('Atrial flutter with variable or fixed AV conduction.','Second-degree or high-grade AV block — confirm which P waves fail to conduct.');}
    if(d.p==='multiple'&&['irregular','regularly-irregular'].includes(d.regularity)){rhythmCandidates.push(['Multifocal atrial tachycardia pattern','Multiple distinct P-wave morphologies with an irregular ventricular rhythm support MAT; confirm at least three distinct P morphologies on the tracing.']);differentials.push('Atrial fibrillation — consider only if discrete P waves are genuinely absent.');}
    const sinusOneToOne=d.p==='sinus'&&d.av==='one';
    if(tachyRateCandidate&&qrsTachyClassification==='wide'){
      if(sinusOneToOne){
        obs.push('PALS 2025 QRS category: wide (>90 ms). Sinus-compatible P appearance and a reported 1:1 P–QRS relationship do not prove the mechanism and do not justify labelling VT from QRS width alone. Verify P-wave axis in multiple leads, RR variability, baseline ECG, bundle-branch morphology, pre-excitation and the original tracing.');
        differentials.push('Sinus-compatible tachycardia with pre-existing or rate-related bundle-branch / intraventricular conduction delay.','SVT with aberrant conduction or pre-excitation — compare with the baseline ECG and seek expert review.');
        safety.push('A rate-screen-positive wide-QRS rhythm requires prompt senior ECG review. The PALS algorithm distinguishes possible VT from SVT with aberrancy according to clinical compromise; this interface does not record pulse or all required clinical variables.');
      } else {
        rhythmCandidates.push(['Wide-complex tachyarrhythmia — possible VT or SVT with aberrancy','The entered rate meets the age-group PALS 2025 screen and QRS is >90 ms. The algorithm lists possible ventricular tachycardia or SVT with aberrancy depending on cardiopulmonary compromise. The current fields do not establish pulse status or the complete haemodynamic pathway; confirm these clinically and inspect morphology and the baseline ECG.']);
        differentials.push('Ventricular tachycardia.','SVT with aberrant conduction.','Pre-excited tachycardia or baseline bundle-branch / intraventricular conduction abnormality.');
        safety.push('A possible wide-complex tachyarrhythmia in a child requires urgent senior / pediatric cardiology assessment. Do not infer a definitive VT diagnosis or treatment from this educational report.');
      }
    } else if(tachyRateCandidate&&qrsTachyClassification==='indeterminate'){
      if((d.p==='absent'||d.p==='retrograde')&&d.regularity==='regular'){
        rhythmCandidates.push(['Very rapid regular tachycardia without visible antegrade P waves — SVT is the leading ECG possibility; QRS width unclassified','The infant heart rate is markedly above the usual tachycardia comparator, the ventricular rhythm is regular, and separate antegrade P waves are not identified. Together these features support an SVT-pattern rhythm. However, QRS duration / width has not been established, so this cannot yet be called narrow-complex SVT; inspect QRS width across the full 12-lead tracing and exclude a wide-complex tachycardia before assigning the mechanism.']);
        differentials.push('Atrial flutter — inspect II, III and aVF for continuous saw-tooth atrial activity; atrial activity may continue faster than the ventricular response with 2:1 or variable AV conduction.','Focal atrial tachycardia — look for abnormal P waves preceding QRS complexes, a distinct P-wave axis, or cycle-length variability / warm-up and cool-down.','Junctional ectopic tachycardia (JET) — look for retrograde or inverted P waves, AV dissociation and cycle-length variability; post-operative context may support it but is not required for ECG classification.','Wide-complex tachycardia including ventricular tachycardia or SVT with aberrancy — cannot be excluded until QRS width is checked.');
      } else {
        rhythmCandidates.push(['Rapid rhythm — tachyarrhythmia pattern detected; mechanism not yet classified','The ventricular rate meets the age-group tachycardia screen, but the ECG descriptors entered do not establish a specific mechanism. QRS width, P-wave timing / morphology and regularity are the key discriminators.']);
      }
      missing.push('QRS width remains unclassified. Measure QRS onset to end or select the visual narrow / wide appearance from the original 12-lead tracing.');
    } else if(tachyRateCandidate&&qrsTachyClassification==='narrow'&&(d.p==='absent'||d.p==='retrograde')&&d.regularity==='regular'&&d.onset==='sudden'){
      rhythmCandidates.push([days!=null&&days<30?'Re-entry SVT pattern (supraventricular tachycardia; AVRT is the leading mechanism in neonates)':'Re-entry SVT pattern (supraventricular tachycardia; AVRT / AVNRT)','A markedly rapid, regular narrow-complex rhythm with absent or retrograde P waves supports re-entry SVT. In neonates and young infants, AVRT is the more typical re-entry mechanism; abrupt onset / offset and a short-RP or retrograde atrial signal strengthen this pattern. Confirm the full rhythm strip and check for pre-excitation on the baseline ECG.']);
      differentials.push('Focal atrial tachycardia — consider if atrial activity is abnormal or the rhythm behaves more gradually.','JET — consider particularly after cardiac surgery, with gradual acceleration or AV dissociation.');
    } else if(tachyRateCandidate&&qrsTachyClassification==='narrow'&&(d.p==='absent'||d.p==='retrograde')){
      rhythmCandidates.push([days!=null&&days<365?'Regular narrow-complex SVT pattern — re-entry likely; AVRT is favoured in infancy':'Regular narrow-complex SVT pattern — re-entry is likely','The rate is markedly above the age-group tachycardia comparator, the QRS is narrow, the rhythm is regular and separate antegrade P waves are absent or retrograde. This combination strongly supports SVT, with a re-entry mechanism favoured. In neonates and infants, AVRT is more typical than AVNRT. Abrupt onset / offset and a short-RP or retrograde P signal would strengthen the mechanism assignment; without these, focal atrial tachycardia remains an alternative.']);
      differentials.push('Atrial flutter — look for saw-tooth F waves in II, III and aVF and an atrial rate faster than the ventricular rate, often with 2:1 or variable AV conduction.','Focal atrial tachycardia — look for abnormal P-wave morphology / axis before QRS and possible warm-up, cool-down or cycle-length variability.','Junctional ectopic tachycardia (JET) — look for AV dissociation, retrograde / inverted P waves or cycle-length variability; postoperative context can support this mechanism.');
    }
    if(d.p==='sinus'&&d.av==='one'&&tachyRateCandidate){
      rhythmCandidates.push(['Sinus-compatible tachycardia observation','The P-wave appearance in Lead II is sinus-compatible with a reported 1:1 P–QRS relationship, but the rate meets the PALS age-group comparator. Verify P-wave polarity in II, III and aVF, beat-to-beat RR variability, onset and clinical context before assigning a rhythm.']);
      differentials.push('Sinus tachycardia due to fever, distress, pain, hypovolaemia or other physiological stress.','Re-entry SVT if the rhythm is fixed, abrupt and P waves were misidentified.');
    }
    // Baseline sinus rhythm must be reportable even when the rate does not meet a tachycardia / bradycardia threshold.
    // This is an ECG rhythm impression, not a claim that the entire tracing is normal.
    const narrowQRSObserved=d.qrsWidthVisual==='narrow'||(d.qrs!=null&&upperQRS!=null&&d.qrs<=upperQRS);
    if(sinusOneToOne&&d.regularity==='regular'&&narrowQRSObserved&&d.wideRunPattern==='isolated'&&!tachyRateCandidate&&!rhythmCandidates.length&&d.rateStatus!=='slow'){
      if(d.rateStatus==='fast'){
        rhythmCandidates.push(['Sinus tachycardia pattern — regular narrow QRS with 1:1 AV conduction','Sinus-compatible P waves in Lead II with reported 1:1 conduction, regular R–R spacing and narrow QRS support a sinus tachycardia pattern. The rate is above the selected age / state reference. Assess temperature, distress, pain, hydration, oxygenation and activity; verify P-wave axis in II, III and aVF and compare with the full tracing.']);
      }else{
        rhythmCandidates.push(['Regular sinus rhythm pattern — narrow QRS with 1:1 AV conduction','The entered findings support a regular sinus rhythm pattern: sinus-compatible P waves in Lead II, one reported QRS after each P wave, regular R–R spacing and narrow QRS complexes. The calculated rate is '+(d.hr==null?'not available':d.hr+' bpm')+'. '+(d.rateStatus==='unknown'?'Because activity state is unknown, this rate is not labelled normal or abnormal for rest. ':'Because the rate is assessed against the selected age / state reference, interpret it in that context. ')+'This identifies the rhythm only; separate morphology or ST–T findings must be assessed independently. Confirm P-wave polarity across II, III and aVF and measure PR on the original tracing.']);
      }
      differentials.push('Physiological sinus-rate variation or sinus tachycardia — consider with activity, fever, distress, pain, dehydration or hypoxia if the rate is elevated for age and state.','Focal atrial tachycardia — consider only if P-wave axis / morphology is genuinely non-sinus or the rhythm shows warm-up / cool-down; verify on the full rhythm strip.');
    }
    if(tachyRateCandidate&&d.p==='abnormal'&&d.regularity==='regular'){
      rhythmCandidates.push(['Focal atrial tachycardia is possible','Abnormal non-sinus P-wave morphology with a regular rate-screen-positive rhythm suggests an atrial focus; compare P-wave shape and atrial cycle length.']);
      differentials.push('Sinus tachycardia — if P-wave morphology is actually sinus and varies with clinical state.','Re-entry SVT — especially with abrupt onset and hidden / retrograde P waves.');
    }    if(d.av==='dissociation'||d.av==='complete'){rhythmCandidates.push(['AV dissociation / complete AV block pattern requires confirmation','Independent atrial and ventricular activity is reported. Confirm that P waves are truly independent and identify whether any atrial impulses conduct.']);differentials.push('Complete AV block — if no atrial impulses conduct and an escape rhythm is present.','Isorhythmic AV dissociation or ventricular rhythm — consider when capture / fusion or changing relationships occur.','Ventricular tachycardia — if the ventricular rate is fast and QRS complexes are wide.');}
    if(d.av==='twoone'){rhythmCandidates.push(['2:1 AV conduction pattern','Every second atrial impulse is reported as non-conducted. A 2:1 pattern alone cannot reliably be labelled Mobitz I or Mobitz II.']);differentials.push('Mobitz I physiology.','Mobitz II / infranodal disease, especially with a wide QRS.','Blocked premature atrial beats — inspect timing and P-wave morphology.');}
    if(d.av==='highgrade'){rhythmCandidates.push(['Possible high-grade AV block observation','Several consecutive P waves are reported as non-conducted. Establish whether any atrial impulses still reach the ventricles and exclude blocked atrial ectopy on a longer tracing.']);differentials.push('Advanced second-degree AV block.','Complete AV block if no atrial impulses conduct at all.','Blocked atrial ectopy — exclude premature P waves.');safety.push('A possible high-grade AV block observation requires urgent senior / pediatric cardiology review; confirm the tracing and clinical state.');}
    if(d.av==='twoone')safety.push('A 2:1 AV conduction observation requires clinical review and further rhythm-strip assessment; do not infer Mobitz I or Mobitz II from the ratio alone.');
    if(d.av==='dissociation'||d.av==='complete')safety.push('Possible AV dissociation / complete AV block requires urgent senior clinical review and confirmation on a sufficiently long rhythm strip.');
    if(['twoone','highgrade','complete','dissociation'].includes(d.av)&&d.p!=='sinus'&&d.p!=='abnormal')obs.push('Conduction block selection needs confirmation that atrial P waves are clearly identified and are not premature or artefactual.');
    if(d.rateStatus==='slow'&&d.p==='sinus'&&d.av==='one'){rhythmCandidates.push(['Sinus bradycardia pattern','Sinus P waves with 1:1 conduction and a rate below the selected age / state reference support sinus bradycardia. Assess sleep, athletic conditioning, medication, hypoxia and perfusion.']);differentials.push('Physiological sleep / high-vagal-tone slowing — if the child is well and the rate is appropriate for state.','Sinus node dysfunction — consider with symptoms, pauses or chronotropic incompetence, not from rate alone.');}
    if(d.prBehaviour==='progressive'&&d.p==='sinus'){rhythmCandidates.push(['Second-degree AV block · Mobitz I pattern','Progressive PR lengthening before a non-conducted P wave is characteristic. Confirm several consecutive cycles.']);differentials.push('Blocked premature atrial beat — inspect the timing and shape of the non-conducted P wave.');}
    if(d.prBehaviour==='fixed-drop'&&d.p==='sinus'&&d.av!=='twoone'&&d.av!=='highgrade'&&d.av!=='complete'){rhythmCandidates.push(['Second-degree AV block · Mobitz II pattern may be present','Fixed conducted PR intervals with intermittent non-conducted P waves support Mobitz II, but verify atrial timing and exclude 2:1 block or blocked ectopy.']);differentials.push('High-grade AV block — if multiple consecutive P waves fail to conduct.','2:1 AV conduction — cannot be labelled Mobitz I or II from the 2:1 pattern alone.');}
    if(d.p==='sinus'&&d.av==='one'&&(d.prBehaviour==='prolonged-one'||(prUpper!=null&&d.pr!=null&&d.pr>prUpper))){obs.push('First-degree AV block pattern is possible if every atrial impulse conducts with a prolonged PR for age and rate.');differentials.push('Age- or rate-related PR variation and vagal / medication effects — compare with pediatric reference values.');}

    if(d.prBehaviour==='short'||d.special==='wpw'||d.qrsMorph==='delta'){
      if(d.special==='wpw'||d.qrsMorph==='delta'){obs.push('Ventricular pre-excitation / WPW pattern is suspected when a PR interval short for age is accompanied by a delta wave and widened QRS.');differentials.push('Other causes of short PR or altered initial QRS activation — confirm delta-wave morphology and age/rate reference.');safety.push('Pre-excitation with palpitations or syncope requires specialist review; an irregular wide-complex tachycardia is a high-risk presentation.');}
      else obs.push('Short PR is recorded. Check for a delta wave and pre-excitation; short PR alone does not establish WPW.');
    }
    if(d.special==='brugada1'||d.special==='brugada2'||d.st==='coved'){obs.push('Brugada-type right-precordial ST morphology is reported. Confirm lead placement (including high right-precordial leads when indicated), morphology and clinical / family history.');differentials.push('Early repolarisation or other right-precordial ST patterns — specialist ECG review is required.');safety.push('A suspected Brugada pattern, especially with syncope or family history of sudden death, warrants urgent specialist assessment.');}
    if(qtReferenceValue!=null&&qtReferenceValue>450){obs.push('Calculated / entered QTc is above the general course reference of usually <450 ms. Re-measure manually, verify the end of T wave and correction formula, and review medication, potassium, magnesium, calcium and clinical context; this value alone does not diagnose long-QT syndrome.');differentials.push('Congenital long-QT syndrome, acquired drug / electrolyte effect, and rate-correction or measurement error.');if(d.symptoms.includes('syncope')||d.context.includes('family-sudden')||d.context.includes('family-arrhythmia'))safety.push('QTc above the general course reference together with syncope or relevant family history requires senior and pediatric cardiology review.');}
    if(qtReferenceValue!=null&&qtReferenceValue>500)safety.push('Calculated QTc is above 500 ms, a commonly used high-risk threshold (confirm the exact cut-off with your course source). Request urgent senior / pediatric cardiology review, repeat the ECG with a manual QT measurement, and check potassium, magnesium, calcium and QT-prolonging medicines. Do not rely on this educational report alone.');
    if(qtReferenceValue!=null&&qtReferenceValue>450&&d.hr!=null&&d.hr>=100)obs.push('Bazett correction over-corrects at fast heart rates, which are common in infants and young children; re-measure manually, or compare with Fridericia, before calling a borderline QTc prolonged.');
    // REP-10 (short QTc) remains THRESHOLD_PENDING in the pattern catalogue; no numerical short-QTc rule is activated here.
    if(d.pMorph==='tall'){obs.push('Tall / peaked P waves may indicate right atrial enlargement (P pulmonale); verify amplitude, lead placement and age.');differentials.push('Right atrial enlargement / right-sided pressure or volume load; a prominent P wave alone is not definitive.');}
    if(d.pMorph==='broad'){obs.push('Broad / notched P waves may indicate left atrial enlargement (P mitrale); verify duration and lead morphology.');differentials.push('Left atrial enlargement or altered atrial conduction; confirm with clinical imaging when indicated.');}
    if(d.qrsMorph==='rbbb'){obs.push('RBBB morphology selected. Confirm the age-appropriate QRS duration and typical V1 / V6 pattern; incomplete patterns may be normal variants.');differentials.push('Right ventricular load, congenital heart disease or post-operative change — correlate with history.');}
    if(d.qrsMorph==='lbbb'){obs.push('LBBB morphology selected. Confirm full morphology in V1 and lateral leads; in children this is uncommon without structural or post-operative context.');differentials.push('Ventricular pacing or non-specific intraventricular conduction delay.');safety.push('New LBBB or unexplained wide QRS in a child needs senior review.');}
    if(d.qrsMorph==='ivcd')obs.push('Non-specific intraventricular conduction delay is selected. Recheck QRS duration for age, morphology across all leads, previous ECG and structural / post-operative history.');
    if(d.qrsMorph==='low'||d.voltage==='low') {obs.push('Low QRS voltage is reported. Verify gain, lead contact and placement; consider pericardial effusion, myocarditis, hypothyroidism or other clinical causes where appropriate.');differentials.push('Technical attenuation / poor electrode contact — confirm recording quality before a clinical explanation.');}
    if(d.qrsMorph==='high')obs.push('High QRS voltage is reported. Compare each lead with age-specific voltage tables; isolated high precordial voltage is common in children and does not establish LVH or RVH.');
    if(d.qrsMorph==='epsilon') {obs.push('Epsilon wave / terminal activation delay is reported. Confirm the morphology carefully and review right-precordial leads with an experienced clinician.');differentials.push('Other terminal QRS notching, artefact or conduction delay — exclude technical mimics.');safety.push('A suspected epsilon wave with ventricular arrhythmia or syncope requires specialist assessment.');}
    if(d.qrsMorph==='paced'||d.special==='paced'||d.device==='paced')obs.push('Paced rhythm is reported. Assess pacing spikes, capture, sensing, pacing mode, underlying rhythm and expected paced QRS morphology.')
    if(d.special==='preexcitation'&&d.special!=='wpw')obs.push('Pre-excitation is suspected but not fully characterised. Review PR interval, delta-wave morphology, QRS width and prior ECGs.')
    if(d.rProgression==='poor'||d.rProgression==='reverse') {obs.push('Abnormal R-wave progression is reported. Recheck V1–V6 placement and compare with previous tracings before inferring infarction, hypertrophy or other pathology.');differentials.push('Precordial lead misplacement / rotation, RVH, LVH, conduction abnormality or prior myocardial injury depending on age and context.');}
    if(d.special==='av-block'&&d.av==='')missing.push('An AV block pattern was selected but the P–QRS relationship was not described. Map every P wave to the next QRS before assigning a block subtype.');
    if(d.qwaves==='deep'||d.qwaves==='v1'||d.qwaves==='lateral-absent'){obs.push('Q-wave morphology is flagged as abnormal. Verify width, depth, lead distribution and age; deep / wide pathological Q waves can occur with ventricular hypertrophy, cardiomyopathy, infarction or fibrosis.');differentials.push('Hypertrophic cardiomyopathy or ventricular hypertrophy pattern, depending on distribution and associated voltage / ST–T findings.');}
    if(['rvh','lvh','both'].includes(d.voltage)){obs.push(({rvh:'The entered chest-lead measurements show a right-sided high-voltage pattern.',lvh:'The entered chest-lead measurements show a left-sided high-voltage pattern.',both:'The entered chest-lead measurements show high-voltage clues in both right and left chest leads.'})[d.voltage]+' This is a voltage pattern, not a diagnosis of ventricular hypertrophy. Integrate age-adjusted voltages with axis, R/S ratios, Q waves, T-wave axis, clinical history and (when indicated) echocardiography.');differentials.push('Normal age-related right ventricular dominance / high precordial voltage — especially in younger children.','Conduction abnormality or lead misplacement that alters voltage / QRS axis.');}
    else if(d.voltage==='borderline')obs.push('Borderline voltage alone is not sufficient for a diagnosis of ventricular hypertrophy; mild precordial voltage elevation is common in healthy children.');
    if(d.st==='diffuse'){obs.push('Widespread ST elevation with possible PR depression may fit an acute pericarditis pattern; check lead distribution, reciprocal changes and symptoms.');differentials.push('Myocarditis / myopericarditis, early repolarisation or other diffuse ST-change patterns.');safety.push('Chest pain, fever, troponin elevation or haemodynamic compromise requires clinical assessment; ECG alone does not establish pericarditis.');}
    if(['regional-up','regional-down','horizontal'].includes(d.st)){obs.push('Regional ST deviation is reported in '+(d.stLeads||'unspecified leads')+'. Verify contiguous lead distribution, reciprocal changes, symptoms and previous ECG.');differentials.push('Myocarditis / myopericarditis, pericarditis, coronary abnormality or ischaemic injury pattern depending on age and clinical presentation.');safety.push('New regional ST elevation / depression or reciprocal change with symptoms requires urgent senior assessment.');}
    if(d.st==='early'){obs.push('Concave ST elevation with an upright T wave may represent benign early repolarisation, particularly in adolescents; confirm distribution and absence of concerning symptoms.');differentials.push('Pericarditis or myocardial injury if symptoms, PR changes, reciprocal changes or dynamic evolution are present.');}
    if(d.t==='juvenile')obs.push('Juvenile T-wave inversion in V1–V3 can be a normal age-related pattern; the child’s age and lead distribution must be checked.');
    if(d.t==='upright-v1'){if(days!=null&&days<=3)obs.push('If this finding is in V1, an upright T wave may be a normal neonatal variant during the first 2–3 days according to RCH. Confirm exact age in days and lead placement; do not label it abnormal from polarity alone.');else if(days!=null&&days<=7){obs.push('If this finding is in V1 during days 4–7, the course lecture and RCH descriptions differ in the timing of neonatal T-wave transition. Do not classify automatically; verify the original lecture and seek clinical review.');missing.push('Neonatal V1 T-wave polarity in the first week requires source reconciliation (University course slide 50 vs RCH) and exact tracing review.');}else if(days!=null)obs.push('If this finding is in V1 after the first week, compare with age- and lead-specific morphology; confirm lead placement and the full right-precordial pattern before interpretation.');else missing.push('T-wave polarity in V1 requires exact neonatal age in days; no neonatal timing assumption is made.');}
    if(d.t==='inversion'){if(days!=null&&days<=7)obs.push('T-wave inversion during the first neonatal week may relate to the normal transitional pattern, depending on lead and exact day. Course and RCH timing need verification; review the original ECG rather than classifying automatically.');else{obs.push('T-wave inversion is reported. Check age, exact lead distribution, lead placement, V5–V6, QRS voltage and clinical context.');differentials.push('RVH / LVH strain, ischaemia, myocarditis, pulmonary disease or a normal developmental variant depending on age and distribution.');}}
    if(d.t==='peaked'){obs.push('Tall peaked T waves may occur with hyperkalaemia, but are not diagnostic; correlate urgently with serum potassium and QRS / P-wave changes.');differentials.push('Early repolarisation, LVH or other repolarisation variants.');}
    if(d.t==='flat'){obs.push('Flat / low-amplitude T waves are non-specific and can occur with electrolyte disturbance, medication or myocardial disease.');differentials.push('Hypokalaemia, hypocalcaemia, medication effect, myocarditis or normal neonatal variant.');}
    if(d.u==='present')obs.push('Prominent U waves are reported; consider slow rates, hypokalaemia and medication / electrolyte context.');
    if(d.metabolic==='hyperk'){obs.push('Hyperkalaemia-type ECG changes selected: look for peaked T waves, PR prolongation, P-wave flattening / loss and QRS widening. ECG severity does not reliably quantify serum potassium.');safety.push('Suspected significant hyperkalaemia requires urgent laboratory confirmation and clinical management; do not grade potassium from ECG alone.');}
    if(d.metabolic==='hypok')obs.push('Hypokalaemia-type pattern selected: look for T-wave flattening / inversion, ST depression and prominent U waves; confirm serum electrolytes.');
    if(d.metabolic==='hypocal')obs.push('Hypocalcaemia may prolong QT; verify QTc and measured calcium.');
    if(d.metabolic==='hypercal')obs.push('Hypercalcaemia may shorten the QT interval; correlate with measured calcium.');
    if(d.metabolic==='digoxin')obs.push('Digoxin effect / toxicity is selected. Scooped ST depression may be a drug effect, but toxicity can cause many arrhythmias; verify medication, level, renal function and electrolytes.');
    if(d.device==='spikes'||d.device==='malfunction'){obs.push('Pacing / device function concern selected. Check spike position, capture, sensing, lead integrity and the patient’s underlying rhythm.');safety.push('Possible pacemaker failure to capture or sense requires urgent device / specialist review, particularly if symptomatic.');}
    if(d.heartHistory==='surgery'||d.context.includes('postop'))obs.push('Previous cardiac surgery / post-operative context is relevant when interpreting axis, bundle-branch patterns, atrial tachycardias and JET.');
    if(d.heartHistory==='congenital')obs.push('Known congenital heart disease may alter expected axis, chamber voltage and post-operative conduction patterns; interpret against the specific lesion and previous ECGs.');
    if(d.heartHistory==='channelopathy')safety.push('Known inherited channelopathy requires interpretation against the patient’s established diagnosis, baseline ECG and specialist plan.');
    if(d.otherPattern==='pericarditis'&&!obs.some(x=>x.toLowerCase().includes('pericarditis')))obs.push('Pericarditis is selected as a clinical possibility; seek corroborating diffuse ST / PR changes and correlate with symptoms.');
    if(d.otherPattern==='myocarditis'){obs.push('Myocarditis is a clinical consideration; ECG may show non-specific ST–T changes, PR changes, QT changes or low voltage. ECG cannot confirm or exclude it.');safety.push('Suspected myocarditis requires clinical evaluation, biomarkers and cardiac imaging as indicated.');}
    if(d.otherPattern==='ischemia')obs.push('Ischaemic / injury pattern is selected. In children consider the full clinical context, coronary anomalies, post-operative status and inflammatory causes; do not infer a culprit lesion from the ECG alone.');
    if(d.rhythmNotes)obs.push('Additional rhythm note: '+d.rhythmNotes);
    if(d.morphNotes)obs.push('Morphology note: '+d.morphNotes);
    if(d.stNotes)obs.push('ST–T note: '+d.stNotes);
    if(d.otherNotes)obs.push('Additional clinical / ECG note: '+d.otherNotes);
    if(d.state==='compromise')safety.push('The child is reported as clinically unwell / compromised. Escalate immediately through local pediatric emergency pathways; do not wait for this educational report.');
    if(d.symptoms.includes('exertional-syncope')||d.symptoms.includes('exertional-chest'))safety.push('Exertional syncope or exertional chest pain is a cardiac red flag, even if the ECG appears normal.');
    if(d.symptoms.includes('syncope')&&d.context.some(x=>x==='family-sudden'||x==='family-arrhythmia'))safety.push('Syncope with a family history of premature sudden death / inherited arrhythmia requires senior and pediatric cardiology assessment.');
    if(d.context.includes('family-sudden')||d.context.includes('family-arrhythmia'))safety.push('Family history of premature sudden death or inherited arrhythmia is a red flag; a normal ECG does not exclude inherited disease.');
    if(d.special==='brugada1'||d.special==='brugada2')safety.push('Suspected Brugada-pattern ECG should be reviewed by an experienced clinician; fever and medications may be relevant in susceptible patients.');
    if(d.special==='wpw'&&d.symptoms.includes('syncope'))safety.push('Pre-excitation with syncope / palpitations requires prompt specialist assessment.');

    // ---- Independent review (28 Nov 2026): absolute rate red flags and atrial / ventricular consistency ----
    const rateMismatch=d.atrialRate!=null&&d.hr!=null&&d.hr>0&&d.atrialRateSource!=='1:1 P–QRS conduction; equal ventricular rate'&&Math.abs(d.atrialRate-d.hr)/d.hr>0.10;
    if(d.hr!=null&&d.hr>0&&d.hr<60){
      obs.push('Ventricular rate '+d.hr+' bpm is below 60 bpm. A rate this slow is abnormal at any pediatric age, whatever the sleep or activity state.');
      safety.push('Ventricular rate below 60 bpm: confirm the count and the recording, check for a pulse and signs of poor perfusion, and follow the current PALS bradycardia pathway. Do not accept “sinus bradycardia” as the explanation until AV conduction, rhythm and clinical state have been reviewed.');
    }
    if(rateMismatch&&d.atrialRate>d.hr){
      const ratio=Math.round(d.atrialRate/d.hr*2)/2;
      obs.push('Atrial rate ('+d.atrialRate+' bpm) is clearly faster than ventricular rate ('+d.hr+' bpm): A:V ratio about '+ratio+':1.');
      safety.push('Atrial activity clearly exceeds ventricular activity: AV block, AV dissociation or an atrial tachyarrhythmia with block must be excluded. Urgent senior / pediatric cardiology review is needed; confirm on a longer rhythm strip.');
      if(!['dissociation','complete','twoone','highgrade','atrial-more','variable'].includes(d.av)){
        rhythmCandidates.push(['Atrial rate exceeds ventricular rate — AV block or dissociation must be excluded','The measured atrial rate is more than 10% faster than the ventricular rate, so not every atrial impulse reaches the ventricles. Establish whether any P waves conduct, whether PR is fixed or variable, and whether the QRS is an escape rhythm.']);
        differentials.push('Second-degree or high-grade AV block.','Complete AV block with an escape rhythm.','Atrial flutter or atrial tachycardia with block.');
      }
    }
    if(rateMismatch&&d.av==='one'){
      for(let i=rhythmCandidates.length-1;i>=0;i--)if(/sinus/i.test(rhythmCandidates[i][0]))rhythmCandidates.splice(i,1);
      obs.push('Contradictory measurements: every P wave was reported as followed by one QRS (1:1), but the atrial rate ('+d.atrialRate+' bpm) and ventricular rate ('+d.hr+' bpm) differ by more than 10%. 1:1 conduction requires equal rates, so either a measurement or the P–QRS relationship is wrong. No sinus rhythm label is assigned.');
      missing.push('Reconcile the atrial and ventricular rates (re-measure P–P and R–R, re-check the P–QRS relationship) before any rhythm is named.');
    }
    // Core+ observations are preserved as separate raw descriptions; a selection is not a threshold-derived diagnosis.
    if(d.pMorphCount)obs.push('C12 P-wave morphology count: '+d.pMorphCount+'.');
    if(d.pPolarityII)obs.push('C12 P polarity in Lead II: '+d.pPolarityII+'.');
    if(d.pPolarityAVF)obs.push('C12 P polarity in aVF: '+d.pPolarityAVF+'.');
    if(d.pAmplitudeStatus)obs.push('C12 P-wave amplitude comparison: '+d.pAmplitudeStatus+' (age/lead-aware learner assessment; verify the source measurement).');
    if(d.pDurationStatus)obs.push('C12 P-wave duration comparison: '+d.pDurationStatus+' (age-aware learner assessment; no unsupplied threshold is inferred).');
    if(d.prPause)obs.push('C14 pause observation: '+d.prPause+(d.prPauseType?' ('+d.prPauseType+')':'')+'.');
    if(d.ectopyPattern)obs.push('C16 ectopy pattern: '+d.ectopyPattern+'; reported ectopic beat type remains '+(d.ectopy||'not classified')+'.');
    if(d.ectopyPause)obs.push('C16 post-ectopic pause: '+d.ectopyPause+'.');
    if(d.rightVoltageStatus)obs.push('C17 right-sided voltage (R in V1 / S in V6): '+d.rightVoltageStatus+'.');
    if(d.leftVoltageStatus)obs.push('C17 left-sided voltage (R in V6 / S in V1): '+d.leftVoltageStatus+'.');
    if(d.stDistribution)obs.push('C18 ST distribution recorded as: '+d.stDistribution+'.');
    if(d.tDistribution)obs.push('C19 T-wave distribution recorded as: '+d.tDistribution+'.');
    if(d.previousECG)obs.push('C20 previous ECG availability: '+d.previousECG+'.');
    if(d.electrolyteStatus)obs.push('C20 known electrolyte status: '+d.electrolyteStatus+'.');
    if(d.medicationStatus)obs.push('C20 relevant medication exposure: '+d.medicationStatus+'.');
    if(d.familyRiskStatus)obs.push('C20 syncope / family-history status: '+d.familyRiskStatus+'.');
    if(d.surgeryStatus)obs.push('C20 previous cardiac surgery: '+d.surgeryStatus+'.');
    if(d.pPolarityI==='negative'&&d.axisI==='negative'&&d.tPolarityI==='negative'){
      obs.push('Technical pattern flag: P, QRS and T are all reported negative in Lead I. Consider possible limb-lead reversal or dextrocardia; verify aVR, precordial R-wave progression and electrode placement on the original tracing.');
      missing.push('Confirm limb-lead placement and inspect precordial R-wave progression before interpreting axis or morphology.');
    }
    if(d.c20Family==='yes'||d.familyRiskStatus==='yes')safety.push('Syncope or relevant family history is reported in Core+. A normal single ECG does not exclude inherited arrhythmia; obtain senior / pediatric cardiology review.');
    if(d.c20Electrolytes==='abnormal')obs.push('An electrolyte abnormality is reported in Core+; correlate the specific measured electrolyte with the tracing rather than inferring which electrolyte is abnormal.');
    if(d.c20Medication==='yes')obs.push('Relevant medication exposure is reported in Core+; identify the exact drug and review its rate, conduction and QT effects.');
    if(d.c20Surgery==='yes'&&!obs.some(x=>x.includes('Previous cardiac surgery')))obs.push('Previous cardiac surgery is reported in Core+; compare the current tracing with the postoperative baseline.');
    if(d.c9Status==='normal')obs.push('C9 quick review: no abnormal morphology / ST–T feature was identified by the learner; this is not a substitute for independent review of all 12 leads.');
    else if(d.c9Status==='abnormal')obs.push('C9 quick review: an abnormal morphology / ST–T feature is reported ('+(d.c9Type||'type not specified')+'). Confirm the precise lead and morphology on the original 12-lead tracing.');
    else if(d.c9Status==='not-assessed')missing.push('C9 morphology / ST–T review was explicitly recorded as not assessed.');
    const unique=arr=>[...new Set(arr)],allFindings=unique(obs),allDiff=unique(differentials),allSafety=unique(safety);
    if(!allFindings.length)allFindings.push('No specific abnormal finding was selected. The ECG cannot be labelled normal because too few fields have been completed.');
    const coreProvided=[d.hr!=null,d.p!=='',d.regularity!=='',d.axis!=null,d.pr!=null,d.qrs!=null,(d.qt!=null||d.qtc!=null),d.st!=='',d.t!==''].filter(Boolean).length;
    const coverage=Math.round(coreProvided/9*100);
    const abnormalPObservation=['abnormal','absent','fibrillatory','uncertain'].includes(d.p);
    const unresolvedAVObservation=['variable','atrial-more','dissociation','twoone','highgrade','complete'].includes(d.av)||d.prBehaviour==='variable';
    const neonatalTTransition=(d.t==='upright-v1'||d.t==='inversion')&&days!=null&&days>=4&&days<=7;
    const tWaveAbnormal=(d.t==='upright-v1'&&!(days!=null&&days<=3))||(d.t==='inversion'&&!(days!=null&&days<=7))||['peaked','flat','discordant'].includes(d.t);
    const nonBaselineRhythmCandidates=rhythmCandidates.filter(x=>!/^Regular sinus rhythm pattern|^Sinus tachycardia pattern|^Sinus-compatible tachycardia observation/.test(x[0]));
    const c10Complete=d.c9Status===undefined?true:
      !!d.activity&&!!d.indication&&!!d.quality&&!!d.leads&&!!d.state&&!!d.pulse&&
      d.symptoms?.length>0&&d.context?.length>0&&!!d.onset;
    const abnormalSignal = rateMismatch || (d.hr!=null&&d.hr>0&&d.hr<60) || nonBaselineRhythmCandidates.length>0 || allSafety.length>0 || qrsAboveCollegeReference || (qrsAboveAgeReference&&!courseQRSReference) || abnormalPObservation || unresolvedAVObservation ||
      ['fast','slow'].includes(d.rateStatus) || prOutsideCollegeRange ||
      (qtReferenceValue!=null&&qtReferenceValue>450) || d.c9Status==='abnormal' || qtcMismatch || manualQTcNeedsReview ||
      ['rbbb','lbbb','ivcd','delta','low','high','epsilon','other'].includes(d.qrsMorph) ||
      ['tall','broad','abnormal'].includes(d.pMorph) ||
      ['deep','v1','lateral-absent'].includes(d.qwaves) ||
      ['poor','reverse'].includes(d.rProgression) ||
      ['rvh','lvh','both','low'].includes(d.voltage) ||
      ['wpw','brugada1','brugada2','preexcitation','av-block'].includes(d.special) ||
      ['diffuse','regional-up','regional-down','horizontal','coved','nonspecific'].includes(d.st) ||
      tWaveAbnormal ||
      d.u==='present' || !['','none','uncertain'].includes(d.metabolic) ||
      ['spikes','malfunction'].includes(d.device) ||
      !['','none','uncertain'].includes(d.otherPattern) ||
      ['pac','pvc','both','frequent','runs'].includes(d.ectopy);
    let overall='Incomplete ECG description — no defensible overall classification yet',status='incomplete';
    if(['poor','limited'].includes(d.quality)||['incorrect','uncertain'].includes(d.leads)||!['25','50'].includes(d.speed)||d.gain!=='10'){overall='Technical limitation — verify recording quality, lead placement and calibration before a reassuring interpretation';status='warning';}
    else if(allSafety.length){overall='Abnormal or high-risk feature(s) reported — clinical review required';status='warning';}
    else if(neonatalTTransition){overall='Neonatal T-wave transition — course/RCH timing requires manual source and tracing review';status='finding';}
    else if(rhythmCandidates.some(x=>!/^Regular sinus rhythm pattern|^Sinus tachycardia pattern|^Sinus-compatible tachycardia observation/.test(x[0]))){overall=rhythmCandidates.find(x=>!/^Regular sinus rhythm pattern|^Sinus tachycardia pattern|^Sinus-compatible tachycardia observation/.test(x[0]))[0];status='finding';}
    else if(abnormalSignal){overall='One or more ECG observations require integrated interpretation';status='finding';}
    else if(coreProvided===9&&c10Complete&&!abnormalSignal&&months!=null&&['awake','sleeping'].includes(d.activity)&&d.quality==='good'&&d.leads==='verified'&&d.recording==='12lead'&&['25','50'].includes(d.speed)&&d.gain==='10'&&d.p==='sinus'&&d.av==='one'&&(d.c9Status===undefined||d.c9Status==='normal')){overall='No major abnormality is reported in the fully completed fields; this is a provisional educational review, not proof of a normal ECG';status='provisional';}
    else if(coreProvided>=7&&!abnormalSignal){overall='Technical or clinical details remain incomplete — no reassuring overall classification is assigned';status='incomplete';}
    else if(coreProvided>=7){overall='Multiple completed findings need clinical synthesis';status='finding';}
    const result={d,months,ageDays:days,axisReferenceRange:axisRef,prLower,prUpper,upperQRS,courseQRSReference,qrsAboveCollegeReference,qrsAgeReferenceStatus,qrsTachyClassification,qrsTachyClassificationSource:rateInfo.palsRateThresholdCandidate?'QRS width from measured duration or visual category':'not-applicable',tachyRateCandidate,palsRateCandidate:rateInfo.palsRateCandidate,palsRateThresholdCandidate:rateInfo.palsRateThresholdCandidate,palsAgeGroup:rateInfo.palsAgeGroup,palsRateThreshold:rateInfo.palsRateThreshold,qrsAboveAgeReference,enteredQTc,calculatedQTc,qtcMismatch,manualQTcNeedsReview,qtMethod,qtReferenceValue,validation:validateInput(d),obs:allFindings,rhythmCandidates,differentials:allDiff,safety:allSafety,missing:unique(missing),coverage,overall,status,coreProvided,c10Complete};
    result.expert=typeof evaluatePaediatricECGPatterns==='function'?evaluatePaediatricECGPatterns(d,result):null;
    return result;
  }

  function differentialWhy(label,d){
    const s=label.toLowerCase();
    if(s.includes('non-sustained ventricular tachycardia')||s.includes('wide-complex tachycardia'))return 'ECG discriminator: repeated consecutive wide QRS complexes with changing morphology favour a ventricular origin. Confirm the number of beats and run duration, compare each morphology with baseline sinus beats, and inspect for atrial dissociation, capture / fusion beats and reproducibility in simultaneous leads.';
    if(s.includes('atrial flutter'))return 'ECG discriminator: continuous saw-tooth F waves, best sought in II, III and aVF; atrial activity may exceed ventricular activation with 2:1 or variable AV conduction. A hidden P wave alone is not enough to diagnose flutter.';
    if(s.includes('focal atrial')||s.includes('atrial tachycardia'))return 'ECG discriminator: a discrete abnormal P-wave morphology / axis before QRS, with possible warm-up / cool-down or cycle-length variability. Compare P waves in II, III, aVF and V1.';
    if(s.includes('junctional ectopic')||s.includes('jet'))return 'ECG discriminator: AV dissociation or retrograde / inverted P waves, often with some cycle-length variability. A post-operative setting may support JET but is not itself an ECG criterion.';
    if(s.includes('sinus tachycardia'))return 'ECG discriminator: normal sinus P-wave axis and one P before every QRS, often with more beat-to-beat rate variability. A fixed very rapid rhythm with absent separate P waves argues against this pattern.';
    if(s.includes('wide-complex')||s.includes('ventricular tachycardia')||s.includes('vt'))return 'ECG discriminator: confirm global QRS width and morphology in all 12 leads. A wide tachycardia must not be labelled narrow-complex SVT; inspect AV dissociation, capture / fusion beats, pre-excitation and baseline bundle-branch morphology.';
    if(s.includes('avrt')||s.includes('avnrt')||s.includes('re-entry'))return 'ECG discriminator: regular narrow QRS tachycardia, usually 1:1 AV activation, with absent or retrograde P waves and a short RP interval; abrupt onset / offset supports re-entry. A baseline delta wave suggests an accessory pathway.';
    if(s.includes('pre-excited')||s.includes('wpw'))return 'ECG discriminator: short PR for age, delta wave (slurred initial QRS upstroke) and widened QRS together; short PR alone is insufficient.';
    if(s.includes('long qt')||s.includes('qt'))return 'ECG discriminator: manually verify QRS onset to T-wave end, the immediately preceding RR, lead choice and correction formula. Do not accept an automated QTc without manual review.';
    if(s.includes('pericarditis')||s.includes('myocarditis'))return 'ECG discriminator: review ST distribution, PR-segment changes, reciprocal changes, QRS voltage and QT; these patterns overlap and ECG alone cannot establish inflammation.';
    if(s.includes('bundle branch')||s.includes('aberrant')||s.includes('conduction delay'))return 'ECG discriminator: compare QRS morphology in V1 and V6, global QRS duration, axis and previous baseline tracing; do not infer a new bundle-branch block from one lead.';
    return 'Check whether the defining ECG feature is present in the appropriate leads and rhythm strip. This alternative remains possible until that discriminator is reviewed.';
  }
  function getECGMustNotMiss(r){
    const d=r.d,out=[];
    if(r.tachyRateCandidate&&r.qrsTachyClassification==='indeterminate')out.push('QRS width is unresolved: do not assume narrow-complex SVT. Measure the global QRS duration or classify the visual width across the tracing.');
    if(d.wideRunPattern==='varying-runs')out.push('Confirm the number of consecutive wide complexes and the duration of each run; compare changing morphologies across simultaneous leads and look for capture / fusion beats and sinus activity.');
    if(r.tachyRateCandidate&&(d.p==='absent'||d.p==='retrograde'))out.push('Inspect II, III and aVF for flutter waves, and inspect immediately after QRS for retrograde P waves.');
    if(r.qrsTachyClassification==='wide')out.push('Wide-complex tachycardia: inspect for AV dissociation, capture / fusion beats, pre-excitation and baseline bundle-branch morphology.');
    if(d.qrsMorph==='delta'||d.special==='wpw'||d.special==='preexcitation')out.push('Check for the complete pre-excitation pattern: short PR for age + delta wave + widened QRS.');
    if(['highgrade','twoone','complete','dissociation'].includes(d.av))out.push('Confirm the atrial-to-ventricular relationship over a long strip; 2:1 conduction alone does not classify Mobitz I versus Mobitz II.');
    if(d.qt!=null||d.qtc!=null)out.push('Verify the T-wave endpoint and the correct preceding RR before accepting QTc.');
    if(['diffuse','regional-up','regional-down','horizontal','coved'].includes(d.st))out.push('Review whether ST changes occupy contiguous leads, compare with TP baseline, and inspect reciprocal changes.');
    return out;
  }
  function renderReport(r){
    const d=r.d,primary=r.rhythmCandidates[0]||null;
    let impressionTitle=primary?primary[0]:'No specific ECG diagnosis can be prioritised from the entered descriptors yet';
    let impressionWhy=primary?primary[1]:'The entries describe measurements but do not establish a recognisable ECG pattern. Complete the relevant rhythm / morphology descriptors rather than treating blank fields as normal.';
    const mustMiss=getECGMustNotMiss(r);
    const metricCards=[['Rate',d.hr==null?'Not measured':d.hr+' bpm'],['QRS width',r.qrsTachyClassification==='not-applicable'?'Not a fast-rhythm screen':r.qrsTachyClassification==='indeterminate'?'Not classified':r.qrsTachyClassification==='narrow'?'Narrow':'Wide'],['P waves',d.p||'Not assessed'],['QRS axis',d.axis?.label||'Not assessed']].map(x=>'<div class="pedi-metric"><span>'+esc(x[0])+'</span><strong>'+esc(x[1])+'</strong></div>').join('');
    const statusTone=r.status==='warning'?'danger':r.status==='finding'?'accent':'neutral';
    const expert=r.expert||{mainPattern:null,candidates:[],nextQuestion:'Which missing ECG feature can you confirm on the original tracing?',reviewCoverage:{quickCore:r.coreProvided||0,quickCoreTotal:10,corePlus:0,corePlusTotal:20}};
    const technicalLimited=r.status==='warning'&&(
      ['poor','limited'].includes(d.quality)||['incorrect','uncertain'].includes(d.leads)||
      !['25','50'].includes(d.speed)||d.gain!=='10'
    );
    const catalogueMain=expert.mainPattern||null;
    const genericOnly=catalogueMain&&["GEN-01","GEN-02","GEN-04"].includes(catalogueMain.ruleId);
    // Reconcile the original ECG reasoning layer with the catalogue engine. A generic
    // fallback must not erase a concrete rhythm observation already identified upstream.
    const legacyMain=!technicalLimited&&genericOnly&&r.rhythmCandidates?.length?{
      ruleId:'LEGACY-RHYTHM-OBSERVATION',
      title:r.rhythmCandidates[0][0],
      grade:'Possible',
      phrase:'Preliminary ECG pattern: '+r.rhythmCandidates[0][0]+'. '+r.rhythmCandidates[0][1]+' Confirm on the original tracing.',
      supporting:[r.rhythmCandidates[0][1]],
      missing:[],
      statusLabel:'Preliminary rhythm observation · pending catalogue mapping and clinical review',
      sourceReferences:'not assigned'
    }:null;
    const mainPattern=technicalLimited?null:(genericOnly?(legacyMain||catalogueMain):catalogueMain);
    const evidenceGrade=technicalLimited?'Technical limitation':(mainPattern?.grade||'Insufficient information');
    const mainEvidence=technicalLimited?makeList(['A reliable primary ECG pattern cannot be ranked until recording quality, calibration and lead placement are verified.']):mainPattern?makeList([...(mainPattern.supporting||[]),...(mainPattern.missing?.length?['Still missing: '+mainPattern.missing.join('; ')]:[])]):makeList([impressionWhy]);
    const catalogueAlternatives=expert.candidates.filter(item=>!['GEN-01','GEN-02','GEN-04'].includes(item.ruleId)&&item.ruleId!==mainPattern?.ruleId).map(item=>'<article class="pedi-differential"><b>'+esc(item.title)+'</b><p>'+esc(item.grade)+' · '+esc(item.supporting.join('; '))+'</p><small>'+esc(item.statusLabel)+' · source refs: '+esc(item.sourceReferences||'not supplied')+'</small></article>').join('');
    const mainPatternName=(mainPattern?.title||'').toLowerCase();
    const legacyDifferentialLabels=r.differentials.filter(label=>{
      const text=label.toLowerCase();
      if(mainPatternName.includes('flutter')&&text.includes('flutter'))return false;
      if(mainPatternName.includes('focal atrial tachycardia')&&text.includes('focal atrial tachy'))return false;
      if(mainPatternName.includes('atrial fibrillation')&&text.includes('atrial fibrillation'))return false;
      return true;
    });
    const legacyDifferentials=legacyDifferentialLabels.map(label=>'<article class="pedi-differential"><b>'+esc(label)+'</b><p>'+esc(differentialWhy(label,d))+'</p></article>').join('');
    const differentialHtmlV2=legacyDifferentials+catalogueAlternatives||'<p class="pedi-empty">No additional differential was established from the recorded information.</p>';
    const reviewItems=[...mustMiss,...(r.safety.length?['Clinical red flags: '+r.safety.join('; ')]:[]),'Confirm calibration, lead placement and the complete 12-lead tracing before accepting any pattern.'];
    const nextQuestion=expert.nextQuestion||'Which single missing ECG feature can you confirm most reliably on the original tracing?';
    const mainCard='<div class="pedi-diagnosis-card"><div class="pedi-diagnosis-kicker">MAIN ECG PATTERN · EDUCATIONAL</div><h4>'+esc(technicalLimited?'Technical limitation':mainPattern?.title||'Unclassified pattern')+'</h4><span class="pedi-evidence-grade">'+esc(evidenceGrade)+'</span><p>'+esc(technicalLimited?'The technical conditions do not support a reliable primary pattern classification. Correct speed, gain, lead placement and signal quality, then review the original tracing.':mainPattern?.phrase||'Unclassified pattern — the current entries do not satisfy a documented pattern rule.')+'</p><small>'+esc(technicalLimited?'Pattern ranking is withheld pending technical verification.':'Rule '+(mainPattern?.ruleId||'GEN-01')+' · catalogue '+(expert.catalogueVersion||'local draft')+' · '+(mainPattern?.statusLabel||'No rule candidate')+' · source refs: '+(mainPattern?.sourceReferences||'not supplied in source index'))+'</small></div>';
    const body=[
      mainCard,
      section('1 · Why this pattern fits',mainEvidence),
      section('2 · Differential diagnoses and discriminating features',differentialHtmlV2),
      section('3 · Next question','<p class="pedi-next-question">'+esc(nextQuestion)+'</p>'),
      section('4 · Original tracing review and red flags',makeList(reviewItems),'pedi-ecg-redflags'),
      '<details class="pedi-report-details"><summary>Technical details, review coverage, references and validation</summary><div class="pedi-metrics">'+metricCards+'</div>'+
        section('Review coverage',makeList(['Quick Core: '+expert.reviewCoverage.quickCore+' / '+expert.reviewCoverage.quickCoreTotal+' domains reviewed','Core+: '+expert.reviewCoverage.corePlus+' / '+expert.reviewCoverage.corePlusTotal+' domains reviewed','This is review coverage, not diagnostic confidence.']))+
        section('Technical validation',makeList([...r.validation.errors,...r.validation.warnings,...r.missing]))+
        section('Age-specific comparison',makeList(['Age: '+ageLabel(d),'Activity state: '+(d.activity==='unknown'?'Not supplied; resting-rate classification is withheld.':d.activity),'QRS age-reference status: '+r.qrsAgeReferenceStatus,'QRS tachycardia width category: '+r.qrsTachyClassification,'Source hierarchy: University of Tripoli ECG 5th Year 2026 primary; RCH supplemental age references.']))+
        section('Catalogue governance',makeList([
          'Catalogue version: '+expert.catalogueVersion,
          'Catalogue patterns: '+expert.cataloguePatternCount,
          'Source-reference index entries present: '+expert.sourceReferenceCoverage+' / '+expert.cataloguePatternCount+' (codes identify ECG scenario references, not source page numbers)',
          'Rules pending clinician review: '+expert.pendingClinicianReviewCount,
          'Rule predicates mapped: '+expert.predicateRuleCount+' / '+expert.cataloguePatternCount,
          'Mapped and eligible (not THRESHOLD_PENDING): '+expert.candidateEligiblePredicateCount,
          'Mapped but blocked pending thresholds: '+(expert.thresholdBlockedRuleIds||[]).join(', '),
          'Unmapped pattern rules: '+(expert.unmappedRuleIds||[]).join(', '),
          'THRESHOLD_PENDING entries across full catalogue: '+expert.thresholdPendingCount,
          'Activated thresholds: '+expert.activatedThresholds.length,
          'No catalogue rule is clinically verified or threshold-activated in this draft.'
        ]))+
      '</details>'
    ].join('');
    document.getElementById('pedi-result-subtitle').textContent='ECG-only pattern review · '+ageLabel(d)+' · '+r.expert.reviewCoverage.quickCore+'/10 Quick Core domains reviewed';
    document.getElementById('pedi-result-status').innerHTML=badge('Review coverage '+r.expert.reviewCoverage.quickCore+'/10',r.expert.reviewCoverage.quickCore>=7?'good':'neutral')+' '+badge(r.status==='warning'?'ECG review required':r.status==='incomplete'?'Incomplete ECG':'Pattern review',statusTone);
    document.getElementById('pedi-result-body').innerHTML=body;
    if(feedback){feedback.hidden=true;feedback.textContent='';feedback.classList.remove('is-warning');}
    reportDirty=false;
    const result=document.getElementById('pedi-result');result.hidden=false;result.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function updateLive(){
    const d=getData(),months=ageInMonths(d),axis=axisFromLeads(d.axisI,d.axisAVF,d.axisIso),rateInfo=rateComparison(d,months);
    const atrialExtra=root.querySelector('#pedi-atrial-extra');
    if(atrialExtra){
      atrialExtra.hidden=d.p!=='flutter';
      const atrialCount=root.querySelector('#pedi-six-sec-p-count')?.closest('.pedi-field');
      if(atrialCount)atrialCount.hidden=d.p!=='flutter';
      if(d.p==='flutter'&&!atrialExtra.open)atrialExtra.open=true;
    }
    const avExtra=root.querySelector('#pedi-av-extra');
    const sequenceNeeded=['variable','twoone','highgrade'].includes(d.av);
    if(avExtra){avExtra.hidden=!sequenceNeeded;if(sequenceNeeded&&!avExtra.open)avExtra.open=true;}
    const rrField=root.querySelector('#pedi-rr-squares')?.closest('.pedi-field');
    const sixSecondField=root.querySelector('#pedi-six-sec-count')?.closest('.pedi-field');
    if(rrField)rrField.hidden=d.rrMethod!=='regular';
    if(sixSecondField)sixSecondField.hidden=!(d.rrMethod==='irregular'||d.rrMethod==='uncertain');
    const qtRRField=root.querySelector('#pedi-qt-rr-squares')?.closest('.pedi-field');
    if(qtRRField)qtRRField.hidden=d.qtSquares==null;
    const onsetExtra=root.querySelector('#pedi-onset-extra');
    const onsetRelevant=rateInfo.palsRateThresholdCandidate===true||d.indication==='palpitations'||d.symptoms.includes('palpitations');
    if(onsetExtra){onsetExtra.hidden=!onsetRelevant;if(rateInfo.status==='fast'&&!onsetExtra.open)onsetExtra.open=true;}
    const quickFlags=[
      d.age!=null&&!!d.ageUnit,
      d.hr!=null||d.zeroQRSCount===true||d.sixSecondCount!=null,
      ['regular','irregular','uncertain'].includes(d.rrMethod),
      !!d.p&&!!d.pqrsObservation,
      d.pr!=null||['absent','fibrillatory'].includes(d.p),
      d.qrs!=null||['narrow','wide','uncertain'].includes(d.qrsWidthVisual),
      !!d.axisI&&!!d.axisAVF,
      d.qt!=null||d.qtc!=null||d.c8Status==='not-assessed',
      ['normal','abnormal','not-assessed'].includes(d.c9Status)&&(d.c9Status!=='abnormal'||!!d.c9Type),
      !!d.quality&&!!d.leads&&!!d.state&&!!d.pulse&&d.symptoms.length>0&&d.context.length>0&&(!rateInfo.palsRateThresholdCandidate||!!d.onset)
    ];
    const total=quickFlags.filter(Boolean).length;
    const pct=Math.round(total/10*100);
    document.getElementById('pedi-completion').textContent=total+'/10';
    document.getElementById('pedi-completion-bar').style.width=pct+'%';

    const rateValue=document.getElementById('pedi-rate-live-value');
    const rateNote=document.getElementById('pedi-rate-live-note');
    rateValue.textContent=d.hr==null?(d.rrMethod==='regular'?'Regular spacing selected · enter one R–R interval in Lead II':d.rrMethod==='irregular'?'Irregular spacing · count QRS complexes in 6 seconds in Lead II':d.rrMethod==='uncertain'?'Spacing uncertain · use the 6-second QRS count in Lead II':'Choose whether R–R spacing is regular or irregular'):'Heart Rate (ventricular): '+d.hr+' bpm';
    const rateFormula=d.rrMethod==='irregular'||d.rrMethod==='uncertain'?(d.sixSecondCount!=null?'Lead II · 6-second QRS count '+d.sixSecondCount+' أ— 10':'Lead II · count QRS complexes in 6 seconds, then multiply by 10'):d.rrMethod==='regular'?(d.rrSquares!=null&&d.msPerSmallSquare!=null?'Lead II · '+(d.speed==='25'?'1500':'3000')+' أ· '+d.rrSquares.toFixed(1)+' R–R small squares':'Lead II · measure from one R peak to the next R peak'): 'Confirm paper speed (25 or 50 mm/s) before converting squares to bpm';
    rateNote.textContent=rateFormula+'. '+rateInfo.note;

    const rhythmValue=document.getElementById('pedi-regularity-live-value');
    const rhythmNote=document.getElementById('pedi-regularity-live-note');
    rhythmValue.textContent=d.rrMethod==='regular'?'Regular spacing selected':d.rrMethod==='irregular'?'Irregular spacing selected':d.rrMethod==='uncertain'?'Spacing uncertain':'Choose R–R pattern';
    rhythmNote.textContent=d.rrMethod==='regular'&&d.rrSquares!=null?'One R–R interval in Lead II: '+d.rrSquares.toFixed(1)+' small squares; used as the representative interval for HR and QTc.':d.rrMethod==='regular'?'Regular spacing selected. Measure one R peak to the next R peak in Lead II.':d.rrMethod==='irregular'?'Use the 6-second QRS count in Lead II; do not calculate an irregular rate from one R–R gap.':'For uncertain spacing, count QRS complexes in a 6-second Lead II strip.';

    const atrialValue=document.getElementById('pedi-atrial-rate-live-value');
    const atrialNote=document.getElementById('pedi-atrial-rate-live-note');
    atrialValue.textContent=d.av==='one'&&d.p!=='absent'&&d.p!=='fibrillatory'&&d.hr!=null?'Atrial rate = ventricular rate in the selected 1:1 pattern: '+d.hr+' bpm':d.atrialRate==null?(d.p==='fibrillatory'||d.p==='absent'?'No discrete P waves · atrial rate not measurable':d.p==='flutter'?'Count organised flutter waves over 6 seconds':'Atrial rate not separately calculated'):'Atrial Rate: '+d.atrialRate+' bpm';
    atrialNote.textContent=d.av==='one'&&d.hr!=null?'The learner selected one QRS after each visible P wave; in this observed 1:1 pattern atrial and ventricular rates are equal.':d.atrialRate!=null?(d.atrialRateSource==='P–P small-square measurement'?'Mean P–P '+d.ppSquares.toFixed(1)+' small squares at '+d.speed+' mm/s. ':'6-second atrial-wave count '+d.sixSecondPCount+' أ— 10. ')+'This is independent of ventricular rate.':d.p==='fibrillatory'?'Atrial fibrillation has no separate P waves; do not invent a P–P rate.':d.p==='absent'?'No separate P waves were identified, so a P–P rate cannot be calculated.':d.p==='flutter'?'Count organised flutter waves in six seconds أ— 10; do not use a P–P measurement between non-discrete flutter deflections.':'A separate atrial rate is not calculated from the information entered.';

    const unit=d.msPerSmallSquare==null?'Paper speed must be 25 or 50 mm/s.':'One small square = '+d.msPerSmallSquare+' ms at '+d.speed+' mm/s.';
    const parts=[
      d.pr==null?'PR — not entered':'PR '+Math.round(d.pr)+' ms ('+d.prSquares+' squares)',
      d.qrs==null?'QRS — not entered':'QRS '+Math.round(d.qrs)+' ms ('+d.qrsSquares+' squares)',
      d.qt==null?'QT — not entered':'QT '+Math.round(d.qt)+' ms ('+d.qtSquares+' squares)'
    ];
    document.getElementById('pedi-interval-live-value').textContent=parts.join(' · ');
    document.getElementById('pedi-interval-live-note').textContent=unit+' Converted values are rounded to the nearest millisecond for display. Reading precision is about ±1 small square'+(d.msPerSmallSquare!=null?' (±'+d.msPerSmallSquare+' ms)':'')+'; a value within one square of a limit is borderline, not definitive. Half squares may be entered; use 50 mm/s for fine measurements.';

    const calculatedQtc=d.qt!=null&&d.qtRR>0?(d.qtcFormula==='fridericia'?d.qt/Math.cbrt(d.qtRR):d.qt/Math.sqrt(d.qtRR)):null;
    const qtcParts=[];if(d.qtc!=null)qtcParts.push('Entered '+Math.round(d.qtc)+' ms');if(calculatedQtc!=null)qtcParts.push((d.qtcFormula==='fridericia'?'Calculated Fridericia ':'Calculated Bazett ')+Math.round(calculatedQtc)+' ms');
    document.getElementById('pedi-qtc-live-value').textContent=qtcParts.length?qtcParts.join(' · '):'QTc needs QT and its preceding RR';
    const qtcDiff=d.qtc!=null&&calculatedQtc!=null&&Math.abs(d.qtc-calculatedQtc)>1;
    document.getElementById('pedi-qtc-live-note').textContent=qtcDiff?'Entered and calculated QTc differ. Verify QT endpoint, the exact preceding RR and formula; neither value is silently selected.':calculatedQtc!=null?'Formula: '+(d.qtcFormula==='fridericia'?'Fridericia':'Bazett')+' · preceding RR '+d.qtRR.toFixed(3)+' s. Verify T-wave end and rate correction manually.':d.qtc!=null?'QTc was entered manually; confirm which correction formula and preceding RR were used.':'Do not substitute an average HR in an irregular rhythm; enter the RR immediately before the measured QT.';

    const ref=document.getElementById('pedi-qrs-reference'),upper=qrsUpperLimit(months),courseRef=collegeQRSReference(months);
    if(d.qrs!=null&&courseRef)ref.textContent='College 2026 · '+courseRef.ageBand+': mean '+courseRef.meanMs+' ms; upper limit '+courseRef.upperLimitMs+' ms. '+(d.qrs>courseRef.upperLimitMs?'Above course limit. ':'Within course limit. ')+(upper!=null?'RCH supplemental upper limit: '+upper+' ms.':'RCH supplemental age comparison unavailable.');
    else if(d.qrs!=null&&upper!=null)ref.textContent='RCH supplemental age-specific upper limit: '+upper+' ms. College age band requires exact age.';
    else ref.textContent='QRS comparison needs exact age and a measured QRS duration. No age limit is guessed.';
    const axisNote=document.getElementById('pedi-axis-live');
    if(axisNote)axisNote.textContent=axis?axis.label+' · estimate only; refine with the most isoelectric lead.':'Select net QRS polarity in Lead I and aVF to estimate the frontal axis.';
  }
  let reportDirty=false;
  const form=document.getElementById('pedi-ecg-form'),resultPanel=document.getElementById('pedi-result'),feedback=document.getElementById('pedi-validation-feedback');
  function markReportDirty(){if(!resultPanel.hidden){resultPanel.hidden=true;reportDirty=true;if(feedback){feedback.hidden=false;feedback.classList.remove('is-warning');feedback.textContent='Inputs changed — the previous interpretation is out of date. Generate a new report before printing or using it.';}}}
  document.getElementById('pedi-interpret').addEventListener('click',()=>{
    const d=getData(),validation=validateInput(d);
    if(d.age==null||!d.ageUnit){if(!window.confirm('Age has not been entered. Continue with a limited interpretation without age-specific normal ranges?'))return;}
    if(!validation.valid){resultPanel.hidden=true;if(feedback){feedback.hidden=false;feedback.classList.remove('is-warning');feedback.innerHTML='<strong>Correct these input problems before interpretation:</strong><ul>'+validation.errors.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>';}return;}
    renderReport(analyse(d));
  });
  const calibrationPreset=document.getElementById('pedi-calibration-preset');
  const customCalibration=document.getElementById('pedi-custom-calibration');
  function syncCalibrationPreset(){
    const selected=calibrationPreset?.value||'25|10';
    if(selected==='custom'){customCalibration.hidden=false;return;}
    customCalibration.hidden=true;
    const [speed,gain]=selected.split('|');
    document.getElementById('pedi-speed').value=speed;
    document.getElementById('pedi-gain').value=gain;
  }
  calibrationPreset.addEventListener('change',syncCalibrationPreset);
  for(const id of ['pedi-speed','pedi-gain']){
    document.getElementById(id).addEventListener('change',()=>{calibrationPreset.value='custom';customCalibration.hidden=false;});
  }
  form.addEventListener('input',()=>{markReportDirty();updateLive();});
  form.addEventListener('change',()=>{markReportDirty();updateLive();});
  form.addEventListener('reset',()=>setTimeout(()=>{syncCalibrationPreset();resultPanel.hidden=true;reportDirty=false;if(feedback){feedback.hidden=true;feedback.textContent='';feedback.classList.remove('is-warning');}previousAgeUnit=val('pedi-age-unit');updateAgeConstraints();updateLive();},0));
  function updateAgeConstraints(){
    const unit=val('pedi-age-unit'),ageInput=document.getElementById('pedi-age');
    const limits={days:{max:6574,step:1},months:{max:216,step:0.1},years:{max:18,step:0.01}};
    const limit=limits[unit]||limits.days;
    ageInput.max=String(limit.max);ageInput.step=String(limit.step);
    if(ageInput.value!==''&&Number(ageInput.value)>limit.max)ageInput.value='';
  }
  let previousAgeUnit=val('pedi-age-unit');
  document.getElementById('pedi-age-unit').addEventListener('change',()=>{const nextUnit=val('pedi-age-unit'),ageInput=document.getElementById('pedi-age');if(ageInput.value!==''&&previousAgeUnit&&previousAgeUnit!==nextUnit){const toDays={days:1,months:30.4375,years:365.25},precision={days:1,months:10,years:100};const converted=Number(ageInput.value)*toDays[previousAgeUnit]/toDays[nextUnit];ageInput.value=String(Math.round(converted*precision[nextUnit])/precision[nextUnit]);}else if(ageInput.value!==''&&!previousAgeUnit){ageInput.value='';if(feedback){feedback.hidden=false;feedback.textContent='Age unit selected. Re-enter the age so the number cannot silently inherit an unknown unit.';}}previousAgeUnit=nextUnit;updateAgeConstraints();updateLive();});
  document.getElementById('pedi-edit').addEventListener('click',()=>{document.getElementById('pedi-result').hidden=true;reportDirty=false;if(feedback){feedback.hidden=true;feedback.textContent='';}root.scrollIntoView({behavior:'smooth',block:'start'});});
  document.getElementById('pedi-print').addEventListener('click',()=>{if(reportDirty||resultPanel.hidden){if(feedback){feedback.hidden=false;feedback.textContent='The report is not current. Generate a new interpretation before printing.';}return;}window.print();});
  // Quick Core / Core+ / Advanced are additive views; no legacy fields are deleted.
  const modeButtons=[...root.querySelectorAll('[data-pedi-mode]')];
  const corePlusPanel=document.getElementById('pedi-coreplus');
  const advancedPanels=['pedi-morph-extra','pedi-additional-extra']
    .map(id=>document.getElementById(id)).filter(Boolean);
  const clinicalPanel=document.getElementById('pedi-clinical-extra');
  const cplusSteps=[...root.querySelectorAll('[data-cplus-step]')];
  let activeCplusStep=1;
  function showCplusStep(step){
    activeCplusStep=Math.max(1,Math.min(5,step));
    cplusSteps.forEach(panel=>{panel.hidden=Number(panel.dataset.cplusStep)!==activeCplusStep;});
    const names=['Atrial activity and P-wave detail','AV conduction and PR behaviour','QRS morphology and ectopy','Voltage, Q waves and ST segment','T/U waves and supporting context'];
    document.getElementById('pedi-cplus-step-label').textContent=activeCplusStep+' / 5';
    document.getElementById('pedi-cplus-status').textContent='Screen '+activeCplusStep+' of 5';
    document.getElementById('pedi-cplus-caption').textContent=names[activeCplusStep-1];
    document.getElementById('pedi-cplus-prev').disabled=activeCplusStep===1;
    document.getElementById('pedi-cplus-next').textContent=activeCplusStep===5?'Core+ complete':'Next';
  }
  function setPediatricMode(mode){
    const selected=['quick','coreplus','advanced'].includes(mode)?mode:'quick';
    corePlusPanel.hidden=selected==='quick';
    advancedPanels.forEach(panel=>{
      panel.hidden=selected!=='advanced';
      if(selected==='advanced')panel.open=true;
    });
    if(clinicalPanel){clinicalPanel.hidden=false;clinicalPanel.open=selected==='advanced';}
    modeButtons.forEach(button=>{
      const active=button.dataset.pediMode===selected;
      button.classList.toggle('is-active',active);
      button.setAttribute('aria-pressed',active?'true':'false');
    });
    if(selected!=='quick')showCplusStep(activeCplusStep);
  }
  modeButtons.forEach(button=>button.addEventListener('click',()=>setPediatricMode(button.dataset.pediMode)));
  document.getElementById('pedi-cplus-prev').addEventListener('click',()=>showCplusStep(activeCplusStep-1));
  document.getElementById('pedi-cplus-next').addEventListener('click',()=>{
    if(activeCplusStep<5)showCplusStep(activeCplusStep+1);
    else {const target=document.getElementById('pedi-interpret');target.scrollIntoView({behavior:'smooth',block:'center'});}
  });
  showCplusStep(1);
  setPediatricMode('quick');
  syncCalibrationPreset();   updateLive();
  window.ShbacePaediatricECGInterpreter={analyse,getData,validateInput,rateComparison,courseHRForAge};
})();
