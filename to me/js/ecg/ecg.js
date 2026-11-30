import {initECGFoundationLab} from './ecg-education-lab.js?v=shb-lead-lab-4';
import {initECGChangesLab} from './ecg-changes-lab.js?v=ecg-sweep-lead-sync-4';
import {initRhythms} from './rhythm-ui.js?v=ecg-ui-copy-repair-3';
import {initClinicalExpansion} from './ecg-clinical-expansion.js?v=ecg-case-library-clarified-1';
import {DEFAULTS,normalize,timing,voltage,interval} from './ecg-model.js?v=course-bazett-model-1';
import {conductionStage as stageAt,conductionStageTime as stageTime,conductionWindows,CONDUCTION_COLORS,STAGE_KEYS} from './conduction-timing.js?v=live-follow-4';
import {PHASES,PARTS,QUESTIONS} from './ecg-content.js?v=ecg-audit-clinical-3';
import {renderECGGlossary} from './ecg-glossary.js?v=ecg-glossary-theme-2';
import {PEDIATRIC_SOURCE,PEDIATRIC_AGES,PEDIATRIC_PR_COLUMNS,PEDIATRIC_PR_ROWS,PEDIATRIC_QRS_COLUMNS,PEDIATRIC_QRS,PEDIATRIC_R_VOLTAGES,PEDIATRIC_S_VOLTAGES,PEDIATRIC_Q_VOLTAGES,PEDIATRIC_PATTERNS,PEDIATRIC_CASES,PEDIATRIC_QUESTIONS,PEDIATRIC_READING_STEPS} from './pediatric-ecg-data.js?v=ecg-ui-copy-repair-1';
import {PEDIATRIC_COURSE_SOURCE,PEDIATRIC_COURSE_HR,PEDIATRIC_APLS_HR_REFERENCE,PEDIATRIC_APLS_SOURCE,PEDIATRIC_COURSE_ECG_RULES,PEDIATRIC_REFERENCE_HIERARCHY} from './pediatric-course-reference.js?v=course-2026-2';
import {initECGAxisHypertrophyLearning} from './ecg-axis-hypertrophy.js?v=ecg-ui-copy-repair-2';
import {getContentScope,setContentScope,isContentVisible,contentTierOf,applyContentVisibility} from './ecg-content-scope.js?v=unified-content-scope-1';

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let settings={...DEFAULTS},time=0,playing=true,speed=.25,part='pr',follow=true,lastStage=-1,lessonStage=0,lastLessonStage=-1,explanationRequested=false,heart,heartLoading=false,tab='knowledge',interpretationTab='rhythm',quizIndex=0,answers=[],pediatricMode=true,pediatricAgeId='newborn',quizMode='core',contentScope=getContentScope();
const quizSessions=new Map();
document.documentElement.dataset.ecgScope=contentScope;

const rhythmUI=initRhythms();
const rhythmCourseCases=rhythmUI.getCasesPanel?.();
if(rhythmCourseCases)$('#clinical-cases-course')?.append(rhythmCourseCases);
let changesLab={activate(){},deactivate(){},refresh(){}};
const foundationLab=initECGFoundationLab({getSettings:()=>({...settings}),onLeadChange:()=>changesLab.refresh()});
changesLab=initECGChangesLab({
  getSettings:()=>({...settings}),
  getLead:()=>foundationLab.getActiveLead(),
  setLead:lead=>foundationLab.setActiveLead(lead),
  getContext:()=>({pediatricMode,ageId:pediatricAgeId})
});
initClinicalExpansion();
const labels={rate:['heart-rate','bpm'],pr:['pr-time','ms'],qrs:['qrs-time','ms'],qtc:['qtc-time','ms']};

$('#phase-list').innerHTML=PHASES.map((p,i)=>`<button class="phase-row" style="--signal:${CONDUCTION_COLORS[STAGE_KEYS[i]]}" data-phase="${i}" aria-pressed="false"><span class="phase-number">0${i+1}</span><span><strong>${p.name}</strong><small>${p.detail}</small></span></button>`).join('');
$('#interval-tabs').innerHTML=Object.entries(PARTS).map(([id,p])=>`<button data-part="${id}" aria-pressed="false">${p.label}</button>`).join('');

function getPediatricAge(){return PEDIATRIC_AGES.find(a=>a.id===pediatricAgeId)||PEDIATRIC_AGES[0];}
function courseHrReference(age){
  const groupByAge={newborn:'neonate',oneToThreeMonths:'infant',sixmonths:'infant',oneyear:'toddler',twoyears:'toddler',fouryears:'preschool',sixyears:'school',tenyears:'school',fourteen:'adolescent'};
  const group=groupByAge[age.id];
  return PEDIATRIC_COURSE_HR.find(item=>item.id===group)||null;
}
function rateBandIndex(rate){if(rate<60)return 0;if(rate<80)return 1;if(rate<100)return 2;if(rate<120)return 3;if(rate<140)return 4;if(rate<160)return 5;if(rate<=180)return 6;return 7;}
function ageRateBounds(age){
  const ref=courseHrReference(age);
  return ref?{lower:ref.awake[0],upper:ref.awake[1]}:null;
}
function prReferenceForRate(age,rate){
  const row=PEDIATRIC_PR_ROWS[rateBandIndex(rate)];
  return {row,cell:row?.cells?.[age.prCol]??null};
}
function selectedPrReference(){
  const age=getPediatricAge(),ref=prReferenceForRate(age,settings.rate);
  return {age,...ref};
}
function ageBaselineSettings(age=getPediatricAge(),qtc=settings.qtc){
  // RCH has no separate heart-rate row for 1–3 months. 120 bpm is only an initial
  // simulation value for that age selection; it is not presented as a reference mean.
  const rate=age.hr??120,ref=prReferenceForRate(age,rate),pr=ref.cell?.[0]??age.prMean??settings.pr;
  return {rate,pr,qrs:age.qrsMean,qtc,axis:age.axisMean};
}
function renderPediatricReference(){
  if(!pediatricMode)return;
  const age=getPediatricAge(),courseHR=courseHrReference(age),pr=selectedPrReference(),cell=pr.cell;
  const prValue='Course 120–200 ms · RCH '+(cell?(cell[0]==null?'mean not stated':cell[0]+' ms mean')+(cell[1]==null?'':' / ULN '+cell[1]+' ms'):'no value in this age/rate cell');
  const hrValue=courseHR?courseHR.awake[0]+'–'+courseHR.awake[1]+' awake · '+courseHR.sleeping[0]+'–'+courseHR.sleeping[1]+' asleep':'Course HR range unavailable';
  let hrNote=(courseHR?courseHR.label+' ('+courseHR.age+'), lecture slide 35. ':'')+(age.hr==null?'The model starts at 120 bpm as an illustrative setting.':'Model starts at '+age.hr+' bpm, the RCH selected-age mean (supplementary, not the course-table mean).');
  const ageNote=age.id==='fourteen'?'Course HR group is 12–15 years; RCH PR/QRS use the 12–16 year columns.':'';
  const qrsValue='Course 60–100 ms · RCH '+age.qrsMean+' ms mean';
  const items=[
    ['HEART RATE',hrValue,hrNote],
    ['QRS AXIS',age.axis,'RCH mean '+age.axisMean+'° · '+age.axisBand],
    ['PR INTERVAL',prValue,'RCH rate band '+pr.row.rate+' bpm · age column '+PEDIATRIC_PR_COLUMNS[age.prCol]],
    ['QRS DURATION',qrsValue,'RCH 98th-percentile ULN '+age.qrsUpper+' ms · '+PEDIATRIC_QRS_COLUMNS[age.qrsCol]]
  ];
  $('#pediatric-reference-grid').innerHTML=items.map(([label,value,note])=>`<div class="pediatric-reference-item"><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`).join('');
  const currentPR='Current model PR: '+settings.pr+' ms; current HR '+settings.rate+' bpm.';
  const discrepancy='Source check: slide 35 labels the awake/sleep table APLS, but these values match the PALS 2015 quick-reference table. The separate APLS 6th-edition age-point table is kept separately, not merged.';
  const qtNote='The live waveform and the University of Tripoli course use Bazett (QTc = QT / sqrt(RR)). Fridericia remains an optional alternative in the Measurement Lab.';
  $('#pediatric-reference-note').textContent=[currentPR,ageNote,discrepancy,qtNote,'The live waveform is synthetic; R/S/Q voltage tables are age-specific reference data and do not calibrate its per-lead amplitudes.'].filter(Boolean).join(' ');
}
function pediatricPartText(id){
  const age=getPediatricAge(),courseHR=courseHrReference(age),pr=selectedPrReference(),cell=pr.cell;
  const notes={
    p:'Course lecture slide 45: P-wave duration <120 ms and amplitude <2.5 mm. Slide 57 separately writes ≤3 mm for amplitude, so the lecture has a small internal discrepancy. RCH pediatric supplement: maximum duration <80 ms in infants and <100 ms in children, amplitude <3 mm. The course also gives a P-wave axis range 0° to +90° (slide 36).',
    pr:'Course lecture slide 46 gives a general PR range of 120–200 ms. RCH age/rate-specific supplement for '+age.label+' at '+settings.rate+' bpm: '+(cell?(cell[0]==null?'mean not stated':cell[0]+' ms mean')+(cell[1]==null?'':' / upper limit '+cell[1]+' ms'):'no value is published in this cell')+'. Current model PR is '+settings.pr+' ms. The course does not provide a neonatal PR table; use the age/rate-specific pediatric range for infants and do not apply the general interval alone.',
    qrs:'Course lecture slide 48 gives a general QRS duration of 60–100 ms. RCH age-specific supplement for '+age.label+': mean '+age.qrsMean+' ms, 98th-percentile upper limit '+age.qrsUpper+' ms ('+PEDIATRIC_QRS_COLUMNS[age.qrsCol]+'). Current model QRS is '+settings.qrs+' ms. The age-specific pediatric value refines the lecture’s general range.',
    st:'Course lecture slide 49: ST elevation up to 1 mm in limb leads and 2 mm in chest leads may be normal. RCH also describes elevation or depression up to these limits as possible normal variation. Check morphology, lead distribution and clinical context; this is not a stand-alone normality rule.',
    t:'Course lecture slide 50: V1 is upright in the first week, then usually inverts until adolescence; V5/V6 remain upright. The lecture lists V5/V6 amplitude as 5–7 mm under 1 year and 7–9 mm over 1 year. RCH refines the timing: upright right-precordial T waves are normal in the first 2–3 days, inversion commonly appears in the first week, and V1–V3 may remain juvenile during childhood.',
    qt:'Course lecture slide 51: QT is usually <450 ms and uses Bazett correction. RCH supplement: manual QTc reference >340 ms and ≤450 ms, usually measuring QT in II and V5 and using the tangent method to identify the T-wave end. The live synthetic model setting is a Bazett-corrected QTc; the separate student calculator uses Bazett, with Fridericia available as an optional comparison. These formulas are not interchangeable.',
    rr:'Course lecture slide 35, '+(courseHR?courseHR.label+' ('+courseHR.age+'): awake '+courseHR.awake[0]+'–'+courseHR.awake[1]+' bpm; asleep '+courseHR.sleeping[0]+'–'+courseHR.sleeping[1]+' bpm.':'no age-group range available.')+' Current model HR is '+settings.rate+' bpm. RCH selected-age mean '+(age.hr==null?'not separately listed':age.hr+' bpm')+' is supplementary. Interpret rate with sleep/awake state, rhythm, fever, pain, perfusion and clinical condition.'
  };
  return notes[id]||'Use the full ECG, age-specific reference and clinical context.';
}
function renderPediatricPartNote(){
  const box=$('#pediatric-lesson-callout');if(!box)return;
  box.hidden=false;
  box.replaceChildren();
  const note=document.createElement('p');
  note.textContent=pediatricPartText(part);
  box.append(note);
  const refs={
    p:'College: ECG 5th Year 2026 · pp.45, 57. Supplement: Royal Children’s Hospital Melbourne · Basic paediatric ECG interpretation.',
    pr:'College: ECG 5th Year 2026 · pp.46–47. Supplement: Royal Children’s Hospital Melbourne · age- and heart-rate-specific PR references.',
    qrs:'College: ECG 5th Year 2026 · pp.48, 62. Supplement: Royal Children’s Hospital Melbourne · paediatric QRS duration and morphology references.',
    st:'College: ECG 5th Year 2026 · pp.49, 63. Supplement: Royal Children’s Hospital Melbourne · paediatric ECG interpretation.',
    t:'College: ECG 5th Year 2026 · pp.50, 67. Supplement: Royal Children’s Hospital Melbourne · paediatric T-wave evolution.',
    qt:'College: ECG 5th Year 2026 · pp.51, 64. Supplement: Royal Children’s Hospital Melbourne · manual QT measurement and paediatric interpretation.',
    rr:'College: ECG 5th Year 2026 · pp.28–35. Supplement: APLS 6th edition and Royal Children’s Hospital references are kept separately.'
  };
  const details=document.createElement('details');details.className='ecg-lesson-source-details';
  const summary=document.createElement('summary');summary.textContent='Source & references';
  const source=document.createElement('p');source.textContent=refs[part]||'See the ECG 5th Year 2026 course map and the associated reference notes.';
  details.append(summary,source);box.append(details);
}
function pediatricPrInterpretation(){
  const age=getPediatricAge(),ref=selectedPrReference(),cell=ref.cell;
  const preset=$('#ecg-preset')?.value||'normal';
  const reference=cell
    ? 'RCH age/rate reference for '+age.label+' at '+settings.rate+' bpm: '+(cell[0]==null?'mean not stated':cell[0]+' ms mean')+(cell[1]==null?'':'; upper limit '+cell[1]+' ms')+'.'
    : 'RCH has no published PR reference cell for '+age.label+' at '+settings.rate+' bpm.';
  const courseRule='The college lecture gives a general PR range of 120–200 ms (slide 46); it does not give a neonatal age/rate table.';
  if(preset==='normal'){
    const status=cell?.[1]!=null
      ? (settings.pr<=cell[1]?'The current PR ('+settings.pr+' ms) is within the age/rate-specific upper limit.':'The current PR ('+settings.pr+' ms) is above the age/rate-specific upper limit.')
      : 'This age/rate cell does not provide an upper limit for judging PR.';
    const courseContext=(settings.pr>=120&&settings.pr<=200)?'It is also within the lecture’s general 120–200 ms interval.':'It is outside the lecture’s general 120–200 ms interval; for this age, do not label it abnormal solely from that non-age-adjusted rule.';
    return 'Current example: Normal sinus rhythm teaching baseline. '+status+' '+courseContext+' '+reference+' '+courseRule+' Interpret PR together with P-wave morphology, P-to-QRS relationship and the complete tracing.';
  }
  if(preset==='av'){
    const courseContext=(settings.pr>200)?'The PR also exceeds the lecture’s general upper limit.':'The PR is still within the lecture’s general 120–200 ms interval, but exceeds the more specific age/rate upper limit; this is an age-adjusted teaching example.';
    return 'Current example: first-degree AV block teaching pattern. PR is '+settings.pr+' ms. '+courseContext+' '+reference+' '+courseRule+' The schematic represents a constant prolonged PR with each P wave followed by a QRS; it is not a real patient tracing.';
  }
  const labels={brady:'Sinus bradycardia teaching example',tachy:'Faster sinus-rate teaching example',wide:'Wide-QRS teaching example',custom:'Custom ECG settings'};
  return (labels[preset]||'Current teaching example')+': current PR is '+settings.pr+' ms. '+reference+' The AV-block description applies only when PR is prolonged for the age/rate reference; it does not by itself diagnose this example.';
}
function showPart(id){
  part=id;const p=PARTS[id];
  $('#explanation-label').textContent=p.label.toUpperCase();
  $('#ecg-explanation-title').textContent=p.title;
  $('#ecg-explanation-meaning').textContent=p.meaning;
  $('#ecg-measure').textContent=p.measure;
  $('#ecg-change').textContent=(id==='pr'&&pediatricMode)?pediatricPrInterpretation():p.change;
  all('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.part===id)));
  renderPediatricPartNote();drawTrace();
}
function seekPhase(i){
  lessonStage=(i+PHASES.length)%PHASES.length;
  explanationRequested=true;
  const windows=conductionWindows(settings);
  time=lessonStage===7&&!windows.hasRest?windows.rr-.001:stageTime(lessonStage,settings);
  playing=false;
  showPart(PHASES[lessonStage].part);
  updatePlayback();updatePhase(true);
}
function syncSpeedSelects(){
  for(const select of [$('#ecg-speed')]){
    if(!select)continue;
    const option=[...select.options].find(item=>Math.abs(Number(item.value)-speed)<1e-9);
    if(option)select.value=option.value;
  }
}
function updatePlayback(){
  $('#ecg-play').textContent=playing?'Pause animation':'Play animation';
  $('#ecg-play').setAttribute('aria-label',playing?'Pause heart and ECG animation':'Play heart and ECG animation');
  $('#follow').textContent=follow?'Follow live âœ“':'Follow live';
  $('#follow').setAttribute('aria-pressed',String(follow));
  syncSpeedSelects();
}
function updatePhase(force=false){
  const s=timing(settings),windows=conductionWindows(settings),t=time%s.rr,stage=stageAt(t,settings);
  $('#cycle-time').textContent=Math.round(t*1000)+' ms';
  $('#ecg-scrub').value=Math.round(t/s.rr*1000);
  $('#live-stage').textContent=PHASES[stage].name;
  $('.phase-light').style.background=CONDUCTION_COLORS[STAGE_KEYS[stage]];

  // Follow live controls the moving highlight only. It never changes selected lesson text.
  const highlightedStage=follow?stage:lessonStage;
  all('[data-phase]').forEach(b=>{
    const index=+b.dataset.phase,selected=index===lessonStage,live=follow&&index===stage;
    const detail=b.querySelector('small');
    if(detail)detail.textContent=index===7&&!windows.hasRest?'No separate rest interval at this rate':PHASES[index].detail;
    b.classList.toggle('active',index===highlightedStage);
    b.classList.toggle('selected',selected);
    b.classList.toggle('live',live);
    b.classList.toggle('no-rest',index===7&&!windows.hasRest);
    b.setAttribute('aria-pressed',String(selected));
  });

  // The explanation is manual only; a separate rest phase may not exist at fast rates.
  if(explanationRequested&&(lessonStage!==lastLessonStage||force)){
    lastLessonStage=lessonStage;
    const phase=PHASES[lessonStage];
    const overlapNote=lessonStage===7&&!windows.hasRest?' At this rate, T-wave recovery reaches the next RR cycle, so this model has no separate interbeat rest interval.':'';
    $('#phase-explanation').textContent=phase.name+' — '+phase.text+overlapNote;
    renderPediatricPartNote();
  }
}
all('[data-phase]').forEach(b=>b.onclick=()=>seekPhase(+b.dataset.phase));
all('[data-part]').forEach(b=>b.onclick=()=>{
  playing=false;const range=interval(b.dataset.part,settings);
  time=(range[0]+range[1])/2;showPart(b.dataset.part);updatePlayback();updatePhase(true);
});
$('#ecg-play').onclick=()=>{playing=!playing;updatePlayback();};
$('#ecg-speed').onchange=e=>{speed=+e.target.value;syncSpeedSelects();};
$('#ecg-back').onclick=()=>seekPhase((follow?stageAt(time,settings):lessonStage)-1);
$('#ecg-step').onclick=()=>seekPhase((follow?stageAt(time,settings):lessonStage)+1);
$('#follow').onclick=()=>{follow=!follow;if(follow)playing=true;updatePlayback();updatePhase(true);};
$('#ecg-scrub').oninput=e=>{playing=false;time=+e.target.value/1000*timing(settings).rr;updatePlayback();updatePhase(true);};
function setSettings(input){
  settings=normalize(input);const s=timing(settings);time=Math.min(time,s.rr-.001);
  // PR remains the entered/reference-derived value. Fast cycles may overlap T recovery with the next P wave.
  $('#pr-time').min=40;$('#pr-time').max=320;$('#pr-time').step=1;
  for(const [key,[id,unit]] of Object.entries(labels)){
    $('#'+id).value=settings[key];$('#'+id+'-value').textContent=settings[key]+' '+unit;
  }
  $('#interval-readout').textContent=`RR ${Math.round(s.rr*1000)} ms · QT ${Math.round(s.qt*1000)} ms · PR ${settings.pr} ms${s.tEnd>=s.rr?' · T recovery overlaps next cycle':''}`;
  if(pediatricMode){renderPediatricReference();renderPediatricPartNote();}
  drawTrace();
  foundationLab.refreshTrace();
  changesLab.refresh();
  updatePhase(true);
}
function setExampleNote(message){const box=$('#ecg-example-note');if(box)box.textContent=message;}
function modeledPrCapacity(rate,qtc,reserveMs=5){
  const rr=60/rate,qt=qtc/1000*Math.sqrt(rr);
  return Math.floor((rr-qt-reserveMs/1000)*1000);
}
function applyTeachingExample(example,{resetQTc=false}={}){
  const age=getPediatricAge(),base=ageBaselineSettings(age,resetQTc?DEFAULTS.qtc:settings.qtc);
  const bounds=ageRateBounds(age),next={...base};
  let note='Age-adjusted baseline: HR, PR and QRS use the selected age and the available age/rate reference cells.';
  let activePart='pr';

  if(example==='av'){
    const lower=bounds?.lower??40;
    let chosen=null;
    for(let rate=base.rate;rate>=lower;rate--){
      const ref=prReferenceForRate(age,rate),upper=ref.cell?.[1];
      if(upper==null)continue;
      const targetPR=upper+20;
      if(targetPR<=modeledPrCapacity(rate,base.qtc,5)){chosen={rate,upper,targetPR,row:ref.row.rate};break;}
    }
    if(chosen){
      next.rate=chosen.rate;next.pr=chosen.targetPR;
      note='Age-adjusted first-degree AV block example: PR '+chosen.targetPR+' ms, 20 ms above the '+chosen.upper+' ms upper reference at the '+chosen.row+' bpm band. HR is '+chosen.rate+' bpm so the extended PR and QT can be shown in one teaching cycle.';
    }else{
      const ref=prReferenceForRate(age,base.rate);
      next.pr=base.pr;
      note='Illustrative PR-prolongation could not be assigned a validated threshold: no age/rate PR upper-limit cell is published in the selected age range. The age-baseline PR is retained rather than borrowing a limit from another rate band.';
    }
    activePart='pr';
  }else if(example==='brady'){
    next.rate=bounds?Math.max(40,bounds.lower-15):Math.max(40,base.rate-15);
    const ref=prReferenceForRate(age,next.rate);
    next.pr=ref.cell?.[0]??base.pr;
    note=(bounds?'College-reference sinus bradycardia teaching example: HR is 15 bpm below the lower edge of the awake '+courseHrReference(age).label+' range ('+bounds.lower+' bpm). This is a comparison exercise, not a diagnosis.':'Illustrative slower sinus rate: this age band has no matching college HR group.')+(ref.cell?.[0]==null?' The RCH PR table has no mean for this age/rate cell; the age-baseline PR is retained for the schematic waveform.':' PR is taken from the RCH age/rate mean.');
    activePart='rr';
  }else if(example==='tachy'){
    next.rate=bounds?Math.min(220,bounds.upper+10):Math.min(220,base.rate+30);
    const ref=prReferenceForRate(age,next.rate);
    next.pr=ref.cell?.[0]??base.pr;
    note=(bounds?'College-reference faster sinus teaching example: HR is 10 bpm above the awake '+courseHrReference(age).label+' upper range ('+bounds.upper+' bpm). The course describes sinus tachycardia as physiological, with narrow QRS and a P wave before every QRS; RCH says rate alone cannot distinguish it from SVT.':'Illustrative faster sinus rate: this age band has no matching college HR group.')+(ref.cell?.[0]==null?' The RCH PR table has no mean for this age/rate cell; the age-baseline PR is retained for the schematic waveform.':' PR is taken from the RCH age/rate mean.');
    activePart='rr';
  }else if(example==='wide'){
    next.qrs=Math.min(160,Math.max(100,age.qrsUpper)+20);
    note='Wide-QRS teaching example: QRS is set above the course lecture general upper limit of 100 ms and above the selected age-specific RCH upper limit ('+age.qrsUpper+' ms). This is a schematic waveform, not a patient tracing.';
    activePart='qrs';
  }else{
    example='normal';
    note=age.hr==null
      ?'Normal teaching baseline for '+age.label+'. The course HR table supplies the matching awake/sleep group range; because RCH has no selected-age mean here, the model starts at 120 bpm as an illustrative setting. PR and QRS use available RCH age-specific cells.'
      :'Normal teaching baseline for '+age.label+'. HR starts at the RCH selected-age mean as an illustrative model setting and must be compared with the college awake/sleep range. PR and QRS use RCH age-specific references as supplements to the college general limits. QTc remains the separate editable Fridericia model setting.';
  }

  setSettings(next);
  $('#ecg-preset').value=example;
  time=0;
  setExampleNote(note);
  showPart(activePart);
  updatePhase(true);
}
all('[data-setting]').forEach(input=>input.oninput=()=>{
  setSettings({...settings,[input.dataset.setting]:+input.value});
  $('#ecg-preset').value='custom';
  setExampleNote('Custom ECG settings. The displayed age/rate references remain visible for comparison; manual values are not automatically normalised to the selected age.');
});
const custom=document.createElement('option');custom.value='custom';custom.textContent='Custom settings';custom.disabled=true;$('#ecg-preset').append(custom);
$('#ecg-preset').onchange=e=>{if(e.target.value!=='custom')applyTeachingExample(e.target.value);};
$('#reset-ecg').onclick=()=>applyTeachingExample('normal',{resetQTc:true});

function tracePath(fn,start,end,scaleX,scaleY,base,offset){
  let d='';const steps=Math.max(400,Math.ceil((end-start)*700));
  for(let i=0;i<=steps;i++){const t=start+(end-start)*i/steps;d+=(i?'L':'M')+(offset+t*scaleX).toFixed(2)+','+(base-fn(t)*scaleY).toFixed(2);}
  return d;
}
let traceLayout;
function coloredWave(end,scale,scaleY,base,offset,dark=false){
  const s=timing(settings),w=conductionWindows(settings),C=dark?CONDUCTION_COLORS:{...CONDUCTION_COLORS,atrial:'#008b7e',av:'#db2855',his:'#c56a00',purkinje:'#9b32d1',recovery:'#46586f',rest:'#8a9691'};
  let paths='';const segments=[[0,s.pEnd,C.atrial],[s.pEnd,w.his[0],C.av],[w.his[0],s.prS,C.his],[s.prS,s.qrsEnd,C.purkinje],[s.qrsEnd,s.tStart,C.rest],[s.tStart,s.tEnd,C.recovery],[s.tEnd,s.rr,C.rest]];
  for(let start=0;start<end;start+=s.rr)for(const [a,b,color]of segments){
    if(start+a>=end)continue;
    paths+=`<path d="${tracePath(t=>voltage(t,settings),start+a,Math.min(end,start+b),scale,scaleY,base,offset)}" fill="none" stroke="${color}" stroke-width="${dark?3.3:3.2}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  return paths;
}
function drawHeartTrace(){
  const s=timing(settings),w=conductionWindows(settings),svg=$('#heart-ecg'),width=Math.max(240,svg.clientWidth||500),scale=(width-24)/s.rr;
  svg.setAttribute('viewBox',`0 0 ${width} 112`);
  let bands='';const boundaries=[0,.008,s.pEnd,w.his[0],w.bundle[0],w.bundle[1],s.qrsEnd,Math.min(s.tEnd,s.rr),s.rr];
  for(let i=0;i<8;i++)bands+=`<rect x="${12+boundaries[i]*scale}" y="94" width="${(boundaries[i+1]-boundaries[i])*scale}" height="8" rx="2" fill="${CONDUCTION_COLORS[STAGE_KEYS[i]]}"><title>${PHASES[i].name} · timing guide</title></rect>`;
  svg.innerHTML=`<path d="M12 57H${width-12}" stroke="#728078" opacity=".25"/>`+coloredWave(s.rr,scale,32,57,12,true)+bands+`<line id="heart-ecg-cursor" y1="24" y2="103" stroke="#eef1eb" opacity=".45"/><circle id="heart-ecg-dot" r="4" fill="#ffffff"/>`;
  svg.dataset.scale=scale;
}
function drawTrace(){
  drawHeartTrace();const svg=$('#ecg-trace'),w=Math.max(280,svg.clientWidth||800),s=timing(settings),h=220,start=28,scale=(w-45)/((w<560?1.2:2.2)*s.rr+.04),scaleY=60,domain=(w-45)/scale,offset=start+.04*scale,baseline=113;
  traceLayout={scale,scaleY,offset,w,domain};svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  let grid='';
  for(let t=0;t<=domain;t+=.04){const x=start+t*scale;grid+=`<path d="M${x} 22V180" stroke="${Math.round(t/.04)%5===0?'#dfcabc':'#eee2d7'}" stroke-width=".6"/>`;}
  for(let i=Math.ceil((22-baseline)/(scaleY*.1));i<=(180-baseline)/(scaleY*.1);i++){
    const y=baseline+i*scaleY*.1;grid+=`<path d="M${start} ${y}H${w-10}" stroke="${i%5===0?'#dfcabc':'#eee2d7'}" stroke-width=".5"/>`;
  }
  const [a,b]=interval(part,s),left=offset+a*scale,right=Math.min(w-10,offset+b*scale);
  let band=`<rect x="${left}" y="22" width="${Math.max(1,right-left)}" height="158" fill="#c4996b" opacity=".13"/><path d="M${left} 188v6H${right}v-6" fill="none" stroke="#96694b"/><text x="${Math.max(95,Math.min(w-95,(left+right)/2))}" y="211" text-anchor="middle" fill="#8e6549" font-size="10" font-family="monospace">${PARTS[part].label} · ${Math.round((b-a)*1000)} ms</text>`;
  const marks=[['P',.045],['QRS',s.prS+s.qrsS*.34],['T',s.tStart+s.tDuration/2]].map(([label,t])=>`<text x="${offset+t*scale}" y="15" text-anchor="middle" font-size="9" font-family="monospace" fill="#96816b">${label}</text>`).join('');
  svg.innerHTML=grid+band+coloredWave(domain-.04,scale,scaleY,baseline,offset)+marks+'<line id="ecg-cursor" y1="22" y2="180" stroke="#9c443e" stroke-width="1.5"/><circle id="ecg-dot" r="3" fill="#9c443e"/>';
  drawCursor();
}
function drawCursor(){
  const mini=$('#heart-ecg'),t=time%timing(settings).rr,xMini=12+t*Number(mini.dataset.scale);
  $('#heart-ecg-cursor')?.setAttribute('x1',xMini);$('#heart-ecg-cursor')?.setAttribute('x2',xMini);
  $('#heart-ecg-dot')?.setAttribute('cx',xMini);$('#heart-ecg-dot')?.setAttribute('cy',57-voltage(t,settings)*32);
  if(!traceLayout)return;
  const {scale,scaleY,offset,domain}=traceLayout;
  const visibleTime=time%Math.max(timing(settings).rr,Math.floor((domain-.04)/timing(settings).rr)*timing(settings).rr);
  const x=offset+visibleTime*scale;
  $('#ecg-cursor')?.setAttribute('x1',x);$('#ecg-cursor')?.setAttribute('x2',x);
  $('#ecg-dot')?.setAttribute('cx',x);$('#ecg-dot')?.setAttribute('cy',113-voltage(time,settings)*scaleY);
}
$('#ecg-trace').onclick=e=>{
  const rect=e.currentTarget.getBoundingClientRect(),s=timing(settings);
  time=Math.max(0,Math.min(traceLayout.domain-.04,(e.clientX-rect.left-traceLayout.offset)/traceLayout.scale));
  const t=time%s.rr;let key=t<.09?'p':t<s.prS?'pr':t<s.qrsEnd?'qrs':t<s.tStart?'st':t<s.tEnd?'t':'rr';
  playing=false;showPart(key);updatePlayback();updatePhase(true);
};
new ResizeObserver(()=>{if(tab==='conduction')drawTrace();}).observe($('#ecg-trace'));

function renderPediatricTables(){
  const header=(cols,firstColumn)=>'<thead><tr><th>'+firstColumn+'</th>'+cols.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead>';
  const cellValue=c=>!c?'—':(c[0]==null?'—':c[0])+' ('+(c[1]==null?'—':c[1])+')';
  $('#pediatric-hr-table').innerHTML='<caption>College heart-rate ranges — awake and sleeping states</caption><thead><tr><th scope="col">College age group / app profile</th><th scope="col">Awake (bpm)</th><th scope="col">Sleeping (bpm)</th></tr></thead><tbody>'+PEDIATRIC_COURSE_HR.map(row=>'<tr><th scope="row"><span class="ped-hr-group">'+row.label+'</span><small class="ped-hr-profile">'+row.age+'</small></th><td>'+row.awake[0]+'–'+row.awake[1]+'</td><td>'+row.sleeping[0]+'–'+row.sleeping[1]+'</td></tr>').join('')+'</tbody>';
  $('#pediatric-apls-hr-table').innerHTML='<thead><tr><th>Age point</th><th>APLS range (bpm)</th></tr></thead><tbody>'+PEDIATRIC_APLS_HR_REFERENCE.map(row=>'<tr><th>'+row.age+'</th><td>'+row.range[0]+'–'+row.range[1]+'</td></tr>').join('')+'</tbody>';
  $('#pediatric-rch-hr-table').innerHTML='<thead><tr><th>Selected age</th><th>RCH mean</th><th>RCH reference range</th></tr></thead><tbody>'+PEDIATRIC_AGES.map(age=>'<tr><th>'+age.age+'</th><td>'+(age.hr==null?'Not separately listed':age.hr+' bpm')+'</td><td>'+(age.hrRange==='Not separately listed'?'Not separately listed':age.hrRange+' bpm')+'</td></tr>').join('')+'</tbody>';
  $('#pediatric-course-rules-table').innerHTML='<thead><tr><th>ECG item</th><th>Value</th><th>Age band</th><th>Unit</th><th>Source / interpretation</th></tr></thead><tbody>'+PEDIATRIC_COURSE_ECG_RULES.map(rule=>'<tr><th>'+rule.label+'</th><td>'+rule.value+'</td><td>'+rule.ageBand+'</td><td>'+rule.unit+'</td><td>'+rule.source+' · '+rule.note+'</td></tr>').join('')+'</tbody>';
  const axisBands=PEDIATRIC_AGES.filter((age,i,all)=>all.findIndex(item=>item.axisBand===age.axisBand)===i);
  $('#pediatric-axis-table').innerHTML='<thead><tr><th>Axis age band</th><th>Mean QRS axis</th><th>Published reference range</th></tr></thead><tbody>'+axisBands.map(age=>'<tr><th>'+age.axisBand+'</th><td>'+age.axisMean+'°</td><td>'+age.axis+'</td></tr>').join('')+'</tbody>';
  $('#pediatric-pr-table').innerHTML=header(PEDIATRIC_PR_COLUMNS,'Heart rate (bpm)')+'<tbody>'+PEDIATRIC_PR_ROWS.map(row=>'<tr><th>'+row.rate+'</th>'+row.cells.map(c=>'<td>'+cellValue(c)+'</td>').join('')+'</tr>').join('')+'</tbody>';
  $('#pediatric-qrs-table').innerHTML=header(PEDIATRIC_QRS_COLUMNS,'Measurement')+'<tbody><tr><th>Mean (ms)</th>'+PEDIATRIC_QRS.map(v=>'<td>'+v[0]+'</td>').join('')+'</tr><tr><th>98th percentile ULN (ms)</th>'+PEDIATRIC_QRS.map(v=>'<td>'+v[1]+'</td>').join('')+'</tr></tbody>';
  const renderVoltage=(selector,data)=>{$(selector).innerHTML=header(PEDIATRIC_QRS_COLUMNS,'Lead')+'<tbody>'+data.map(row=>'<tr><th>'+row.lead+'</th>'+row.values.map(v=>'<td>'+cellValue(v)+'</td>').join('')+'</tr>').join('')+'</tbody>';};
  renderVoltage('#pediatric-r-voltage-table',PEDIATRIC_R_VOLTAGES);
  renderVoltage('#pediatric-s-voltage-table',PEDIATRIC_S_VOLTAGES);
  renderVoltage('#pediatric-q-voltage-table',PEDIATRIC_Q_VOLTAGES);
}
function renderPediatricStudy(){
  $('#pediatric-reading-list').innerHTML=PEDIATRIC_READING_STEPS.map(step=>'<li><strong>'+step[0]+'</strong>'+step[1]+'</li>').join('');
  $('#clinical-pattern-select').innerHTML=PEDIATRIC_PATTERNS.map((p,i)=>'<option value="'+i+'">'+p.title+'</option>').join('');
  renderPediatricPattern(0);
  $('#pediatric-case-list').innerHTML=PEDIATRIC_CASES.map(c=>'<article class="ped-case-item" data-content-tier="'+contentTierOf(c,'supplementary')+'"><span>'+c.tag+'</span><h4>'+c.title+'</h4><p>'+c.prompt+'</p><details><summary>Show reasoning</summary><p>'+c.answer+'</p></details></article>').join('');
  renderPediatricTables();updatePediatricQTc();
}
function renderPediatricPattern(index){
  const p=PEDIATRIC_PATTERNS[Number(index)]||PEDIATRIC_PATTERNS[0];
  $('#clinical-pattern-detail').innerHTML='<h4>'+p.title+'</h4><p class="pattern-cue">'+p.cue+'</p><p>'+p.body+'</p>';
}
function updatePediatricQTc(){
  const qt=Number($('#pediatric-qt').value),rr=Number($('#pediatric-rr').value);
  if(!Number.isFinite(qt)||!Number.isFinite(rr)||qt<=0||rr<=0){$('#pediatric-qtc-output').textContent='Enter valid QT and RR measurements';return;}
  $('#pediatric-qtc-output').textContent='QTc (Bazett): '+Math.round(qt/Math.sqrt(rr))+' ms';
}
function applyPediatricAge(){
  // A patient-age change always returns to that age's normal baseline so an old example
  // name cannot remain selected while the underlying values belong to a different age.
  applyTeachingExample('normal');
}
$('#pediatric-age').addEventListener('change',e=>{pediatricAgeId=e.target.value;applyPediatricAge();});
$('#clinical-pattern-select').addEventListener('change',e=>renderPediatricPattern(e.target.value));
$('#pediatric-qt').addEventListener('input',updatePediatricQTc);
$('#pediatric-rr').addEventListener('input',updatePediatricQTc);

const interpretationPanelIds={
  changes:'panel-changes',
  rhythm:'panel-rhythms',
  paediatric:'panel-paediatric',
  cases:'panel-interpretation-cases',
  pacemaker:'panel-interpretation-pacemaker'
};
function setInterpretationTab(id){
  if(!interpretationPanelIds[id])return;
  interpretationTab=id;
  all('[data-interpretation-tab]').forEach(button=>{
    const selected=button.dataset.interpretationTab===id;
    button.setAttribute('aria-selected',String(selected));
    button.tabIndex=selected?0:-1;
  });
  Object.entries(interpretationPanelIds).forEach(([key,panelId])=>{
    const panel=$('#'+panelId);
    if(panel)panel.hidden=key!==id;
  });
  rhythmUI.setMode(id==='cases'?'cases':'learning');
  const active=tab==='interpretation';
  rhythmUI.setActive(active&&id==='rhythm');
  if(active&&id==='changes')changesLab.activate();else changesLab.deactivate();
  if(active&&id==='rhythm')window.dispatchEvent(new Event('resize'));
}
function setTab(id){
  const available=['electrophysiology','conduction','leads','measurement','interpretation','knowledge'];
  if(!available.includes(id))return;
  tab=id;
  all('[data-tab]').forEach(b=>{
    const selected=b.dataset.tab===id;
    b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;
    $('#panel-'+b.dataset.tab).hidden=!selected;
  });
  if(id==='leads')foundationLab.activate();else foundationLab.deactivate();
  if(id==='interpretation')setInterpretationTab(interpretationTab);
  else{
    rhythmUI.setActive(false);
    rhythmUI.setMode('learning');
    changesLab.deactivate();
  }
  if(id==='conduction'){
    if(!heart&&!heartLoading)initHeart();
    heart?.setActive(true);
    drawTrace();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      heart?.setActive(true);heart?.resize();heart?.update(time,settings);
      if(heart?.renderedOnce)$('#heart-loading').hidden=true;
    }));
  }else heart?.setActive(false);
}
all('[data-tab]').forEach((b,i)=>{
  b.onclick=()=>setTab(b.dataset.tab);
  b.onkeydown=e=>{
    const tabs=all('[data-tab]');
    if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();
      const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      setTab(tabs[n].dataset.tab);tabs[n].focus();
    }
  };
});
all('[data-interpretation-tab]').forEach((b,i)=>{
  b.onclick=()=>setInterpretationTab(b.dataset.interpretationTab);
  b.onkeydown=e=>{
    const tabs=all('[data-interpretation-tab]');
    if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault();
      const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      setInterpretationTab(tabs[n].dataset.interpretationTab);tabs[n].focus();
    }
  };
});
all('[data-tab-jump]').forEach(button=>button.addEventListener('click',()=>setTab(button.dataset.tabJump)));
function openCourseMapTarget(button){
  const targetTab=button.dataset.courseTab;
  if(!targetTab)return;
  setTab(targetTab);
  const subtab=button.dataset.courseSubtab;
  if(targetTab==='interpretation'&&subtab)setInterpretationTab(subtab);
  const partId=button.dataset.coursePart;
  if(partId&&targetTab==='conduction')showPart(partId);
  if(partId&&targetTab==='interpretation'&&subtab==='changes')changesLab.setPart?.(partId);
  requestAnimationFrame(()=>{
    const target=document.getElementById(button.dataset.courseTarget)||document.getElementById('panel-'+targetTab);
    if(!target)return;
    for(let node=target;node&&node!==document.body;node=node.parentElement){
      if(node instanceof HTMLDetailsElement)node.open=true;
    }
    target.style.scrollMarginTop='112px';
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const scroller=document.scrollingElement||document.documentElement;
      const top=target.getBoundingClientRect().top+scroller.scrollTop-112;
      scroller.scrollTop=Math.max(0,top);
    }));
  });
}
all('[data-course-map-open]').forEach(button=>button.addEventListener('click',()=>openCourseMapTarget(button)));
all('[data-interpretation-jump]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();
  setTab('interpretation');
  setInterpretationTab(link.dataset.interpretationJump);
}));
all('[data-knowledge-jump]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();
  setTab('knowledge');
  document.querySelector('#knowledge-pediatric-ecg')?.scrollIntoView({behavior:'smooth',block:'start'});
}));

function renderAxisExplorer(){
  const input=$('#ecg-change-axis-angle');
  if(!input)return;
  const angle=Number(input.value),rad=angle*Math.PI/180;
  const x=160+78*Math.cos(rad),y=118+78*Math.sin(rad);
  $('#ecg-change-axis-value').textContent=(angle>0?'+':'')+angle+'°';
  $('#ecg-change-axis-vector').setAttribute('x2',x.toFixed(1));
  $('#ecg-change-axis-vector').setAttribute('y2',y.toFixed(1));
  $('#ecg-change-axis-tip').setAttribute('cx',x.toFixed(1));
  $('#ecg-change-axis-tip').setAttribute('cy',y.toFixed(1));
  const projection=leadAxis=>Math.cos((angle-leadAxis)*Math.PI/180);
  const describe=value=>Math.abs(value)<.15?'Near-isoelectric':value>0?'Positive':'Negative';
  const i=projection(0),ii=projection(60),avf=projection(90);
  $('#ecg-change-axis-i').textContent=describe(i)+' ('+i.toFixed(2)+')';
  $('#ecg-change-axis-ii').textContent=describe(ii)+' ('+ii.toFixed(2)+')';
  $('#ecg-change-axis-avf').textContent=describe(avf)+' ('+avf.toFixed(2)+')';
  let quadrant='Near a quadrant boundary — use Lead II to refine the direction';
  if(i>.15&&avf>.15)quadrant='Quadrant I · Lead I + / aVF +';
  else if(i<-.15&&avf>.15)quadrant='Quadrant II · Lead I − / aVF +';
  else if(i<-.15&&avf<-.15)quadrant='Quadrant III · Lead I − / aVF −';
  else if(i>.15&&avf<-.15)quadrant='Quadrant IV · Lead I + / aVF −';
  $('#ecg-change-axis-quadrant').textContent=quadrant;
  const norm=((angle+180)%360+360)%360-180;
  let classification='Extreme axis deviation (adult convention)';
  if(norm>=-30&&norm<=90)classification='Normal adult QRS axis (-30° to +90°)';
  else if(norm< -30&&norm>=-90)classification='Left axis deviation (adult convention)';
  else if(norm>90&&norm<=180)classification='Right axis deviation (adult convention)';
  const axisClass=$('#ecg-change-axis-classification');
  if(axisClass)axisClass.textContent=classification+' · pediatric values require age-specific limits';
}
$('#ecg-change-axis-angle')?.addEventListener('input',renderAxisExplorer);
renderAxisExplorer();
initECGAxisHypertrophyLearning();

function quizContentTier(question){
  if(question.contentTier||question.source||question.sourceLine)return contentTierOf(question,'supplementary');
  if(quizMode==='pediatric')return contentTierOf(question,'supplementary');
  return contentTierOf({id:question.category},'supplementary');
}
function getQuizQuestions(){
  const bank=quizMode==='pediatric'?PEDIATRIC_QUESTIONS:QUESTIONS;
  return bank.filter(question=>isContentVisible({contentTier:quizContentTier(question)},contentScope));
}
function escapeQuizText(value){
  return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function renderQuiz(){
  const bank=getQuizQuestions(),done=quizIndex>=bank.length;
  $('#quiz-heading').textContent=quizMode==='pediatric'?'Pediatric ECG interpretation':'Understand the ECG';
  $('#quiz-description').textContent=quizMode==='pediatric'
    ?'Apply age-specific ECG concepts to pediatric examples.'
    :'Questions based directly on the ECG Glossary: foundations, waveforms, intervals, paper calibration and the link between electrical activity and contraction.';
  all('[data-quiz-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.quizMode===quizMode)));
  $('#quiz-progress-ecg').innerHTML=bank.map((_,i)=>'<span class="'+(i<quizIndex?'done':i===quizIndex?'current':'')+'"></span>').join('');
  $('#question-feedback').textContent='';
  $('#question-explore').hidden=true;
  $('#question-next').hidden=true;
  const review=$('#question-review');
  if(review)review.innerHTML='';
  if(done){
    const correctCount=answers.filter(answer=>answer?.correct).length;
    $('#question-count').textContent='SET COMPLETE';
    $('#question-text').textContent='You answered '+correctCount+' of '+bank.length+' questions correctly.';
    $('#question-options').innerHTML='';
    $('#question-feedback').textContent='Use the review below to revisit each concept, compare your answer with the correct one and read the explanation.';
    if(review){
      review.innerHTML='<details class="question-review-list"><summary>Review all questions and explanations</summary><div class="question-review-items">'+bank.map((q,index)=>{
        const answer=answers[index],chosen=answer?q.options[answer.selected]:'Not answered',correctAnswer=q.options[q.answer];
        return '<article class="question-review-item"><span>'+escapeQuizText(q.category||'ECG review')+' · QUESTION '+(index+1)+'</span><h4>'+escapeQuizText(q.q)+'</h4><p class="'+(answer?.correct?'review-correct':'review-incorrect')+'"><strong>Your answer:</strong> '+escapeQuizText(chosen)+'</p><p><strong>Correct answer:</strong> '+escapeQuizText(correctAnswer)+'</p><p><strong>Explanation:</strong> '+escapeQuizText(q.why)+'</p></article>';
      }).join('')+'</div></details>';
    }
    $('#question-next').textContent='Try again';
    $('#question-next').hidden=false;
    return;
  }
  const q=bank[quizIndex];
  const optionOrder=q.options.map((value,sourceIndex)=>({value,sourceIndex}));
  for(let i=optionOrder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[optionOrder[i],optionOrder[j]]=[optionOrder[j],optionOrder[i]];}
  $('#question-count').textContent=(q.category?(q.category.toUpperCase()+' · '):'')+'QUESTION '+(quizIndex+1)+' / '+bank.length;
  $('#question-text').textContent=q.q;
  $('#question-options').innerHTML=optionOrder.map(({value,sourceIndex})=>'<button class="answer-button" data-choice="'+sourceIndex+'">'+escapeQuizText(value)+'</button>').join('');
  all('[data-choice]').forEach(button=>button.onclick=()=>{
    const selected=Number(button.dataset.choice),correct=selected===q.answer;
    answers[quizIndex]={selected,correct};
    all('[data-choice]').forEach(option=>{
      option.disabled=true;
      option.classList.toggle('correct',Number(option.dataset.choice)===q.answer);
      option.classList.toggle('wrong',option===button&&!correct);
    });
    $('#question-feedback').textContent=(correct?'Correct. ':'Not quite. ')+q.why;
    $('#question-explore').hidden=!q.part;
    $('#question-next').textContent=quizIndex===bank.length-1?'See results':'Next question';
    $('#question-next').hidden=false;
  });
}
function quizSessionKey(scope=contentScope,mode=quizMode){return scope+':'+mode;}
function saveQuizSession(scope=contentScope,mode=quizMode){quizSessions.set(quizSessionKey(scope,mode),{quizIndex,answers:answers.map(answer=>answer?{...answer}:null)});}
function restoreQuizSession(scope=contentScope,mode=quizMode){
  const saved=quizSessions.get(quizSessionKey(scope,mode));
  if(saved){quizIndex=saved.quizIndex;answers=saved.answers.map(answer=>answer?{...answer}:null);}
  else{quizIndex=0;answers=[];}
}
all('[data-quiz-mode]').forEach(b=>b.onclick=()=>{
  saveQuizSession();quizMode=b.dataset.quizMode;restoreQuizSession();renderQuiz();
});
$('#question-next').onclick=()=>{
  const bank=getQuizQuestions();
  if(quizIndex>=bank.length){quizIndex=0;answers=[];}else quizIndex++;
  renderQuiz();
};
function applyContentScope(scope){
  if(scope!=='college'&&scope!=='all')return;
  saveQuizSession();
  contentScope=setContentScope(scope);
  applyContentVisibility(document,contentScope);
  const note=$('#ecg-course-scope-note');
  if(note)note.textContent=scope==='college'
    ?'The ECG workspace now focuses on the university lecture while keeping essential tools and paediatric reference support available.'
    :'All SHBACE ECG lessons, extended topics and practice banks are available in this view.';
  restoreQuizSession();
  renderQuiz();
}
const courseScope=$('#ecg-course-scope');
if(courseScope){
  courseScope.value=contentScope;
  courseScope.addEventListener('change',()=>applyContentScope(courseScope.value));
  applyContentScope(contentScope);
}
$('#question-explore').onclick=()=>{
  const q=getQuizQuestions()[quizIndex];if(!q?.part)return;
  setTab('conduction');showPart(q.part);time=interval(q.part,settings)[0];playing=false;updatePlayback();updatePhase(true);
  $('#interval-tabs').scrollIntoView({block:'center',behavior:'smooth'});
};

all('[data-heart-view]').forEach(b=>b.onclick=()=>heart?.setView(b.dataset.heartView));
$('#ghost').onchange=e=>heart?.setGhost(e.target.checked);
async function initHeart(){
  if(heart||heartLoading)return;
  heartLoading=true;
  try{
    const {ECGHeart}=await import('./ecg-heart.js?v=shb-active-heart-3');
    heart=new ECGHeart($('#ecg-heart'),seekPhase);
    heart.onError=message=>{$('#heart-loading').hidden=false;$('#heart-loading').textContent=message;};
    $('#heart-loading').hidden=false;$('#heart-loading').textContent='Preparing 3D heart anatomy…';
    await heart.load();heart.setGhost($('#ghost').checked);
    await new Promise(resolve=>requestAnimationFrame(()=>{
      const visible=tab==='conduction';
      heart?.setActive(visible);
      if(visible){heart?.resize();heart?.update(time,settings);}
      resolve();
    }));
    if(tab==='conduction'){
      await new Promise((resolve,reject)=>{
        let frames=0;
        const verify=()=>{
          if(tab!=='conduction'){resolve(false);return;}
          if(heart?.renderedOnce&&heart.renderer.domElement.width>0){resolve(true);return;}
          if(++frames>120){reject(new Error('The 3D heart did not render after the anatomy loaded.'));return;}
          requestAnimationFrame(verify);
        };
        requestAnimationFrame(verify);
      }).then(rendered=>{if(rendered)$('#heart-loading').hidden=true;});
    }
  }catch(error){
    $('#heart-loading').textContent='The 3D heart could not load. Reload to retry; the ECG and learning controls still work.';
    console.error(error);
  }finally{heartLoading=false;}
}
renderPediatricStudy();

setSettings(DEFAULTS);applyPediatricAge();showPart('pr');updatePlayback();renderQuiz();
renderECGGlossary(document.querySelector('#knowledge-glossary-sections'),document.querySelector('#knowledge-glossary-count'));
document.querySelector('#cell-ap-open-knowledge')?.addEventListener('click',()=>{
  setTab('knowledge');
  document.querySelector('#panel-knowledge')?.scrollIntoView({behavior:'smooth',block:'start'});
});
const requestedTab=new URLSearchParams(location.search).get('tab');
if(requestedTab==='changes')interpretationTab='changes';
else if(requestedTab==='rhythms')interpretationTab='rhythm';
const initialTab=requestedTab==='axis'?'leads':requestedTab==='practice'?'knowledge':
  (requestedTab==='rhythms'||requestedTab==='changes'?'interpretation':requestedTab);
setTab(['conduction','electrophysiology','leads','measurement','interpretation','knowledge'].includes(initialTab)?initialTab:'knowledge');
playing=true;updatePlayback();
let last=performance.now();
function animate(now){
  requestAnimationFrame(animate);const delta=Math.min((now-last)/1000,.1);last=now;if(window.__shbEcgActive!==true)return;if(window.__shbEcgActive!==true)return;
  if(document.hidden)return;
  const sharedHeartTab=tab==='conduction';
  if(playing&&sharedHeartTab)time=(time+delta*speed)%(2*timing(settings).rr);
  if(sharedHeartTab){updatePhase();drawCursor();heart?.update(time%timing(settings).rr,settings);}
}
requestAnimationFrame(animate);
window.addEventListener('pagehide',e=>{if(!e.persisted)heart?.dispose();});
window.addEventListener('pageshow',e=>{if(e.persisted)heart?.resize();});
