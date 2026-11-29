(() => {
  'use strict';

  const $ = (selector, scope=document) => scope.querySelector(selector);
  const el = (tag, className='', text='') => {
    const node=document.createElement(tag);
    if(className) node.className=className;
    if(text) node.textContent=text;
    return node;
  };
  const appendText = (target, tag, className, text) => {
    const node=el(tag,className,text);
    target.append(node);
    return node;
  };
  const makeModule = (panelId,id,title,kicker,description) => {
    const panel=document.getElementById('panel-'+panelId);
    if(!panel || document.getElementById(id)) return null;
    const details=el('details','ecg-advanced-module');
    details.id=id;
    const summary=el('summary','ecg-advanced-summary');
    const icon=el('span','ecg-advanced-icon');
    icon.setAttribute('aria-hidden','true');
    icon.innerHTML='<svg viewBox="0 0 24 24" focusable="false"><path d="M4 12h4l2-5 4 10 2-5h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const copy=el('span','ecg-advanced-summary-copy');
    copy.append(el('strong','',title),el('span','ecg-advanced-summary-description',description));
    const chevron=el('span','ecg-advanced-chevron','›');
    chevron.setAttribute('aria-hidden','true');
    summary.append(icon,copy,chevron);
    const body=el('div','ecg-advanced-body');
    details.append(summary,body);
    panel.append(details);
    return body;
  };
  const show = (node,html) => { node.hidden=false; node.replaceChildren(); node.insertAdjacentHTML('beforeend',html); };
  const hide = node => { node.hidden=true; node.replaceChildren(); };
  const safeCases = () => Array.isArray(window.MEDARA_ECG_CLINICAL_CASES) ? window.MEDARA_ECG_CLINICAL_CASES : [];

  function mountMiLocalisation() {
    const body=makeModule('leads','ecg-mi-localisation','MI localisation lab','12-LEAD ECG · MODULE 01','Select a regional pattern, identify the contiguous lead group, then connect the ECG territory with the likely coronary supply. Coronary dominance and individual anatomy vary.');
    if(!body)return;
    body.innerHTML = '<div class="ecg-advanced-controls"><label>Teaching pattern<select id="ecg-mi-pattern"><option value="inferior">Inferior wall</option><option value="anteroseptal">Anteroseptal / anterior</option><option value="lateral">Lateral wall</option><option value="posterior">Posterior wall</option><option value="right-ventricular">Right ventricular involvement</option></select></label><button type="button" class="ecg-advanced-button" id="ecg-mi-reveal">Show localisation</button></div><div id="ecg-mi-result" class="ecg-advanced-result" hidden aria-live="polite"></div><div class="ecg-advanced-note">Use contiguous leads and reciprocal changes. A territory map suggests a distribution; it does not prove the culprit artery or replace urgent clinical assessment.</div>';
    const patterns={
      inferior:{title:'Inferior territory',leads:'II, III, aVF',artery:'Usually RCA in right-dominant circulation; LCx is also possible, especially with left dominance.',clue:'Compare ST elevation in III with II and look for reciprocal ST depression in I and aVL. Consider right-sided leads when right-ventricular infarction is suspected.',extra:'A proximal RCA lesion may involve the right ventricle. Do not infer the artery from lead location alone.'},
      anteroseptal:{title:'Septal / anterior territory',leads:'V1–V2 (septal) and V3–V4 (anterior)',artery:'Most often LAD and its septal / diagonal branches.',clue:'Assess the full V1–V4 distribution, R-wave progression and reciprocal or extending changes in adjacent leads.',extra:'A large LAD territory can extend beyond the classic V1–V4 grouping; describe the observed lead distribution precisely.'},
      lateral:{title:'Lateral territory',leads:'I, aVL, V5–V6',artery:'LCx / obtuse marginal branches or diagonal branches of the LAD.',clue:'Look for concordant regional change across more than one lateral lead and compare inferior leads for reciprocal changes.',extra:'High-lateral changes may be most evident in I and aVL; a small territory can be subtle.'},
      posterior:{title:'Posterior territory',leads:'V7–V9 for direct posterior views; inspect V1–V3 for reciprocal changes.',artery:'Often LCx; RCA posterolateral branches are also possible.',clue:'Horizontal ST depression in V1–V3 with relatively tall R waves and upright T waves can be a reciprocal posterior pattern. Confirm with posterior leads where indicated.',extra:'A standard 12-lead ECG can miss a posterior infarction if posterior leads are not recorded.'},
      'right-ventricular':{title:'Right ventricular involvement',leads:'Right-sided chest leads, especially V3R–V4R; interpret with inferior leads.',artery:'Usually proximal RCA, depending on coronary dominance and anatomy.',clue:'In a patient with inferior infarction, ST elevation in V4R supports right-ventricular involvement.',extra:'Right-sided lead placement is different from the standard left precordial positions. Record the lead set used.'}
    };
    $('#ecg-mi-reveal',body).addEventListener('click',()=>{
      const p=patterns[$('#ecg-mi-pattern',body).value];
      show($('#ecg-mi-result',body),'<h3>'+p.title+'</h3><dl><dt>Lead distribution</dt><dd>'+p.leads+'</dd><dt>Likely coronary supply</dt><dd>'+p.artery+'</dd><dt>Interpretation clue</dt><dd>'+p.clue+'</dd></dl><p>'+p.extra+'</p>');
    });
    const quick=el('div','ecg-advanced-grid');
    [
      ['Inferior','II · III · aVF'],['Septal','V1 · V2'],['Anterior','V3 · V4'],
      ['Lateral','I · aVL · V5 · V6'],['Posterior','V7 · V8 · V9'],['Right ventricle','V3R · V4R']
    ].forEach(([name,leads])=>{const card=el('article','ecg-advanced-mini-card');card.append(el('strong','',name),el('span','',leads));quick.append(card);});
    body.append(quick);
    const quizSection=el('section','ecg-report-block');
    quizSection.innerHTML='<h3>MI localisation - quick clinical check</h3><p id="ecg-mi-quiz-question"></p><div id="ecg-mi-quiz-options" class="ecg-advanced-controls"></div><p id="ecg-mi-quiz-feedback" class="ecg-advanced-result" hidden role="status"></p><button type="button" class="ecg-advanced-button" id="ecg-mi-quiz-next" hidden>Next question</button><p id="ecg-mi-quiz-score" class="ecg-advanced-note">Score: 0 / 4</p>';
    body.append(quizSection);
    const miQuestions=[
      {q:'ST elevation in II, III and aVF localises to which territory?',o:['Inferior','Anterior','High lateral','Septal'],a:0,w:'II, III and aVF are the inferior leads. Compare III with II and inspect I/aVL for reciprocal depression.'},
      {q:'Which standard precordial leads are conventionally called septal?',o:['V1-V2','V3-V4','V5-V6','V2-V4'],a:0,w:'V1-V2 are septal; V3-V4 are anterior. The distinction matters when describing regional patterns.'},
      {q:'Horizontal ST depression in V1-V3 with tall R waves should raise suspicion for which reciprocal pattern?',o:['Posterior infarction','Inferior infarction','Lateral infarction','Right-ventricular infarction'],a:0,w:'Posterior injury may appear as reciprocal ST depression and tall R waves in V1-V3; obtain V7-V9 when indicated.'},
      {q:'In a patient with inferior STEMI, which additional lead is particularly useful for detecting right-ventricular involvement?',o:['V4R','V6','aVL','V8'],a:0,w:'Right-sided lead V4R is particularly useful when right-ventricular infarction is suspected in the setting of inferior STEMI.'}
    ];
    let miIndex=0,miScore=0;
    const renderMiQuestion=()=>{const q=miQuestions[miIndex],host=$('#ecg-mi-quiz-options',body);$('#ecg-mi-quiz-question',body).textContent='Question '+(miIndex+1)+' of '+miQuestions.length+'. '+q.q;host.replaceChildren();const order=q.o.map((value,index)=>({value,index}));for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}order.forEach(({value,index})=>{const b=el('button','ecg-advanced-button',value,host);b.type='button';b.dataset.answer=String(index);});$('#ecg-mi-quiz-feedback',body).hidden=true;$('#ecg-mi-quiz-next',body).hidden=true;};
    $('#ecg-mi-quiz-options',body).addEventListener('click',e=>{const b=e.target.closest('button[data-answer]');if(!b)return;const q=miQuestions[miIndex],ok=Number(b.dataset.answer)===q.a;if(ok)miScore++;quizSection.querySelectorAll('button[data-answer]').forEach(x=>{x.disabled=true;x.classList.toggle('is-correct',Number(x.dataset.answer)===q.a);x.classList.toggle('is-wrong',x===b&&!ok);});const f=$('#ecg-mi-quiz-feedback',body);f.hidden=false;f.textContent=(ok?'Correct. ':'Not quite. ')+q.w;$('#ecg-mi-quiz-score',body).textContent='Score: '+miScore+' / '+(miIndex+1);$('#ecg-mi-quiz-next',body).hidden=false;$('#ecg-mi-quiz-next',body).textContent=miIndex===miQuestions.length-1?'Restart quiz':'Next question';});
    $('#ecg-mi-quiz-next',body).addEventListener('click',()=>{if(miIndex===miQuestions.length-1){miIndex=0;miScore=0;}else miIndex++;renderMiQuestion();$('#ecg-mi-quiz-score',body).textContent='Score: '+miScore+' / 4';});
    renderMiQuestion();
    const sources=appendText(body,'p','ecg-advanced-source','Reference map: American Heart Association, 12-lead ECG lead-territory teaching diagram. Coronary associations are probabilistic, not one-to-one.');
    const link=el('a','','Open AHA lead-territory reference');link.href='https://www.heart.org/-/media/data-import/downloadables/d/c/7/ekg-in-stemi-ucm_497584.pdf';link.target='_blank';link.rel='noopener';sources.append(' ',link);
  }

  function mountArtifacts() {
    const body=makeModule('leads','ecg-technical-errors','ECG artefacts & technical errors','12-LEAD ECG · MODULE 02','Separate a true cardiac signal from recording artefact, electrode error and calibration problems before interpreting morphology.');
    if(!body)return;
    body.innerHTML='<div class="ecg-advanced-controls"><label>Recording scenario<select id="ecg-artifact-case"><option value="baseline">The baseline slowly drifts up and down</option><option value="muscle">Fine, irregular high-frequency noise obscures the trace</option><option value="mains">A regular fine oscillation appears throughout the recording</option><option value="limb">Lead I is unexpectedly inverted and aVR appears unusually positive</option><option value="precordial">V1–V2 look unlike prior tracings and R-wave progression is inconsistent</option><option value="calibration">The calibration pulse or printed speed does not match the assumed settings</option></select></label><label>Likely explanation<select id="ecg-artifact-answer"><option value="">Choose an explanation</option><option value="baseline">Baseline wander</option><option value="muscle">Muscle / tremor artefact</option><option value="mains">Power-line interference</option><option value="limb">Limb-lead reversal</option><option value="precordial">Incorrect precordial electrode placement</option><option value="calibration">Speed or gain / calibration error</option></select></label><button type="button" class="ecg-advanced-button" id="ecg-artifact-check">Check</button></div><div id="ecg-artifact-feedback" class="ecg-advanced-result" hidden role="status"></div>';
    const records={
      baseline:{answer:'baseline',why:'Slow baseline movement is typical of baseline wander, commonly related to respiration, movement, loose electrodes or poor skin contact.',fix:'Ask the patient to relax, improve skin preparation and electrode contact, secure cables and repeat the recording if needed.'},
      muscle:{answer:'muscle',why:'Skeletal-muscle activity produces irregular, often high-frequency noise. Shivering, tremor, tension and movement are common contributors.',fix:'Warm and support the patient, reduce muscle tension and movement, check cable security, and repeat the tracing.'},
      mains:{answer:'mains',why:'A regular fine oscillation across the trace suggests electrical interference from the mains supply or nearby equipment.',fix:'Check the electrical environment, cable routing, equipment grounding and filter settings; do not use filters to conceal clinically relevant signal.'},
      limb:{answer:'limb',why:'Unexpected inversion of lead I with an unexpectedly positive aVR should prompt a check for right-arm / left-arm reversal, while considering true axis or dextrocardia patterns.',fix:'Verify limb-electrode identity and position, then repeat the ECG. Check all limb leads and clinical context before concluding.'},
      precordial:{answer:'precordial',why:'Incorrect V1–V2 intercostal-space placement and inconsistent V4–V6 positioning can alter P waves, QRS morphology and R-wave progression.',fix:'Locate the sternal angle and count intercostal spaces; place V1/V2 accurately, then position V4 before V3 and V5/V6 on the correct horizontal level.'},
      calibration:{answer:'calibration',why:'Incorrect paper speed or gain changes apparent interval duration or voltage. A tracing cannot be measured reliably without confirming calibration.',fix:'Check the printed speed (commonly 25 mm/s) and gain (commonly 10 mm/mV), calibration pulse and device annotations before measuring.'}
    };
    $('#ecg-artifact-check',body).addEventListener('click',()=>{
      const scenario=records[$('#ecg-artifact-case',body).value],chosen=$('#ecg-artifact-answer',body).value;
      if(!chosen){$('#ecg-artifact-feedback',body).textContent='Choose an explanation first.';$('#ecg-artifact-feedback',body).hidden=false;return;}
      const correct=chosen===scenario.answer;
      show($('#ecg-artifact-feedback',body),'<strong>'+(correct?'Correct identification':'Not quite — review the signal')+'</strong><p>'+scenario.why+'</p><p><b>Next check:</b> '+scenario.fix+'</p>');
      $('#ecg-artifact-feedback',body).classList.toggle('is-correct',correct);
    });
  }

  function mountDrugPatterns() {
    const body=makeModule('changes','ecg-drug-patterns','Drug-induced ECG patterns','ECG CHANGES · MODULE 03','Recognise how common medication groups alter rate, conduction, depolarisation or repolarisation. The same ECG pattern can have non-drug causes.');
    if(!body)return;
    body.innerHTML='<div class="ecg-advanced-controls"><label>Drug / drug group<select id="ecg-drug-select"><option value="digoxin">Digoxin</option><option value="qt">QT-prolonging medicines</option><option value="sodium">Sodium-channel blockade</option><option value="class1c">Class IC antiarrhythmics</option><option value="avnode">AV-nodal slowing medicines</option><option value="class1a">Class IA antiarrhythmics</option></select></label></div><article id="ecg-drug-detail" class="ecg-advanced-result" aria-live="polite"></article>';
    const data={
      digoxin:{title:'Digoxin: effect is not the same as toxicity',pattern:'Therapeutic effect may show scooped, down-sloping ST depression, T-wave flattening or inversion, and a shortened QT. PR prolongation can occur through increased vagal effect.',mechanism:'Inhibits Na⁺/K⁺-ATPase and increases intracellular calcium; it also increases vagal influence on AV nodal conduction.',danger:'Toxicity can produce many rhythms, including atrial tachycardia with AV block, junctional rhythms, AV block and ventricular arrhythmias (classically bidirectional VT). ECG appearance alone cannot diagnose toxicity; correlate with symptoms, level, renal function and electrolytes.'},
      qt:{title:'Medicines that prolong repolarisation / QT',pattern:'QTc prolongation may increase risk of torsades de pointes, especially with multiple risk factors. Examples include sotalol or dofetilide, some macrolides and fluoroquinolones, some antipsychotics, and methadone.',mechanism:'Reduced outward repolarising current or other effects delay ventricular repolarisation; the precise mechanism differs by drug.',danger:'Review the full medication list, QT measurement, heart rate, potassium, magnesium, calcium, renal function and interacting medicines. Risk is not identical across agents; amiodarone can prolong QT but has a lower torsades risk than some other class III agents.'},
      sodium:{title:'Sodium-channel blockade',pattern:'Slowed ventricular depolarisation can widen the QRS. In tricyclic antidepressant toxicity, a prominent terminal R wave in aVR and a wide QRS are important warning findings.',mechanism:'Fast sodium-channel inhibition slows phase-0 upstroke and conduction through atrial, His–Purkinje and ventricular tissue.',danger:'A broad QRS or terminal aVR abnormality in a suspected overdose is an emergency toxicology problem; do not use the ECG pattern alone to identify the ingested substance.'},
      class1c:{title:'Class IC: flecainide and propafenone',pattern:'PR and QRS can lengthen because conduction slows; QRS widening may become more evident as heart rate increases.',mechanism:'Potent use-dependent fast sodium-channel blockade slows conduction through the myocardium.',danger:'Compare with baseline ECG and medication history. New marked QRS widening, syncope or a new arrhythmia needs urgent clinical review.'},
      avnode:{title:'AV-nodal slowing: beta-blockers and non-DHP calcium-channel blockers',pattern:'Sinus bradycardia, PR prolongation or varying degrees of AV block may occur, particularly with interacting drugs or impaired clearance.',mechanism:'Reduced sympathetic drive or L-type calcium-current inhibition slows SA-node automaticity and AV nodal conduction.',danger:'Consider dose, combinations, renal/hepatic function where relevant, and other causes of bradycardia. Do not attribute a new block to medication without clinical assessment.'},
      class1a:{title:'Class IA: quinidine and procainamide',pattern:'Both QRS widening and QT prolongation may occur, reflecting effects on depolarisation and repolarisation.',mechanism:'Sodium-channel blockade slows conduction; potassium-channel effects prolong repolarisation.',danger:'Interpret PR, QRS and QT together and consider proarrhythmic risk, interactions and electrolytes.'}
    };
    const render=()=>{const d=data[$('#ecg-drug-select',body).value];show($('#ecg-drug-detail',body),'<h3>'+d.title+'</h3><dl><dt>ECG pattern</dt><dd>'+d.pattern+'</dd><dt>Mechanism</dt><dd>'+d.mechanism+'</dd><dt>Clinical caution</dt><dd>'+d.danger+'</dd></dl>');};
    $('#ecg-drug-select',body).addEventListener('change',render);render();
    appendText(body,'p','ecg-advanced-source','Teaching point: distinguish a characteristic drug effect from a toxic syndrome; confirm the medication, dose, timing and clinical context.');
  }

  function mountFascicularBlocks() {
    const body=makeModule('conduction','ecg-fascicular-blocks','Fascicular & bifascicular blocks','CONDUCTION & INTERVALS - MODULE 04','Prerequisites: determine the frontal QRS axis and recognise complete RBBB before diagnosing a fascicular block. In adults, typical RBBB has QRS >=120 ms, an rsR-prime pattern in V1-V2 and a broad terminal S wave in I/V6. Use age-specific QRS and axis references in children; axis alone is not enough.');
    if(!body)return;
    body.innerHTML='<div class="ecg-advanced-controls"><label>Conduction pattern<select id="ecg-fascicular-select"><option value="lafb">Left anterior fascicular block (LAFB)</option><option value="lpfb">Left posterior fascicular block (LPFB)</option><option value="rbbb-lafb">RBBB + LAFB</option><option value="rbbb-lpfb">RBBB + LPFB</option></select></label></div><article id="ecg-fascicular-detail" class="ecg-advanced-result" aria-live="polite"></article><div class="ecg-advanced-note">A prolonged PR interval with bifascicular block does not by itself prove disease in the third fascicle: AV nodal delay can also prolong PR. Correlate with symptoms, prior ECGs and specialist assessment.</div>';
    const data={
      lafb:{title:'Left anterior fascicular block',axis:'Left axis deviation, commonly about -45 to -90 degrees in adults; use age-specific limits in children.',morphology:'qR in I and aVL, with rS complexes in II, III and aVF; QRS is usually not markedly wide unless another conduction defect coexists.',exclude:'Exclude other causes of left axis deviation, including inferior infarction, LVH, and normal variants. Do not diagnose LAFB from axis alone.'},
      lpfb:{title:'Left posterior fascicular block',axis:'Right axis deviation, commonly beyond +90 degrees in adults; use age-specific limits in children.',morphology:'rS in I and aVL with qR in III and aVF; QRS is usually not markedly wide unless another defect coexists.',exclude:'LPFB is uncommon. Exclude right ventricular hypertrophy, lateral infarction, pulmonary disease and normal age-related axis variation; paediatric axis differs from adult axis.'},
      'rbbb-lafb':{title:'Bifascicular block: RBBB + LAFB',axis:'Right bundle branch block morphology plus left axis deviation consistent with LAFB.',morphology:'RBBB pattern (typically QRS >=120 ms in adults, rsR-prime in V1-V2 and a broad terminal S wave in I and V6) together with the LAFB limb-lead pattern. Use age-specific QRS limits in children.',exclude:'Assess syncope or presyncope urgently in context. The ECG combination does not automatically mean complete AV block.'},
      'rbbb-lpfb':{title:'Bifascicular block: RBBB + LPFB',axis:'RBBB morphology plus right axis deviation consistent with LPFB.',morphology:'RBBB pattern together with rS in I/aVL and qR in III/aVF.',exclude:'Confirm there is no alternative cause of right axis deviation; true RBBB + LPFB is uncommon and needs careful review.'}
    };
    const render=()=>{const d=data[$('#ecg-fascicular-select',body).value];show($('#ecg-fascicular-detail',body),'<h3>'+d.title+'</h3><dl><dt>Axis clue</dt><dd>'+d.axis+'</dd><dt>Limb-lead / QRS pattern</dt><dd>'+d.morphology+'</dd><dt>Diagnostic exclusions</dt><dd>'+d.exclude+'</dd></dl>');};
    $('#ecg-fascicular-select',body).addEventListener('change',render);render();
  }


  function mountTachycardiaAlgorithm() {
    const body=makeModule('rhythms','ecg-tachy-algorithms','Paediatric tachycardia interpretation pathway','PAEDIATRIC RHYTHMS · INTERPRETATION','Work from ECG evidence, not the heart-rate number alone. Compare atrial activity, AV relationship, onset, variability, QRS width and clinical context.');
    if(!body)return;
    body.innerHTML = [
      '<div class="ecg-rhythm-pathway">',
      '<div class="ecg-rhythm-section-title">1 · Patient and rhythm data</div>',
      '<div class="ecg-rhythm-form">',
      '<label>Age group<select id="ecg-tach-age"><option value="infant">Infant · 1 month to under 1 year</option><option value="child" selected>Child · 1 to under 12 years</option><option value="adolescent">Adolescent · 12 to 18 years</option></select></label>',
      '<label>Measured heart rate (bpm)<input id="ecg-tach-hr" type="number" min="1" max="350" placeholder="e.g. 220"></label>',
      '<label>Pulse present?<select id="ecg-tach-pulse"><option value="yes" selected>Yes · pulse present</option><option value="no">No · pulseless</option><option value="uncertain">Uncertain · reassess immediately</option></select></label>',
      '<label>Clinical state (altered mental status, shock or hypotension?)<select id="ecg-tach-stability"><option value="stable" selected>No cardiopulmonary compromise identified</option><option value="compromised">Cardiopulmonary compromise present</option></select></label>',
      '<label>QRS duration<select id="ecg-tach-width"><option value="narrow">Narrow · ≤ 90 ms</option><option value="wide">Wide · &gt; 90 ms</option><option value="unknown">Not measured / uncertain</option></select></label>',
      '<label>Ventricular rhythm<select id="ecg-tach-regularity"><option value="regular">Regular</option><option value="irregular">Irregular</option><option value="uncertain">Uncertain</option></select></label></div>',
      '<div class="ecg-rhythm-section-title">2 · ECG features that separate the diagnoses</div>',
      '<div class="ecg-rhythm-form">',
      '<label>Atrial activity / P waves<select id="ecg-tach-pwaves"><option value="sinus">Normal sinus P wave before each QRS</option><option value="absent">P waves absent or hidden in QRS</option><option value="abnormal">Abnormal non-sinus P-wave morphology</option><option value="retrograde">Retrograde P waves</option><option value="flutter">Flutter waves / saw-tooth atrial activity</option><option value="fibrillatory">No discrete P waves · fibrillatory baseline</option><option value="multiple">Different P-wave shapes (multiple morphologies)</option><option value="unclear" selected>Not assessed / unclear</option></select></label>',
      '<label>Relationship between P waves and QRS<select id="ecg-tach-av"><option value="one-to-one">One P for each QRS (1:1)</option><option value="variable">Variable number of P waves conducted</option><option value="atrial-more">More atrial waves than QRS complexes</option><option value="dissociation">AV dissociation · P and QRS independent</option><option value="unclear" selected>Not assessed / unclear</option></select></label>',
      '<label>How did the tachycardia start?<select id="ecg-tach-onset"><option value="gradual">Gradual increase / decrease</option><option value="sudden">Sudden onset and offset</option><option value="unknown" selected>Unknown</option></select></label>',
      '<label>Beat-to-beat rate pattern<select id="ecg-tach-variability"><option value="variable">Rate varies over time</option><option value="fixed">Very fixed / nearly identical RR intervals</option><option value="irregular">Irregularly irregular</option><option value="unknown" selected>Not assessed</option></select></label>',
      '<label>Additional ECG clue<select id="ecg-tach-clue"><option value="none" selected>None / not assessed</option><option value="preexcitation">Delta wave or known ventricular pre-excitation</option><option value="longqt">Prolonged QT before polymorphic wide-complex rhythm</option><option value="polymorphic">QRS morphology changes / twisting axis</option><option value="bbb">Known bundle-branch block or same wide morphology on baseline ECG</option><option value="capture">Capture or fusion beats</option></select></label>',
      '<label>Clinical context<select id="ecg-tach-context"><option value="trigger">Fever, pain, crying, dehydration or physiological stress</option><option value="hypoxia">Hypoxia, respiratory distress or shock</option><option value="postop">After cardiac surgery / known congenital heart disease</option><option value="none" selected>No clear trigger known</option><option value="unknown">Not yet assessed</option></select></label></div>',
      '<div class="ecg-rhythm-actions"><button type="button" class="ecg-advanced-button" id="ecg-tach-decision">Interpret the ECG pattern</button><button type="button" class="ecg-advanced-button is-secondary" id="ecg-tach-reset">Reset fields</button></div>',
      '<div id="ecg-tach-result" class="ecg-advanced-result ecg-rhythm-result" hidden aria-live="polite"></div>',
      '<div class="ecg-rhythm-note"><strong>Important:</strong> HR thresholds are clues, not diagnoses. The classic PALS rate clues are around ≥220/min in infants and ≥180/min in children. A sinus P wave, AV relationship, onset, variability and clinical cause may outweigh the rate clue. Newborns younger than 28 days require neonatal-specific assessment.</div></div>'
    ].join('');
    const $id=id=>document.getElementById(id);
    const read=()=>({age:$id('ecg-tach-age').value,hr:Number($id('ecg-tach-hr').value),pulse:$id('ecg-tach-pulse').value,stability:$id('ecg-tach-stability').value,width:$id('ecg-tach-width').value,regularity:$id('ecg-tach-regularity').value,p:$id('ecg-tach-pwaves').value,av:$id('ecg-tach-av').value,onset:$id('ecg-tach-onset').value,variability:$id('ecg-tach-variability').value,clue:$id('ecg-tach-clue').value,context:$id('ecg-tach-context').value});
    const analyse=d=>{
      const limit=d.age==='infant'?220:180;
      const rateKnown=Number.isFinite(d.hr)&&d.hr>0;
      const aboveRateClue=rateKnown&&d.hr>=limit;
      const rateLine=rateKnown
        ? 'Measured HR '+d.hr+' bpm; '+(aboveRateClue?'at or above':'below')+' the commonly used '+limit+' bpm age-group clue. This supports probability but does not diagnose a rhythm by itself.'
        : 'Heart rate not entered; age-related rate support cannot be assessed.';
      const evidence=[rateLine];
      const conflicts=[];
      if(d.regularity==='regular'&&d.variability==='irregular') conflicts.push('Ventricular rhythm is marked regular, but the beat-to-beat pattern is marked irregular.');
      if(d.regularity==='irregular'&&d.variability==='fixed') conflicts.push('Ventricular rhythm is marked irregular, but the beat-to-beat pattern is marked very fixed.');
      if(d.p==='sinus'&&d.av==='dissociation') conflicts.push('Normal sinus P waves with AV dissociation do not fit a simple 1:1 sinus tachycardia pattern.');
      if(d.p==='absent'&&d.av==='one-to-one') conflicts.push('P waves are marked absent, but a 1:1 P-to-QRS relationship is also selected.');
      const finish=(diagnosis,certainty,differentials,next)=>{
        if(conflicts.length){
          evidence.push('Data consistency check: '+conflicts.join(' '));
          certainty='Provisional — selected findings conflict; re-check the ECG before accepting the rhythm label.';
          next.unshift('Resolve the conflicting selections by reviewing the same rhythm strip and confirming P waves, RR intervals and AV relationship.');
        }
        return {diagnosis,certainty,evidence,differentials,next};
      };
      if(d.pulse==='no')return {diagnosis:'Pulseless cardiac arrest pathway',certainty:'Not a pulse-present tachycardia case',evidence:['No pulse selected.'],differentials:['This is not a differential diagnosis step: use the paediatric cardiac-arrest algorithm.'],next:['Identify the arrest rhythm and follow the emergency resuscitation protocol.'],action:'Activate emergency resuscitation support immediately.'};
      if(d.pulse==='uncertain')return {diagnosis:'Pulse status must be confirmed immediately',certainty:'No rhythm-specific conclusion until pulse is established',evidence:['Pulse status is uncertain.'],differentials:['Pulseless cardiac arrest if no pulse is present.'],next:['Assess pulse and perfusion without delaying resuscitation.'],action:'Call for immediate clinical help; if no pulse is present, use the cardiac-arrest pathway.'};
      if(d.width==='unknown'||d.regularity==='uncertain'){
        evidence.push('QRS width or ventricular regularity is not established, so the rhythm cannot yet be assigned to a narrow/wide or regular/irregular pathway.');
        return finish('Undifferentiated tachycardia — more ECG information required','Insufficient evidence to rank a mechanism reliably',[
          'Re-entry SVT — consider if the QRS is narrow and regular, with absent/retrograde P waves and a fixed RR pattern.',
          'Sinus tachycardia — consider if normal sinus P waves precede each QRS and the rate responds to a physiological trigger.',
          'Focal atrial tachycardia or atrial flutter — consider if atrial activity is abnormal or there are more atrial waves than QRS complexes.',
          'Ventricular tachycardia — must be considered if the QRS is wide.'
        ],['Measure QRS duration and inspect several consecutive RR intervals.','Identify P waves and their relationship to QRS complexes.']);
      }
      if(d.width==='wide'){
        if(d.regularity==='irregular'){
          if(d.clue==='longqt'||d.clue==='polymorphic'){
            evidence.push(d.clue==='longqt'?'A prolonged QT before the rhythm is selected.':'Changing QRS morphology / twisting axis is selected.');
            return finish('Polymorphic ventricular tachycardia is suspected'+(d.clue==='longqt'?' · torsades de pointes if QT is prolonged':''),'High-risk wide-complex pattern; confirm the tracing and QT context',[
              'Pre-excited atrial fibrillation — especially if ventricular pre-excitation is present; this is a dangerous alternative.',
              'Atrial fibrillation with aberrant conduction — possible if there is no pre-excitation.',
              'Other polymorphic ventricular arrhythmia — consider the clinical context and QT interval.'
            ],['Review QRS morphology beat by beat, the QT interval, delta waves and atrial activity.','Obtain urgent expert review; do not assume an irregular wide rhythm is benign.']);
          }
          if(d.clue==='preexcitation'){
            evidence.push('Irregular wide rhythm with a pre-excitation clue.');
            return finish('Pre-excited atrial fibrillation is suspected','High-risk pattern requiring urgent expert review',[
              'Polymorphic ventricular tachycardia — consider if QRS morphology changes beat to beat.',
              'Atrial fibrillation with aberrant conduction — possible if pre-excitation is not confirmed.'
            ],['Review the baseline ECG for pre-excitation and inspect QRS morphology beat by beat.','Avoid assuming ordinary narrow-complex AF or selecting routine AV-nodal blockade from this pathway.']);
          }
          return finish('Irregular wide-complex tachycardia — dangerous causes must be excluded','Mechanism cannot be distinguished from the supplied features',[
            'Pre-excited atrial fibrillation — particularly if a delta wave or known accessory pathway exists.',
            'Polymorphic VT / torsades — assess QT and changing QRS morphology.',
            'Atrial fibrillation with aberrant conduction — possible, but should not be assumed before excluding dangerous alternatives.'
          ],['Review QRS morphology beat by beat, QT interval, delta wave and atrial activity.','Obtain urgent expert consultation.']);
        }
        if(d.av==='dissociation'||d.clue==='capture'||d.clue==='polymorphic'){
          evidence.push(d.av==='dissociation'?'AV dissociation is selected.':d.clue==='capture'?'Capture / fusion beats are selected.':'Changing QRS morphology is selected.');
          return finish('Ventricular tachycardia is strongly suspected','Ventricular-origin clues are present; expert confirmation is still required',[
            'SVT with aberrant conduction — remains a differential for wide-complex tachycardia.',
            'Antidromic AVRT — consider if an accessory pathway is known or pre-excitation is present.'
          ],['Inspect AV dissociation, capture/fusion beats, baseline ECG and QRS morphology.','Do not label a wide rhythm as SVT from rate alone.']);
        }
        if(d.clue==='preexcitation'){
          evidence.push('Pre-excitation is selected in a regular wide-complex rhythm.');
          return finish('Pre-excited tachycardia — antidromic AVRT is possible','Accessory-pathway mechanism is supported but VT remains an important alternative',[
            'Monomorphic VT — must be excluded in a wide-complex tachycardia.',
            'SVT with aberrant conduction — consider the baseline bundle-branch pattern.'
          ],['Compare with the baseline ECG and inspect for AV dissociation or capture/fusion beats.','Seek urgent expert consultation.']);
        }
        evidence.push('A regular wide-complex tachycardia is present; the exact mechanism is not established.');
        return finish('Regular wide-complex tachycardia — treat as potentially ventricular until reviewed','Insufficient discriminating evidence to confirm VT or SVT with aberrancy',[
          'Monomorphic VT — important diagnosis to exclude first.',
          'SVT with aberrant conduction — a common paediatric cause of wide-complex tachycardia.',
          'Antidromic AVRT — consider with an accessory pathway.'
        ],['Inspect AV dissociation, capture/fusion beats, baseline QRS morphology and pre-excitation.','Obtain urgent expert consultation before rhythm-specific drug decisions.']);
      }

      const sinusTrigger=d.context==='trigger'||d.context==='hypoxia';
      const postop=d.context==='postop';
      if(d.regularity==='regular'){
        const scores=[
          {key:'reentry',label:'Re-entry SVT (AVRT / AVNRT)',score:1+(d.p==='absent'||d.p==='retrograde'?3:d.p==='sinus'?-3:['abnormal','flutter','fibrillatory','multiple'].includes(d.p)?-1.5:0)+(d.onset==='sudden'?2:d.onset==='gradual'?-0.5:0)+(d.variability==='fixed'?2:d.variability==='variable'?-1.5:d.variability==='irregular'?-2:0)+(aboveRateClue?1:rateKnown?-0.5:0)+(sinusTrigger?-0.5:0)+(postop?-1:0)+(d.clue==='preexcitation'?1:0),reason:'Absent/retrograde P waves, abrupt onset, fixed RR intervals and a rate above the age-related clue support re-entry; no single one of these findings is mandatory.'},
          {key:'sinus',label:'Sinus tachycardia',score:(d.p==='sinus'?4:-2)+(d.av==='one-to-one'?2:['dissociation','atrial-more','variable'].includes(d.av)?-2:0)+(d.onset==='gradual'?1.5:d.onset==='sudden'?-2:0)+(d.variability==='variable'?1.5:d.variability==='fixed'?-1:0)+(sinusTrigger?2:0)+(rateKnown&&!aboveRateClue?0.5:0)+(postop?-0.5:0),reason:'Normal sinus P waves with 1:1 conduction, a gradual or variable rate and a plausible physiological trigger support a sinus mechanism.'},
          {key:'atrial',label:'Focal atrial tachycardia',score:(d.p==='abnormal'?3:d.p==='multiple'?1:d.p==='sinus'?-2:0)+(d.onset==='gradual'?1.5:d.onset==='sudden'?-0.5:0)+(d.av==='variable'?2:d.av==='one-to-one'?1:0)+(d.variability==='variable'?1:d.variability==='fixed'?0.5:0)+(postop?1:0),reason:'A non-sinus P-wave shape, gradual behaviour or variable AV conduction supports an atrial focus.'},
          {key:'flutter',label:'Atrial flutter',score:(d.p==='flutter'?5:0)+(d.av==='atrial-more'?3:d.av==='variable'?2:0)+(d.variability==='irregular'?1:d.variability==='fixed'?0.5:0),reason:'Flutter-wave atrial activity, especially when there are more atrial waves than conducted QRS complexes, supports flutter.'},
          {key:'jet',label:'Junctional ectopic tachycardia (JET)',score:(postop?3:0)+(['absent','retrograde'].includes(d.p)?1.5:0)+(d.av==='dissociation'?3:0)+(d.onset==='gradual'?1:0)+(d.variability==='fixed'?1:0)+(d.p==='sinus'?-3:0),reason:'Recent cardiac surgery, gradual acceleration, absent/retrograde P waves or AV dissociation support JET.'}
        ].sort((a,b)=>b.score-a.score);
        const top=scores[0],runner=scores[1],gap=top.score-runner.score;
        const selected=top.score>=3&&gap>=1.25;
        let diagnosis='Regular narrow-complex tachycardia — mechanism indeterminate';
        let certainty='The available findings do not separate the leading mechanisms reliably.';
        if(selected){
          diagnosis=top.label+(top.key==='reentry'?' is most likely':top.key==='sinus'?' is most likely':top.key==='atrial'?' is most likely':' is likely');
          certainty=top.score>=6&&gap>=2?'Pattern is strongly supported by the selected ECG and clinical clues.':'This is the leading interpretation, but important alternatives remain.';
        } else if(top.score>=2){
          diagnosis='Regular narrow-complex tachycardia — '+top.label+' is possible, but not established';
          certainty='The leading pattern has some supporting features, but the alternatives are too close or the evidence is incomplete.';
        }
        if(d.p==='sinus')evidence.push('Normal sinus P-wave morphology is selected.');
        if(d.p==='absent')evidence.push('P waves are absent or hidden in the QRS.');
        if(d.p==='retrograde')evidence.push('Retrograde P waves are selected.');
        if(d.p==='abnormal')evidence.push('Non-sinus P-wave morphology is selected.');
        if(d.p==='flutter')evidence.push('Flutter-wave atrial activity is selected.');
        if(d.p==='multiple')evidence.push('Multiple P-wave morphologies are selected.');
        if(d.av==='one-to-one')evidence.push('One P wave is reported for each QRS.');
        if(d.av==='atrial-more')evidence.push('More atrial waves than QRS complexes are reported.');
        if(d.av==='variable')evidence.push('Variable AV conduction is selected.');
        if(d.av==='dissociation')evidence.push('AV dissociation is selected.');
        if(d.onset==='sudden')evidence.push('Abrupt onset/offset supports a re-entry mechanism, but is not an absolute requirement.');
        if(d.onset==='gradual')evidence.push('Gradual onset supports an automatic focus such as sinus or focal atrial tachycardia; it does not by itself exclude other mechanisms.');
        if(d.variability==='fixed')evidence.push('A very fixed RR pattern supports re-entry, but is not specific to it.');
        if(d.variability==='variable')evidence.push('Rate variability supports a physiological or automatic mechanism, depending on P-wave morphology.');
        if(sinusTrigger)evidence.push('A physiological/illness-related trigger is present; this supports sinus tachycardia but does not by itself exclude an arrhythmia.');
        if(postop)evidence.push('Post-cardiac-surgery / congenital heart disease context raises consideration of JET and other atrial tachyarrhythmias.');
        if(d.clue==='preexcitation')evidence.push('Pre-excitation makes an accessory-pathway mechanism more relevant.');
        const differentials=scores.filter(x=>x!==top&&x.score>=0.5).slice(0,4).map(x=>x.label+' — '+x.reason);
        if(!differentials.length)differentials.push('Sinus tachycardia, focal atrial tachycardia and re-entry SVT remain the principal narrow-complex alternatives; inspect atrial activity and onset.');
        const next=['Inspect P-wave shape and timing in lead II and V1.','Determine whether P precedes, is buried in, or follows each QRS.','Compare rate behaviour with fever, pain, crying, hydration, perfusion and the clinical timeline.'];
        if(top.key==='jet')next.unshift('Review recent cardiac surgery and assess for AV dissociation or retrograde atrial activity.');
        return finish(diagnosis,certainty,differentials,next);
      }

      // Irregular narrow-complex tachycardia: rank atrial mechanisms from the atrial signature.
      const scores=[
        {key:'af',label:'Atrial fibrillation',score:(d.p==='fibrillatory'?5:0)+2,reason:'A fibrillatory baseline with an irregular ventricular response supports AF; absence of discrete P waves alone is insufficient.'},
        {key:'mat',label:'Multifocal atrial tachycardia',score:(d.p==='multiple'?5:0)+(d.variability==='irregular'?1:0),reason:'At least three distinct P-wave morphologies with an irregular rhythm support MAT; confirm this on a sufficiently long strip.'},
        {key:'flutter',label:'Atrial flutter with variable AV conduction',score:(d.p==='flutter'?4:0)+(d.av==='variable'||d.av==='atrial-more'?2:0),reason:'Flutter waves with variable conduction explain an irregular ventricular response.'},
        {key:'atrial',label:'Atrial tachycardia with variable AV conduction',score:(d.p==='abnormal'?3:0)+(d.av==='variable'?2:0),reason:'Abnormal atrial activation with variable ventricular conduction supports an atrial tachycardia.'},
        {key:'sinus',label:'Sinus tachycardia with variability / ectopy',score:(d.p==='sinus'?3:0)+(d.av==='one-to-one'?1:0)+(d.variability==='variable'?1:0)+(sinusTrigger?1.5:0),reason:'Sinus P waves and 1:1 conduction with a physiological trigger support sinus origin, though marked irregularity needs explanation.'}
      ].sort((a,b)=>b.score-a.score);
      const top=scores[0],runner=scores[1],gap=top.score-runner.score;
      let diagnosis='Irregular narrow-complex tachycardia — atrial rhythm needs further definition';
      let certainty='The current atrial-wave information is insufficient to distinguish the leading possibilities.';
      if(top.score>=3&&gap>=1){diagnosis=top.label+' is most likely';certainty=top.score>=5&&gap>=2?'The selected atrial signature strongly supports this pattern.':'This is the leading interpretation, but confirm it on a longer rhythm strip.';}
      const differentials=scores.filter(x=>x!==top&&x.score>=1).slice(0,4).map(x=>x.label+' — '+x.reason);
      evidence.push('The ventricular rhythm is selected as irregular; irregularity alone does not diagnose AF or MAT.');
      if(d.p==='fibrillatory')evidence.push('A fibrillatory baseline with no discrete P waves is selected.');
      if(d.p==='multiple')evidence.push('Multiple distinct P-wave morphologies are selected.');
      if(d.p==='flutter')evidence.push('Flutter-wave activity is selected.');
      if(d.p==='abnormal')evidence.push('Abnormal non-sinus P-wave morphology is selected.');
      if(sinusTrigger)evidence.push('A plausible physiological trigger is present, but the irregular rhythm still requires explanation.');
      return finish(diagnosis,certainty,differentials,['Use a longer rhythm strip to count P-wave morphologies and identify flutter waves or a fibrillatory baseline.','Check whether the irregularity is truly irregularly irregular or reflects respiratory variation / ectopy.']);
    };
    const render=()=>{
      const d=read(),result=$id('ecg-tach-result');
      if(d.pulse==='yes'&&(!Number.isFinite(d.hr)||d.hr<=0)){show(result,'<h3>Enter the measured heart rate</h3><p>The rate is one part of interpretation and will not determine the diagnosis alone.</p>');return;}
      const a=analyse(d);
      let action='';
      if(a.action)action=a.action;
      else if(d.stability==='compromised')action=a.diagnosis.startsWith('Sinus tachycardia')?'Treat the underlying cause (hypoxia, shock, fever, pain or dehydration); cardioversion does not treat compensatory sinus tachycardia.':'Emergency: support ABCs, monitor and obtain urgent expert help. For a pulse-present tachyarrhythmia causing compromise, follow the 2025 PALS synchronized-cardioversion pathway without delaying escalation.';
      else if(d.width==='wide')action='Stable wide-complex tachycardia needs urgent expert consultation before antiarrhythmic medication. Adenosine is considered only with expert input for a regular, monomorphic wide rhythm; not for an irregular wide rhythm or suspected pre-excited AF.';
      else if(a.diagnosis.startsWith('Sinus tachycardia'))action='Find and treat the cause (oxygenation, perfusion, fever, pain, dehydration or other illness). Do not terminate compensatory sinus rhythm as if it were SVT.';
      else if(a.diagnosis.includes('SVT')||a.diagnosis.includes('Re-entry'))action='If re-entry SVT is confirmed and the child is stable, the 2025 PALS pathway supports an appropriate vagal manoeuvre first; adenosine is recommended when IV/IO access is readily available. Seek expert advice if persistent or recurrent.';
      else action='Document a 12-lead ECG and longer rhythm strip, assess the child and underlying cause, and obtain senior / paediatric cardiology review before selecting rhythm-specific treatment.';
      const list=items=>'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
      show(result,'<h3>Interpretation: '+a.diagnosis+'</h3><p><strong>Certainty:</strong> '+a.certainty+'</p><h4>Why this interpretation?</h4>'+list(a.evidence)+'<h4>Other diagnoses to consider · and why</h4>'+list(a.differentials)+'<h4>What to inspect next on the ECG</h4>'+list(a.next)+'<p><strong>Clinical next step:</strong> '+action+'</p><p class="ecg-rhythm-smallprint">Learning aid only. The evidence ranking is qualitative, not a validated probability score. Confirm the ECG, pulse, perfusion and clinical history with an appropriately trained clinician.</p>');
    };
    $id('ecg-tach-decision').addEventListener('click',render);
    $id('ecg-tach-reset').addEventListener('click',()=>{body.querySelectorAll('input').forEach(x=>x.value='');body.querySelectorAll('select').forEach(x=>x.selectedIndex=0);$id('ecg-tach-age').value='child';$id('ecg-tach-pulse').value='yes';$id('ecg-tach-stability').value='stable';$id('ecg-tach-pwaves').value='unclear';$id('ecg-tach-av').value='unclear';$id('ecg-tach-onset').value='unknown';$id('ecg-tach-variability').value='unknown';$id('ecg-tach-clue').value='none';$id('ecg-tach-context').value='none';hide($id('ecg-tach-result'));});
    const src=appendText(body,'p','ecg-advanced-source','Guideline source: 2025 AHA/AAP Pediatric Advanced Life Support · tachyarrhythmias with a pulse.');
    const link=el('a','','Open 2025 PALS guidance');link.href='https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/pediatric-advanced-life-support';link.target='_blank';link.rel='noopener noreferrer';src.append(' ',link);
  }

  function mountBradycardiaAlgorithm() {
    const body=makeModule('rhythms','ecg-brady-algorithms','Paediatric bradycardia interpretation pathway','PAEDIATRIC RHYTHMS · INTERPRETATION','Interpret a slow rate against age and activity, then use P waves, PR behaviour, dropped beats and AV relationship to identify the rhythm. A low number alone does not establish pathological bradycardia.');
    if(!body)return;
    body.innerHTML = [
      '<div class="ecg-rhythm-pathway">',
      '<div class="ecg-rhythm-section-title">1 · Patient and rate context</div><div class="ecg-rhythm-form">',
      '<label>Age group<select id="ecg-brady-age"><option value="infant">Infant · 1 month to under 1 year</option><option value="child" selected>Child · 1 to under 12 years</option><option value="adolescent">Adolescent · 12 to 18 years</option></select></label>',
      '<label>Measured heart rate (bpm)<input id="ecg-brady-hr" type="number" min="1" max="300" placeholder="e.g. 50"></label>',
      '<label>Activity when recorded<select id="ecg-brady-activity"><option value="awake" selected>Awake</option><option value="sleep">Asleep</option><option value="athlete">Trained athlete / high vagal tone</option><option value="unknown">Unknown</option></select></label>',
      '<label>Compared with age-specific reference<select id="ecg-brady-range"><option value="below">Below the lower limit for age and state</option><option value="within">Within the expected range</option><option value="unknown" selected>Not checked / uncertain</option></select></label>',
      '<label>Pulse present?<select id="ecg-brady-pulse"><option value="yes" selected>Yes · pulse present</option><option value="no">No · pulseless</option><option value="uncertain">Uncertain · reassess immediately</option></select></label>',
      '<label>Clinical state (altered mental status, shock or hypotension?)<select id="ecg-brady-stability"><option value="stable" selected>No cardiopulmonary compromise identified</option><option value="compromised">Cardiopulmonary compromise present</option></select></label>',
      '<label>If compromised, has effective oxygenation and ventilation been provided?<select id="ecg-brady-ventilation"><option value="not-yet" selected>Not yet / not assessed</option><option value="yes">Yes · still bradycardic with compromise</option><option value="improved">Yes · heart rate / perfusion improved</option></select></label></div>',
      '<div class="ecg-rhythm-section-title">2 · ECG conduction pattern</div><div class="ecg-rhythm-form">',
      '<label>QRS width<select id="ecg-brady-width"><option value="narrow">Narrow for age</option><option value="wide">Wide for age</option><option value="unknown" selected>Not assessed</option></select></label>',
      '<label>Atrial activity / P waves<select id="ecg-brady-pwaves"><option value="sinus">Normal sinus P waves</option><option value="absent">P waves absent / sinus pauses</option><option value="retrograde">Absent or retrograde P waves</option><option value="variable">P-wave shape or timing varies</option><option value="unclear" selected>Not assessed / unclear</option></select></label>',
      '<label>PR / AV conduction pattern<select id="ecg-brady-av"><option value="normal">Constant PR · every P conducts 1:1</option><option value="first">Prolonged but constant PR · every P conducts</option><option value="mobitz1">PR lengthens progressively, then a QRS is dropped</option><option value="mobitz2">PR stays constant, then a QRS is dropped</option><option value="twoone">2:1 conduction · every second P is not conducted</option><option value="highgrade">High-grade block · multiple consecutive P waves not conducted</option><option value="complete">P waves and QRS complexes are independent (AV dissociation)</option><option value="none">No measurable PR / no clear relationship</option><option value="unclear" selected>Not assessed / unclear</option></select></label>',
      '<label>Ventricular pattern<select id="ecg-brady-pattern"><option value="regular">Regular</option><option value="irregular">Irregular</option><option value="pauses">Pauses / missed beats</option><option value="unknown" selected>Not assessed</option></select></label>',
      '<label>Clinical context / possible cause<select id="ecg-brady-context"><option value="sleep">Sleep or high vagal tone / trained athlete</option><option value="hypoxia">Hypoxia, apnoea or respiratory failure</option><option value="hypothermia">Hypothermia</option><option value="drug">Medication or toxin exposure</option><option value="vagal">Vagal stimulus / procedure</option><option value="icp">Possible raised intracranial pressure</option><option value="heart">Known congenital heart disease, myocarditis or post-cardiac surgery</option><option value="none" selected>No clear cause known</option><option value="unknown">Not yet assessed</option></select></label></div>',
      '<div class="ecg-rhythm-actions"><button type="button" class="ecg-advanced-button" id="ecg-brady-decision">Interpret the bradycardia</button><button type="button" class="ecg-advanced-button is-secondary" id="ecg-brady-reset">Reset fields</button></div>',
      '<div id="ecg-brady-result" class="ecg-advanced-result ecg-rhythm-result" hidden aria-live="polite"></div>',
      '<div class="ecg-rhythm-note"><strong>Age matters:</strong> check the awake or sleeping lower limit in the Paediatric ECG reference table. The 2025 PALS resuscitation algorithm is for infants and children, excluding newborn transition at birth. Do not use an adult resting-rate cut-off to label a child abnormal.</div></div>'
    ].join('');
    const $id=id=>document.getElementById(id);
    const read=()=>({age:$id('ecg-brady-age').value,hr:Number($id('ecg-brady-hr').value),activity:$id('ecg-brady-activity').value,range:$id('ecg-brady-range').value,pulse:$id('ecg-brady-pulse').value,stability:$id('ecg-brady-stability').value,ventilation:$id('ecg-brady-ventilation').value,width:$id('ecg-brady-width').value,p:$id('ecg-brady-pwaves').value,av:$id('ecg-brady-av').value,pattern:$id('ecg-brady-pattern').value,context:$id('ecg-brady-context').value});
    const analyse=d=>{
      let diagnosis='Undifferentiated slow rhythm';
      let certainty='More ECG evidence is required before assigning a rhythm subtype.';
      const evidence=[];
      let differentials=[];
      let next=[];
      const blockTypes=['first','mobitz1','mobitz2','twoone','highgrade','complete'];
      const hasClearSinusP=d.p==='sinus';
      const contextReason={
        sleep:'Sleep / high vagal tone / trained-athlete context may explain physiological slowing, if the age- and state-specific rate is appropriate.',
        hypoxia:'Hypoxia or apnoea is a potentially reversible cause of bradycardia and requires immediate assessment.',
        hypothermia:'Hypothermia can cause bradycardia; assess and correct the underlying condition.',
        drug:'Medication or toxin exposure may suppress sinus or AV-node function.',
        vagal:'A vagal stimulus or procedure may cause transient slowing or AV block.',
        icp:'Possible raised intracranial pressure is a serious cause that requires urgent assessment.',
        heart:'Congenital heart disease, myocarditis or recent cardiac surgery increases concern for intrinsic conduction disease.'
      };
      if(d.av==='complete'){
        diagnosis='Complete (third-degree) AV block';
        certainty='P waves and QRS complexes are independent; confirm this across a sufficiently long strip.';
        evidence.push('The selected pattern is AV dissociation, with no consistent conducted PR relationship.');
        differentials=['High-grade second-degree AV block — consider if some atrial impulses still conduct intermittently.','Junctional or ventricular rhythm with coincidental atrial activity — exclude if true AV dissociation is uncertain.'];
        next=['Compare atrial and ventricular rates independently over a longer rhythm strip.','Assess escape QRS width, perfusion, congenital/post-operative history and reversible causes.'];
      } else if(d.av==='mobitz1'){
        diagnosis='Second-degree AV block · Mobitz I (Wenckebach)';
        certainty='Progressive PR lengthening followed by a non-conducted P wave is characteristic; confirm several cycles.';
        evidence.push('The selected sequence is progressive PR lengthening followed by a dropped QRS.');
        differentials=['Blocked premature atrial beat — can mimic a dropped conducted beat; inspect the timing and morphology of the non-conducted P wave.','Other second-degree AV block — reconsider if PR intervals do not truly lengthen before the dropped beat.'];
        next=['Measure several consecutive PR intervals before the dropped QRS.','Confirm that the P wave continues through the dropped beat and is not a premature atrial beat.'];
      } else if(d.av==='mobitz2'){
        diagnosis='Second-degree AV block · Mobitz II pattern';
        certainty='Constant conducted PR intervals with intermittent non-conducted P waves support Mobitz II; verify that the pattern is not 2:1 or blocked atrial ectopy.';
        evidence.push('The selected sequence is fixed PR intervals with intermittent non-conducted P waves.');
        differentials=['High-grade AV block — consider if two or more consecutive P waves fail to conduct.','Blocked premature atrial beat — exclude by checking whether the non-conducted P wave is premature and morphologically different.','2:1 AV conduction — if every second P wave is blocked, the Mobitz subtype cannot be assigned from that pattern alone.'];
        next=['Confirm constant PR intervals before and after the dropped beat where measurable.','Check for premature P waves, QRS width and additional consecutive non-conducted P waves; obtain specialist review.'];
      } else if(d.av==='twoone'){
        diagnosis='Second-degree AV block with 2:1 conduction';
        certainty='A 2:1 pattern is identified, but it cannot reliably be classified as Mobitz I or Mobitz II from the 2:1 pattern alone.';
        evidence.push('Every second atrial impulse is selected as non-conducted.');
        differentials=['Mobitz I physiology — possible, but not proven by a 2:1 sequence alone.','Mobitz II / infranodal disease — possible, particularly with a wide QRS, but not proven by the ratio alone.','Blocked premature atrial beats — can mimic 2:1 AV block; inspect P-wave timing and morphology.'];
        next=['Inspect a longer strip for changes in conducted PR intervals and QRS width.','Do not label 2:1 conduction as Mobitz I or Mobitz II from the ratio alone; seek specialist review.'];
      } else if(d.av==='highgrade'){
        diagnosis='High-grade second-degree AV block';
        certainty='Multiple consecutive non-conducted P waves are reported; determine whether any atrial impulses still conduct.';
        evidence.push('More than one consecutive atrial impulse is selected as non-conducted.');
        differentials=['Advanced Mobitz II block — may underlie the high-grade pattern.','Complete AV block — consider if no atrial impulses conduct and AV dissociation is complete.','Blocked atrial ectopy — exclude premature non-conducted P waves.'];
        next=['Determine whether any P waves conduct and compare atrial and ventricular rates.','Assess QRS width, perfusion and need for urgent specialist support.'];
      } else if(d.av==='first'){
        diagnosis='First-degree AV block';
        certainty='Every P wave conducts, but the PR interval is prolonged; interpret the PR against age and heart rate.';
        evidence.push('The selected pattern is prolonged but constant PR with 1:1 AV conduction.');
        differentials=['Normal age- or rate-related PR variation — check paediatric reference values before labelling abnormality.','Medication / vagal AV-nodal delay — consider the history and clinical context.'];
        next=['Measure PR and compare with age- and rate-appropriate reference values.','First-degree AV block is not second-degree or complete block.'];
      } else if(d.av==='none'&&d.p==='retrograde'&&d.width==='narrow'&&d.pattern==='regular'){
        diagnosis='Junctional escape rhythm is possible';
        certainty='A narrow regular escape with absent/retrograde P waves supports a junctional origin.';
        evidence.push('P waves are absent or retrograde, QRS is narrow and the ventricular pattern is regular.');
        differentials=['Low atrial escape rhythm — consider if an abnormal P wave precedes each QRS.','Sinus node dysfunction with junctional escape — consider if sinus pauses precede the escape rhythm.'];
        next=['Look for retrograde P waves before, within or after QRS.','Assess whether the escape rhythm maintains perfusion and review a longer rhythm strip.'];
      } else if(d.pattern==='pauses'&&(d.p==='absent'||d.p==='variable')&&(d.av==='none'||d.av==='unclear'||d.av==='normal')){
        diagnosis='Sinus node dysfunction / sinus pauses are possible';
        certainty='Requires a longer rhythm strip and clinical correlation; pauses alone do not establish sinus node disease.';
        evidence.push('Sinus pauses or variable/absent sinus activity are selected.');
        differentials=['Intermittent sinus bradycardia — consider if sinus P waves continue but occur slowly.','Blocked premature atrial beats — can mimic pauses; inspect for an early P wave hidden in the preceding T wave.','High-grade AV block — consider if P waves continue during the ventricular pause but fail to conduct.'];
        next=['Distinguish an absent sinus impulse from a P wave that is present but not conducted.','Review a longer rhythm strip, previous ECGs, symptoms and reversible causes.'];
      } else if(d.p==='sinus'&&d.av==='normal'){
        if(d.range==='within'&&(d.activity==='sleep'||d.activity==='athlete')){
          diagnosis='Physiological slow sinus rhythm is likely';
          certainty='Normal sinus P waves, 1:1 conduction and an age/state-appropriate rate during sleep or high vagal tone support a physiological pattern.';
          evidence.push('Normal sinus P waves with 1:1 AV conduction.','The rate is reported within the age- and activity-appropriate range.');
          differentials=['Sinus bradycardia — reconsider if the rate is actually below the correct age/state range or symptoms are present.','Medication-related sinus slowing — consider if there is a relevant exposure.'];
        } else if(d.range==='within'){
          diagnosis='Sinus rhythm within the selected age/state reference range';
          certainty='Normal sinus P waves and 1:1 conduction are present; the selected rate is not below the stated reference range.';
          evidence.push('Normal sinus P waves with constant 1:1 AV conduction.','The rate is reported within the age- and state-appropriate range.');
          differentials=['Sinus bradycardia — only if the reference range or rate measurement is incorrect.','Medication-related slowing — consider if the clinical history supports it.'];
        } else if(d.range==='below'){
          diagnosis='Sinus bradycardia';
          certainty='Sinus P before each QRS with 1:1 conduction and a rate below the selected age/state lower limit.';
          evidence.push('Normal sinus P waves with constant 1:1 AV conduction.','The rate is selected as below the age- and activity-appropriate lower limit.');
          differentials=['Physiological sleep-related slowing — reconsider if activity or reference range was entered incorrectly.','Medication / toxin effect — consider relevant exposure.','Sinus node dysfunction — consider if persistent, symptomatic or associated with pauses.'];
        } else {
          diagnosis='Sinus rhythm with a relatively slow rate · not yet classified';
          certainty='Age- and activity-specific reference comparison is needed before calling this pathological bradycardia.';
          evidence.push('Normal sinus P waves and 1:1 AV conduction.','The age/state rate comparison is unknown.');
          differentials=['Physiological slowing during sleep or high vagal tone — depends on activity and reference range.','Sinus bradycardia — if the rate is below the correct age/state limit.','Medication or systemic illness effect — assess history and clinical context.'];
        }
        next.push('Compare the measured rate with the correct awake/sleeping age range.','Check PR, QRS, symptoms, perfusion, oxygenation and trend over time.');
      } else {
        diagnosis='Undifferentiated slow rhythm';
        certainty='The selected P-wave and AV-conduction findings do not establish a specific rhythm.';
        evidence.push('The ECG selections do not establish sinus bradycardia or a defined AV-block subtype.');
        differentials=['Sinus bradycardia — if sinus P waves precede every QRS and the rate is below the age/state range.','First-degree AV block — if every P conducts with a prolonged PR.','Mobitz I or Mobitz II — if identifiable P waves intermittently fail to conduct.','Complete AV block — if P waves and QRS complexes are independent.','Junctional escape — if absent/retrograde P waves accompany a regular narrow escape rhythm.'];
        next=['Identify every P wave and determine whether it is conducted.','Measure PR intervals across several beats and look for pauses or AV dissociation.'];
      }

      // AV-block subtypes require identifiable atrial activity; never force a subtype when P waves are unclear.
      if(blockTypes.includes(d.av)&&!hasClearSinusP){
        const selectedPattern=diagnosis;
        diagnosis='Possible AV-conduction abnormality — verify atrial activity before assigning a subtype';
        certainty='The selected AV sequence is not supported by clearly identified sinus P waves; the original subtype is provisional.';
        evidence.push('The selected P-wave field is not “normal sinus P waves”, so the AV-block subtype must be checked on the tracing.');
        differentials.unshift(selectedPattern+' — only if clearly identifiable sinus P waves confirm the selected PR / dropped-beat sequence.');
        differentials.push('Blocked premature atrial beats or misidentified atrial activity — inspect P-wave timing and morphology.');
        next.unshift('Confirm that P waves are present, sinus in morphology and timed independently of the QRS before naming an AV-block subtype.');
      }
      if(d.width==='wide'&&['first','mobitz1','mobitz2','twoone','highgrade','complete'].includes(d.av)){
        evidence.push('A wide QRS in the setting of AV block may indicate more distal conduction disease or an escape rhythm; it increases the need for specialist assessment.');
      }
      if(d.range==='below')evidence.push('The rate is selected as below the age/state lower reference limit.');
      if(d.range==='within')evidence.push('The rate is selected as within the age/state reference range.');
      if(d.range==='unknown')evidence.push('The age/state rate reference has not been checked; do not classify bradycardia from the number alone.');
      if(contextReason[d.context])evidence.push(contextReason[d.context]);
      evidence.unshift(Number.isFinite(d.hr)&&d.hr>0?'Measured HR: '+d.hr+' bpm. Age group: '+(d.age||'not recorded')+'. Activity: '+d.activity+'.':'Heart rate was not entered. Age group: '+(d.age||'not recorded')+'.');
      return {diagnosis,certainty,evidence,differentials,next};
    };
    const render=()=>{
      const d=read(),result=$id('ecg-brady-result');
      if(d.pulse==='yes'&&(!Number.isFinite(d.hr)||d.hr<=0)){show(result,'<h3>Enter the measured heart rate</h3><p>Then compare it with the age- and activity-appropriate reference range.</p>');return;}
      if(d.pulse==='no'){show(result,'<h3>Pulseless cardiac arrest</h3><p>Leave the bradycardia-with-a-pulse pathway. Activate the paediatric cardiac-arrest algorithm and identify the arrest rhythm.</p>');return;}
      if(d.pulse==='uncertain'){show(result,'<h3>Confirm pulse status immediately</h3><p>If no pulse is present, use the cardiac-arrest algorithm.</p>');return;}
      const a=analyse(d);let action='';
      if(d.stability==='compromised'){
        if(d.ventilation==='yes'&&d.hr<60)action='Persistent compromise with HR <60/min despite effective oxygenation/ventilation: the 2025 PALS algorithm directs starting CPR, obtaining IV/IO access and giving epinephrine. Atropine is for increased vagal tone or primary AV block, not hypoxia. Treat reversible causes; consider pacing for refractory complete heart block or sinus node dysfunction.';
        else if(d.ventilation==='not-yet')action='Immediately support airway and breathing, provide oxygen and assist ventilation with positive pressure as needed; attach a monitor and reassess. Do not jump to the HR <60 CPR branch before effective oxygenation/ventilation.';
        else if(d.ventilation==='improved')action='Continue monitoring and treat the underlying cause. Reassess for recurrent compromise; obtain a 12-lead ECG and expert support as indicated.';
        else action='Support ABCs, oxygenation and ventilation, attach a monitor and reassess. The HR <60 CPR step applies only if compromise persists despite effective ventilation with oxygen.';
      } else action='No cardiopulmonary compromise is selected: identify and treat underlying causes, support ABCs, consider oxygen and a 12-lead ECG, and observe/monitor. Do not treat a number alone.';
      const causeNotes={hypoxia:' Hypoxia/apnoea is a priority reversible cause; correct oxygenation and ventilation first.',hypothermia:' Assess and correct hypothermia.',drug:' Review medication/toxin exposure and seek senior/toxicology advice.',vagal:' Remove the provoking vagal stimulus where possible and reassess.',icp:' Urgently assess for raised intracranial pressure and its cause.',heart:' Known cardiac disease or recent surgery warrants early specialist assessment.'};
      const reversibleCauses='Check hypoxia, hypotension, hypoglycaemia, hypothermia, acidosis, medication/toxin exposure, increased vagal tone, raised intracranial pressure and AV-conduction disease.';
      action+=(causeNotes[d.context]||'');
      const list=items=>'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
      show(result,'<h3>Interpretation: '+a.diagnosis+'</h3><p><strong>Certainty:</strong> '+a.certainty+'</p><h4>Why this interpretation?</h4>'+list(a.evidence)+'<h4>Other diagnoses to consider · and why</h4>'+list(a.differentials)+'<h4>What to inspect next on the ECG</h4>'+list(a.next)+'<h4>Reversible causes to review</h4><p>'+reversibleCauses+'</p><p><strong>Clinical next step:</strong> '+action+'</p><p class="ecg-rhythm-smallprint">Learning aid only. The evidence ranking is qualitative, not a validated probability score. In a deteriorating child, activate the emergency response immediately.</p>');
    };
    $id('ecg-brady-decision').addEventListener('click',render);
    $id('ecg-brady-reset').addEventListener('click',()=>{body.querySelectorAll('input').forEach(x=>x.value='');body.querySelectorAll('select').forEach(x=>x.selectedIndex=0);$id('ecg-brady-age').value='child';$id('ecg-brady-pulse').value='yes';$id('ecg-brady-stability').value='stable';$id('ecg-brady-range').value='unknown';$id('ecg-brady-ventilation').value='not-yet';$id('ecg-brady-pwaves').value='unclear';$id('ecg-brady-av').value='unclear';$id('ecg-brady-pattern').value='unknown';$id('ecg-brady-width').value='unknown';$id('ecg-brady-context').value='none';hide($id('ecg-brady-result'));});
    const src=appendText(body,'p','ecg-advanced-source','Guideline source: 2025 AHA/AAP Pediatric Advanced Life Support · bradycardia with a pulse.');
    const link=el('a','','Open 2025 PALS bradycardia algorithm');link.href='https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-PALS-Bradycardia-250121.pdf';link.target='_blank';link.rel='noopener noreferrer';src.append(' ',link);
  }

  function mountReportTrainer() {
    const body=makeModule('measurement','ecg-report-trainer','ECG report trainer & find the mistake','MEASUREMENT PRACTICE  -  MODULE 06','Write a structured report from the clinical context and ECG measurements, then audit a deliberately flawed interpretation. The scoring rubric checks key evidence rather than rewarding empty text.');
    if(!body)return;
    body.innerHTML='<section class="ecg-report-block"><h3>Part A  -  Write a structured ECG report</h3><label>Clinical case<select id="ecg-report-case"></select></label><p id="ecg-report-vignette" class="ecg-advanced-vignette"></p><div class="ecg-report-fields"><label>Rate and rhythm<textarea id="ecg-report-rate" rows="2" placeholder="State the rate and support the rhythm with P waves / regularity..."></textarea></label><label>Axis<textarea id="ecg-report-axis" rows="2" placeholder="Give the measured axis in degrees, or state that it is unavailable..."></textarea></label><label>Intervals<textarea id="ecg-report-intervals" rows="2" placeholder="PR, QRS and QT in milliseconds, or state when not measurable..."></textarea></label><label>Waveform and ST-T findings<textarea id="ecg-report-st" rows="2" placeholder="Describe objective morphology and lead distribution..."></textarea></label><label>Impression<textarea id="ecg-report-impression" rows="2" placeholder="Give a concise ECG interpretation with appropriate certainty..."></textarea></label></div><div class="ecg-advanced-controls"><button type="button" class="ecg-advanced-button" id="ecg-report-check">Assess report</button><button type="button" class="ecg-advanced-button is-secondary" id="ecg-report-model">Show model report</button></div><p id="ecg-report-score" class="ecg-advanced-result" hidden role="status"></p><div id="ecg-report-answer" class="ecg-advanced-result" hidden></div><p class="ecg-advanced-note">This transparent keyword/numeric rubric checks the presence and agreement of core case evidence. It is a learning aid, not a full semantic validator or a substitute for expert marking.</p></section><section class="ecg-report-block"><h3>Part B  -  Find the mistake</h3><label>Interpretation to audit<select id="ecg-error-case"><option value="inferior">Audit 01</option><option value="af">Audit 02</option><option value="lbbb">Audit 03</option><option value="complete">Audit 04</option><option value="wpw">Audit 05</option></select></label><blockquote id="ecg-error-report" class="ecg-advanced-quote"></blockquote><label>What is the main error?<select id="ecg-error-answer"><option value="">Choose the error</option><option value="territory">Territory does not match the leads</option><option value="rhythm">Rhythm / P-wave interpretation is incorrect</option><option value="bundle">Bundle-branch morphology is reversed</option><option value="av">AV relationship is misclassified</option><option value="preexcitation">Short PR with delta wave is not first-degree AV block</option></select></label><button type="button" class="ecg-advanced-button" id="ecg-error-check">Check error</button><div id="ecg-error-feedback" class="ecg-advanced-result" hidden role="status"></div></section>';
    const cases=safeCases(),caseSelect=$('#ecg-report-case',body),vignette=$('#ecg-report-vignette',body);
    const fields=['rate','axis','intervals','st','impression'];
    const fieldNames={rate:'Rate and rhythm',axis:'Axis',intervals:'Intervals',st:'Waveform / ST-T',impression:'Impression'};
    const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const normalise=value=>String(value??'').toLowerCase().replace(/[-—−]/g,'-').replace(/[^a-z0-9.+-]+/g,' ').trim();
    const rhythmTerms={
      'sinus-arrhythmia':['sinus','respiratory'],'adult-athlete-brady':['sinus','brady'],
      'complete-av-block':['complete','av block','dissociation'],'paed-complete-av-block':['complete','av block','dissociation'],
      'inferior-stemi':['sinus','st elevation'],'pericarditis':['sinus','pericarditis'],
      'brugada':['sinus','brugada'],'wpw':['sinus','pre-excitation','preexcitation'],
      'paed-svt':['svt','supraventricular'],'svt':['svt','supraventricular'],
      'paed-vt':['vt','ventricular tachycardia'],'paed-hyperkalaemia':['sinus','hyperkalaemia']
    };
    const morphologyTerms={
      'inferior-stemi':['inferior','ii','iii','avf','reciprocal'],
      'pericarditis':['st elevation','pr depression','widespread'],
      'brugada':['coved','v1','v2'],'wpw':['delta','short pr','wide qrs'],
      'rbbb':['rsr','r prime','terminal s','v1'],'lbbb':['broad r','v1','lateral'],
      'complete-av-block':['av dissociation','independent p','independent qrs'],
      'paed-complete-av-block':['av dissociation','independent p','independent qrs'],
      'paed-hyperkalaemia':['peaked t','pr prolongation','qrs widening'],
      'paed-vt':['broad complex','wide qrs','ventricular tachycardia'],
      'paed-lvh-hcm':['high voltage','lateral','t-wave inversion']
    };
    if(cases.length){
      cases.forEach((c,index)=>{const option=el('option','',(c.ageGroup==='paediatric'?'Paediatric':'Adult')+'  -  Case '+String(index+1).padStart(2,'0')+(c.ageLabel?'  -  '+c.ageLabel:''));option.value=c.id;caseSelect.append(option);});
      caseSelect.value=cases.find(c=>c.id==='inferior-stemi')?.id||cases[0].id;
    }else appendText(body,'p','ecg-advanced-note','The 43-case data bridge is unavailable. Reload after the measurement module is loaded.');
    const getReportCase=()=>cases.find(c=>c.id===caseSelect.value)||cases[0];
    const renderVignette=()=>{const c=getReportCase();if(c)vignette.textContent=c.patient+' Use the ECG itself for electrical findings; no diagnosis or measured morphology is supplied here.';};
    caseSelect.addEventListener('change',()=>{renderVignette();hide($('#ecg-report-answer',body));hide($('#ecg-report-score',body));fields.forEach(key=>$('#ecg-report-'+key,body).value='');});
    renderVignette();
    function assess(c,values){
      const result={},rateText=values.rate,rateNumbers=(rateText.match(/\d{2,3}/g)||[]).map(Number),hr=c.values?.hr;
      const rateOK=hr==null?/(not measurable|not specified|not provided|unavailable)/i.test(rateText):rateNumbers.some(n=>Math.abs(n-hr)<=5);
      const rhythmNeedles=rhythmTerms[c.id]||[],rhythmOK=rhythmNeedles.length===0?/(sinus|regular|irregular|atrial|ventricular|escape|paced|tachy|brady|block)/i.test(rateText):rhythmNeedles.some(term=>normalise(rateText).includes(normalise(term)));
      result.rate={ok:rateOK&&rhythmOK,detail:rateOK&&rhythmOK?'Rate and rhythm are supported by case-level evidence.':(hr==null?'State that a numerical rate is not supplied.':'Expected rate approximately '+hr+' bpm, plus an appropriate rhythm description.')};
      const axisText=values.axis,axisNumbers=(axisText.match(/[+-]?\d{1,3}(?:\.\d+)?/g)||[]).map(Number);
      const axisOK=c.axisDegrees==null?/(not specified|not measured|not available|unable to assess)/i.test(axisText):axisNumbers.some(n=>Math.abs(n-c.axisDegrees)<=15);
      result.axis={ok:axisOK,detail:axisOK?'Axis statement is consistent with the case.':c.axisDegrees==null?'State clearly that an axis value is not supplied.':'Expected axis approximately '+c.axisDegrees+' degrees (allowing ±15 degrees).'};
      const intervalText=values.intervals,msValues=(intervalText.match(/\d{2,3}\s*ms/gi)||[]).map(s=>Number(s.match(/\d+/)[0]));
      const expected=[c.values?.prMs,c.values?.qrsMs,c.values?.qtMs],checks=expected.map((n,i)=>n==null?/(not measurable|not specified|not provided|unavailable)/i.test(intervalText):msValues.some(v=>Math.abs(v-n)<=(i===2?20:15)));
      const intervalOK=checks.filter(Boolean).length>=Math.max(1,expected.filter(n=>n!=null).length-1);
      result.intervals={ok:intervalOK,detail:intervalOK?'Most supplied intervals are reported within the teaching tolerance.':'Check PR '+(expected[0]??'not given')+' ms; QRS '+(expected[1]??'not given')+' ms; QT '+(expected[2]??'not given')+' ms.'};
      const needed=morphologyTerms[c.id]||[],morphologyText=normalise(values.st),found=needed.filter(term=>morphologyText.includes(normalise(term))).length;
      const genericTokens=normalise(c.findings).split(' ').filter(term=>term.length>3&&!['with','from','about','approximately','pattern','changes','normal','there','this'].includes(term));
      const genericFound=genericTokens.filter(term=>morphologyText.includes(term)).length,morphologyOK=needed.length?found>=Math.min(2,needed.length):genericFound>=2;
      result.st={ok:morphologyOK,detail:morphologyOK?'Objective morphology and lead clues are present.':'Describe at least two discriminating ECG findings and the leads in which they occur.'};
      const diagnosisTokens=normalise(c.diagnosis).split(' ').filter(term=>term.length>3&&!['pattern','suspicious','possible','acute','with','related','changes','child','adult','the'].includes(term));
      const matched=diagnosisTokens.filter(term=>normalise(values.impression).includes(term)).length;
      const impressionOK=matched>=Math.min(2,Math.max(1,diagnosisTokens.length));
      result.impression={ok:impressionOK,detail:impressionOK?'The impression contains the key diagnosis terms.':'Name the most likely pattern and qualify uncertainty where appropriate; avoid "abnormal ECG" alone.'};
      return result;
    }
    $('#ecg-report-check',body).addEventListener('click',()=>{
      const c=getReportCase();if(!c)return;
      const values=Object.fromEntries(fields.map(key=>[key,$('#ecg-report-'+key,body).value.trim()])),judged=assess(c,values);
      const score=Object.values(judged).filter(item=>item.ok).length,scoreNode=$('#ecg-report-score',body);scoreNode.hidden=false;
      scoreNode.textContent='Evidence-based checklist: '+score+'/5. '+fields.map(key=>(judged[key].ok?'[OK] ':'[Review] ')+fieldNames[key]+': '+judged[key].detail).join(' ');
      hide($('#ecg-report-answer',body));
    });
    $('#ecg-report-model',body).addEventListener('click',()=>{
      const c=getReportCase();if(!c)return;const v=c.values||{};
      const interval=[['PR',v.prMs],['QRS',v.qrsMs],['QT',v.qtMs]].map(([label,n])=>n==null?label+' not specified':label+' '+n+' ms').join('  -  ');
      const model=['<h4>Model report  -  teaching case</h4>','<p><b>Clinical context:</b> '+escapeHtml(c.patient)+'</p>','<p><b>Rate / rhythm:</b> '+(v.hr==null?'Rate not provided':v.hr+' bpm')+'. Describe atrial activity and regularity only as supported by the tracing.</p>','<p><b>Axis:</b> '+(c.axisDegrees==null?'Not specified; do not invent a value.':'Approximately '+c.axisDegrees+' degrees')+'</p>','<p><b>Intervals:</b> '+interval+'</p>','<p><b>Waveform / ST-T:</b> '+escapeHtml(c.findings)+'</p>','<p><b>Impression:</b> '+escapeHtml(c.diagnosis)+'</p>','<p><b>Reasoning:</b> '+escapeHtml(c.reason)+'</p>'].join('');
      show($('#ecg-report-answer',body),model);
    });
    const errorCases={
      inferior:{report:'"ST elevation in II, III and aVF with reciprocal depression in I and aVL. Impression: acute anterior STEMI."',answer:'territory',why:'The described lead distribution is inferior, not anterior. Anterior territory is described by V3-V4, while V1-V2 are septal. The culprit artery cannot be confirmed from territory alone.'},
      af:{report:'"Regular sinus rhythm at 130 bpm. A consistent P wave precedes each QRS. The R-R intervals are irregularly irregular."',answer:'rhythm',why:'The statements contradict one another. AF has no consistent sinus P waves and the ventricular rhythm is typically irregularly irregular.'},
      lbbb:{report:'"QRS is broad with an rSR′ pattern in V1 and a broad terminal S wave in I and V6. Impression: LBBB."',answer:'bundle',why:'That described morphology supports RBBB. LBBB typically has a predominantly negative QRS in V1 and broad or notched lateral R waves in I, aVL, V5 and V6.'},
      complete:{report:'"P waves and QRS complexes have independent rates with no fixed PR relationship. Impression: Mobitz I second-degree AV block."',answer:'av',why:'Independent atrial and ventricular activity with no fixed PR relationship is complete AV block, not Mobitz I.'},
      wpw:{report:'"Short PR interval with a slurred initial QRS upstroke (delta wave) and widened QRS. Impression: first-degree AV block."',answer:'preexcitation',why:'First-degree AV block means a prolonged PR interval with 1:1 conduction. Short PR plus delta wave and widened QRS is a ventricular pre-excitation pattern such as WPW.'}
    };
    const renderError=()=>{$('#ecg-error-report',body).textContent=errorCases[$('#ecg-error-case',body).value].report;hide($('#ecg-error-feedback',body));};
    $('#ecg-error-case',body).addEventListener('change',renderError);renderError();
    $('#ecg-error-check',body).addEventListener('click',()=>{
      const d=errorCases[$('#ecg-error-case',body).value],correct=$('#ecg-error-answer',body).value===d.answer;
      show($('#ecg-error-feedback',body),'<strong>'+(correct?'Correct - you found the key error.':'Review the report again.')+'</strong><p>'+d.why+'</p>');
      $('#ecg-error-feedback',body).classList.toggle('is-correct',correct);
    });
  }
  function mountAdaptiveCases() {
    const body=makeModule('measurement','ecg-adaptive-cases','Adaptive clinical case pathway','MEASUREMENT PRACTICE · MODULE 07','The difficulty adapts across the complete adult and paediatric 43-case bank. Missed cases are queued for review; progress is saved separately from the existing measurement scores.');
    if(!body)return;
    body.innerHTML='<div class="ecg-adaptive-status"><span id="ecg-adaptive-level">LEVEL 1 · FOUNDATION</span><span id="ecg-adaptive-stats">0 answered · 0 correct</span></div><p id="ecg-adaptive-progress" class="ecg-advanced-note">Two consecutive correct answers increase the level. A missed diagnosis is added to the review queue.</p><article class="ecg-adaptive-card"><p class="ecg-kicker">CLINICAL VIGNETTE</p><p id="ecg-adaptive-patient"></p><p id="ecg-adaptive-findings" class="ecg-adaptive-findings"></p><div id="ecg-adaptive-options" class="ecg-adaptive-options" role="group" aria-label="Choose the most likely ECG interpretation"></div><div id="ecg-adaptive-feedback" class="ecg-advanced-result" hidden aria-live="polite"></div><div class="ecg-advanced-controls"><button type="button" class="ecg-advanced-button" id="ecg-adaptive-next">Next case</button><button type="button" class="ecg-advanced-button is-secondary" id="ecg-adaptive-reset">Reset adaptive progress</button></div></article>';
    const cases=safeCases();
    const key='medara.ecg.adaptive-cases.v1';
    const blank=()=>({level:1,streak:0,answered:0,correct:0,misses:{}});
    let state=blank(), current=null, answered=false, lastId=null;
    try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&typeof saved==='object')state={...blank(),...saved,misses:saved.misses||{}};}catch(_){}
    const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch(_){}};
    const levelName=['','FOUNDATION','INTERMEDIATE','ADVANCED'];
    const hardIds=new Set(['af-rvr','complete-av-block','paed-complete-av-block','hyperkalaemia','paed-hyperkalaemia','hypokalaemia','long-qt','paed-long-qt','inferior-stemi','pericarditis','brugada','svt','paed-svt','paed-vt','paed-rvh-tof','paed-lvh-hcm']);
    const mediumIds=new Set(['adult-athlete-brady','first-degree-av','rbbb','lbbb','wpw','sinus-tach-fever','paed-wpw','paed-vsd','paed-asd','paed-pericarditis']);
    const levelOf=c=>hardIds.has(c.id)?3:mediumIds.has(c.id)?2:1;
    const age=()=>$('#measurement-age-group')?.value||'adult';
    function paintStats(){
      $('#ecg-adaptive-level',body).textContent='LEVEL '+state.level+' · '+levelName[state.level];
      $('#ecg-adaptive-stats',body).textContent=state.answered+' answered · '+state.correct+' correct · '+Object.keys(state.misses).length+' case(s) to review';
    }
    function chooseCase(){
      if(!cases.length)return null;
      const eligible=cases.filter(c=>c.ageGroup===age());
      if(!eligible.length)return null;
      const due=eligible.filter(c=>(state.misses[c.id]||0)>0 && c.id!==lastId);
      if(due.length)return due.sort((a,b)=>(state.misses[b.id]||0)-(state.misses[a.id]||0))[0];
      let pool=eligible.filter(c=>levelOf(c)<=state.level && c.id!==lastId);
      if(state.level===3)pool=eligible.filter(c=>c.id!==lastId);
      if(!pool.length)pool=eligible.filter(c=>c.id!==lastId);
      if(!pool.length)pool=eligible;
      return pool[Math.floor(Math.random()*pool.length)];
    }
    function newCase(){
      current=chooseCase();answered=false;
      hide($('#ecg-adaptive-feedback',body));
      const options=$('#ecg-adaptive-options',body);options.replaceChildren();
      if(!current){
        $('#ecg-adaptive-patient',body).textContent='No cases are available for this age group.';
        $('#ecg-adaptive-findings',body).textContent='';
        $('#ecg-adaptive-next',body).disabled=true;paintStats();return;
      }
      lastId=current.id;
      $('#ecg-adaptive-patient',body).textContent=current.patient;
      $('#ecg-adaptive-findings',body).textContent='ECG clues: '+current.findings;
      $('#ecg-adaptive-next',body).disabled=true;
      const choices=[current.diagnosis,...(current.ddxList||[])].filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,5);
      for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
      choices.forEach((choice,index)=>{
        const button=el('button','ecg-adaptive-option',choice);button.type='button';
        button.addEventListener('click',()=>answer(choice,button));
        options.append(button);
      });
      $('#ecg-adaptive-progress',body).textContent=state.level===1?'Foundation: identify clear normal patterns and common straightforward findings.':state.level===2?'Intermediate: distinguish common conduction and rhythm patterns.': 'Advanced: interpret complex or high-risk patterns and avoid common mimics.';
      paintStats();
    }
    function answer(choice,button){
      if(answered||!current)return;
      answered=true;state.answered++;
      const correct=choice===current.diagnosis;
      if(correct){
        state.correct++;state.streak++;
        delete state.misses[current.id];
        if(state.streak>=2 && state.level<3){state.level++;state.streak=0;}
      } else {
        state.misses[current.id]=(state.misses[current.id]||0)+1;
        state.streak=0;state.level=Math.max(1,state.level-1);
      }
      persist();
      [...$('#ecg-adaptive-options',body).querySelectorAll('button')].forEach(b=>{
        b.disabled=true;
        if(b.textContent===current.diagnosis)b.classList.add('is-answer');
        else if(b===button)b.classList.add('is-wrong');
      });
      show($('#ecg-adaptive-feedback',body),'<strong>'+(correct?'Correct interpretation.':'Not correct — this case has been added to your review queue.')+'</strong><p><b>Diagnosis:</b> '+current.diagnosis+'</p><p><b>Why:</b> '+current.reason+'</p><p><b>Key clues:</b> '+current.findings+'</p>');
      $('#ecg-adaptive-feedback',body).classList.toggle('is-correct',correct);
      $('#ecg-adaptive-next',body).disabled=false;paintStats();
    }
    $('#ecg-adaptive-next',body).addEventListener('click',newCase);
    $('#ecg-adaptive-reset',body).addEventListener('click',()=>{
      if(!window.confirm('Reset only the adaptive case progress and review queue?'))return;
      state=blank();persist();lastId=null;newCase();
    });
    $('#measurement-age-group')?.addEventListener('change',()=>{lastId=null;newCase();});
    if(!cases.length){
      $('#ecg-adaptive-patient',body).textContent='The original clinical case bank could not be read. Reload the page or check the measurement module.';
      $('#ecg-adaptive-next',body).disabled=true;
    } else newCase();
  }

  function init() {
    try {
      mountMiLocalisation();
      mountArtifacts();
      mountDrugPatterns();
      mountFascicularBlocks();
      mountTachycardiaAlgorithm();
      mountBradycardiaAlgorithm();
      mountReportTrainer();
      mountAdaptiveCases();
    } catch(error) {
      console.error('ECG clinical skills module failed to initialise:',error);
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
