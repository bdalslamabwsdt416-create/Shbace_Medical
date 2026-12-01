import {PEDIATRIC_AGES} from './pediatric-ecg-data.js?v=ecg-ui-copy-repair-1';
import {PEDIATRIC_COURSE_HR} from './pediatric-course-reference.js?v=course-2026-2';
import {voltage,timing} from './ecg-model.js?v=integrated-5';

const $ = (selector, root=document) => root.querySelector(selector);
const LEAD_INFO = {
  I:   {type:'Bipolar limb lead', angle:'0°', positive:'LA', negative:'RA', refs:[], region:'lateral', territory:'High lateral view', area:'Left lateral wall', note:'Lead I records the potential difference from the right arm (negative) to the left arm (positive). It contributes to the lateral view of the heart.'},
  II:  {type:'Bipolar limb lead', angle:'+60°', positive:'LL', negative:'RA', refs:[], region:'inferior', territory:'Inferior view', area:'Inferior surface', note:'Lead II runs from the right arm (negative) towards the left leg (positive). It is commonly used for rhythm monitoring and views the inferior electrical direction.'},
  III: {type:'Bipolar limb lead', angle:'+120°', positive:'LL', negative:'LA', refs:[], region:'inferior', territory:'Inferior view', area:'Inferior surface', note:'Lead III records the potential difference from the left arm (negative) to the left leg (positive). Interpret it with leads II and aVF.'},
  aVR: {type:'Augmented unipolar limb lead', angle:'−150°', positive:'RA', negative:'Wilson reference', refs:['LA','LL'], region:'none', territory:'Rightward view', area:'No single isolated wall', note:'aVR looks from the right shoulder. Its reference is the average of the left arm and left leg electrodes. It is not assigned to one local myocardial wall.'},
  aVL: {type:'Augmented unipolar limb lead', angle:'−30°', positive:'LA', negative:'Wilson reference', refs:['RA','LL'], region:'lateral', territory:'High lateral view', area:'High lateral surface', note:'aVL looks from the left shoulder. Its reference is the average of the right arm and left leg electrodes. It contributes to the high-lateral view.'},
  aVF: {type:'Augmented unipolar limb lead', angle:'+90°', positive:'LL', negative:'Wilson reference', refs:['RA','LA'], region:'inferior', territory:'Inferior view', area:'Inferior surface', note:'aVF looks from the feet towards the heart. Its reference is the average of the right arm and left arm electrodes.'},
  V1:  {type:'Unipolar chest lead', angle:'Anterior / right parasternal', positive:'V1', negative:'Wilson central terminal', refs:['RA','LA','LL'], region:'septal', territory:'Right anterior / septal view', area:'Right ventricular side (college anatomical relation)', note:'V1 is placed at the 4th intercostal space, right sternal border. The course relates V1–V2 to the right ventricular side; these leads do not isolate one anatomical wall.'},
  V2:  {type:'Unipolar chest lead', angle:'Anterior / left parasternal', positive:'V2', negative:'Wilson central terminal', refs:['RA','LA','LL'], region:'septal', territory:'Right anterior / septal view', area:'Right ventricular side (college anatomical relation)', note:'V2 is placed at the 4th intercostal space, left sternal border. Read it together with V1 and the remaining precordial leads.'},
  V3:  {type:'Unipolar chest lead', angle:'Anterior', positive:'V3', negative:'Wilson central terminal', refs:['RA','LA','LL'], region:'anterior', territory:'Anterior view', area:'Interventricular septum (college anatomical relation)', note:'V3 is positioned halfway between V2 and V4. It contributes to the anterior view.'},
  V4:  {type:'Unipolar chest lead', angle:'Anterior', positive:'V4', negative:'Wilson central terminal', refs:['RA','LA','LL'], region:'anterior', territory:'Anterior view', area:'Interventricular septum (college anatomical relation)', note:'V4 is placed at the 5th intercostal space, left midclavicular line. Place V4 before V3 so that V3 can be positioned halfway between them.'},
  V5:  {type:'Unipolar chest lead', angle:'Left lateral', positive:'V5', negative:'Wilson central terminal', refs:['RA','LA','LL'], region:'lateral', territory:'Lateral view', area:'Left ventricular lateral side (college anatomical relation)', note:'V5 is placed at the left anterior axillary line, horizontally level with V4. The course relates V5–V6 to the left ventricular lateral surface.'},
  V6:  {type:'Unipolar chest lead', angle:'Left lateral', positive:'V6', negative:'Wilson central terminal', refs:['RA','LA','LL'], region:'lateral', territory:'Lateral view', area:'Left ventricular lateral side (college anatomical relation)', note:'V6 is placed at the left midaxillary line, horizontally level with V4 and V5.'}
};

// Landmarks use the thorax manifest's Three.js frame: negative X is the patient's right in a front view,
// positive X is the patient's left; Y tracks the intercostal level. Markers are projected onto the real skin
// surface, while the transparent skin lets learners see the rib cage behind the correctly placed electrodes.
const PRECORDIAL_MODEL_COORDS = Object.freeze({
  fourthIntercostalY: -.13,
  // Calibrated against the actual anterior rib mesh at the left midclavicular line:
  // V4 sits in the visible gap between ribs 5 and 6, not on rib 5.
  fifthIntercostalY: -.645,
  rightSternalX: -.28,
  leftSternalX: .28,
  leftMidclavicularX: .83,
  leftAnteriorAxillaryX: 1.125, // model's anterior axillary-line landmark
  leftMidaxillaryX: 1.42
});
const midpointCoordinate = (a,b) => (a+b)/2;

const ELECTRODES = [
  // Limb markers are schematic teaching reminders around the torso model.
  // The standard RA/LA/RL/LL application sites remain on the limbs, not on the chest wall.
  {id:'ra',code:'RA',name:'Right arm electrode',position:'Schematic right-arm marker; the standard electrode site is on the right limb',placement:'limb',schematicFallback:true,system:'heart',x:-.83,y:.68},
  {id:'la',code:'LA',name:'Left arm electrode',position:'Schematic left-arm marker; the standard electrode site is on the left limb',placement:'limb',schematicFallback:true,system:'heart',x:.83,y:.68},
  {id:'rl',code:'RL',name:'Right leg electrode',position:'Schematic right-leg marker; the standard electrode site is on the right lower limb',placement:'limb',schematicFallback:true,system:'heart',x:-.72,y:-1.02},
  {id:'ll',code:'LL',name:'Left leg electrode',position:'Schematic left-leg marker; the standard electrode site is on the left lower limb',placement:'limb',schematicFallback:true,system:'heart',x:.72,y:-1.02},
  // Thorax-model transform: x/100 and (z-1230)/100.
  // V1 and V2 share the 4th intercostal level; V3 is the V2–V4 midpoint.
  {id:'v1',code:'V1',name:'V1',position:'4th intercostal space, right sternal border',placement:'precordial',system:'heart',x:PRECORDIAL_MODEL_COORDS.rightSternalX,y:PRECORDIAL_MODEL_COORDS.fourthIntercostalY},
  {id:'v2',code:'V2',name:'V2',position:'4th intercostal space, left sternal border',placement:'precordial',system:'heart',x:PRECORDIAL_MODEL_COORDS.leftSternalX,y:PRECORDIAL_MODEL_COORDS.fourthIntercostalY},
  {id:'v3',code:'V3',name:'V3',position:'Midway between V2 and V4',placement:'precordial',system:'heart',x:midpointCoordinate(PRECORDIAL_MODEL_COORDS.leftSternalX,PRECORDIAL_MODEL_COORDS.leftMidclavicularX),y:midpointCoordinate(PRECORDIAL_MODEL_COORDS.fourthIntercostalY,PRECORDIAL_MODEL_COORDS.fifthIntercostalY)},
  // V4–V6 share one horizontal level: midclavicular → anterior axillary → midaxillary.
  // V3 remains the true midpoint between V2 and the anatomically calibrated V4 point.
  {id:'v4',code:'V4',name:'V4',position:'5th intercostal space, left midclavicular line',placement:'precordial',system:'heart',x:PRECORDIAL_MODEL_COORDS.leftMidclavicularX,y:PRECORDIAL_MODEL_COORDS.fifthIntercostalY},
  {id:'v5',code:'V5',name:'V5',position:'Left anterior axillary line, horizontally level with V4 and V6',placement:'precordial',system:'heart',x:PRECORDIAL_MODEL_COORDS.leftAnteriorAxillaryX,y:PRECORDIAL_MODEL_COORDS.fifthIntercostalY},
  {id:'v6',code:'V6',name:'V6',position:'5th intercostal space, left midaxillary line, horizontally level with V4 and V5',placement:'precordial',system:'heart',x:PRECORDIAL_MODEL_COORDS.leftMidaxillaryX,y:PRECORDIAL_MODEL_COORDS.fifthIntercostalY}
];

const METHOD_DATA = {
  countoff: {title:'Count-off method',tag:'REGULAR RHYTHM',description:'At 25 mm/s, each large square represents 0.2 seconds. Count the large squares between two consecutive R peaks, then use 300 divided by that distance.',measurement:'Measure one complete R–R interval on the ECG paper.'},
  rr: {title:'R–R distance method',tag:'REGULAR RHYTHM',description:'At 25 mm/s, each small square represents 0.04 seconds. Count the small squares between consecutive R peaks, then divide 1500 by that distance.',measurement:'Count the small squares from one R peak to the next.'},
  seconds: {title:'6 / 10-second method',tag:'REGULAR OR IRREGULAR',description:'Count every QRS complex across the whole timed strip. Multiply the count by 10 for a 6-second strip or by 6 for a 10-second strip. This method is useful for irregular rhythms.',measurement:'Count every QRS complex in the complete 6- or 10-second strip.'},
  ruler: {title:'ECG ruler',tag:'REGULAR RHYTHM',description:'Align the zero mark of an ECG ruler with one R peak and read the distance to the next R peak. Use the ruler calibrated for 25 mm/s.',measurement:'Measure the R–R distance with the ruler and convert it to beats per minute.'}
};

export function initECGFoundationLab(options={}) {
  const getSettings = options.getSettings || (()=>({rate:72,pr:160,qrs:90,qtc:410,axis:60}));
  const required = ['#ecg-lead-grid','#ecg-thorax-view','#ecg-paper-lab','#hr-method-grid'];
  if (required.some(s=>!$(s))) return {activate(){},deactivate(){},refreshTrace(){}};

  let thorax=null, loading=false, active=false, activeLead=(()=>{try{const saved=localStorage.getItem('medara.ecg.activeLead.v1');return LEAD_INFO[saved]?saved:'II';}catch{return 'II';}})(), activeElectrode='v1';
  let paperSpeed=25, calibration=10, method='countoff', windowSeconds=6, solutionVisible=false;
  let currentHRChallenge=null,hrExerciseNumber=0,lastHRChallengeKey='';

  const leadGrid=$('#ecg-lead-grid');
  const electrodeChips=$('#ecg-electrode-chips');
  leadGrid.innerHTML=Object.keys(LEAD_INFO).map(name=>'<button type="button" class="ecg-lead-choice" data-ecg-lead="'+name+'" aria-pressed="'+(name==='II')+'">'+name+'</button>').join('');
  electrodeChips.innerHTML=ELECTRODES.map(e=>'<button type="button" class="ecg-electrode-chip" data-electrode="'+e.id+'" aria-pressed="'+(e.id==='v1')+'">'+e.code+'</button>').join('');
  $('#hr-method-grid').innerHTML=[
    ['countoff','Count-off'],['rr','R–R distance'],['seconds','6 / 10 seconds'],['ruler','ECG ruler']
  ].map(item=>'<button type="button" data-hr-method="'+item[0]+'" aria-pressed="'+(item[0]==='countoff')+'">'+item[1]+'</button>').join('');

  const hrCaseMeta=$('#hr-case-meta');
  if(hrCaseMeta&&!$('#hr-age-profile')){
    const ageControl=document.createElement('div');
    ageControl.className='hr-age-profile-control';
    ageControl.id='hr-age-profile-control';
    ageControl.innerHTML='<label for="hr-age-profile">Patient age profile for heart-rate practice</label><select id="hr-age-profile"><option value="adult">Adult</option></select><small>Select a paediatric age to use that age band\'s awake heart-rate range.</small>';
    hrCaseMeta.insertAdjacentElement('afterend',ageControl);
    const hrAge=$('#hr-age-profile');
    const sourceAge=$('#pediatric-age');
    if(hrAge&&sourceAge)hrAge.insertAdjacentHTML('beforeend',sourceAge.innerHTML);
  }
  const hrFeedback=$('#hr-method-feedback');
  if(hrFeedback&&!$('#hr-rate-category-question')){
    const question=document.createElement('section');
    question.id='hr-rate-category-question';
    question.className='hr-rate-category-question';
    question.hidden=true;
    question.innerHTML='<strong>Now classify this heart rate for the selected age</strong><p id="hr-rate-category-prompt"></p><div id="hr-rate-category-options" class="hr-inline-options" role="group" aria-label="Classify the heart rate"><button type="button" data-hr-category="normal">Normal</button><button type="button" data-hr-category="tachycardia">Tachycardia</button><button type="button" data-hr-category="bradycardia">Bradycardia</button></div><p id="hr-rate-category-feedback" class="hr-feedback" role="status"></p>';
    hrFeedback.insertAdjacentElement('afterend',question);
  }

  function relatedElectrodes(info) {
    const ids=[];
    if(info.positive && info.positive.length<=2) ids.push(info.positive.toLowerCase());
    if(info.negative && info.negative.length<=2) ids.push(info.negative.toLowerCase());
    (info.refs||[]).forEach(x=>ids.push(x.toLowerCase()));
    return [...new Set(ids)];
  }
  function updateMarkerStates() {
    if(!thorax || !thorax.markers) return;
    const info=LEAD_INFO[activeLead];
    const related=relatedElectrodes(info);
    thorax.markers.forEach(({point,el})=>{
      const positive=point.id===String(info.positive||'').toLowerCase();
      const reference=related.includes(point.id)&&!positive;
      el.classList.toggle('lead-related',related.includes(point.id));
      el.classList.toggle('pole-positive',positive);
      el.classList.toggle('pole-reference',reference);
      el.classList.toggle('electrode-focused',point.id===activeElectrode);
      el.setAttribute('aria-pressed',String(point.id===activeElectrode));
    });
  }
  function territoryGraphic(region) {
    const zones=['septal','anterior','lateral','inferior'];
    const label={septal:'Septal / right anterior',anterior:'Anterior',lateral:'Lateral',inferior:'Inferior',none:'No single local wall'};
    let shapes='';
    zones.forEach(z=>{
      const selected=region===z;
      const opacity=selected?'1':'.18';
      const colour=selected?'#d76c79':'#87939b';
      let d='';
      if(z==='septal') d='M116 56 C108 76 107 112 119 151 L132 158 L132 71 Z';
      if(z==='anterior') d='M132 71 C151 61 176 73 181 101 L157 156 L132 158 Z';
      if(z==='lateral') d='M181 101 C196 119 183 153 157 170 L157 156 Z';
      if(z==='inferior') d='M119 151 L132 158 L157 156 L157 170 C146 187 128 192 119 176 C111 166 113 158 119 151 Z';
      shapes+='<path d="'+d+'" fill="'+colour+'" opacity="'+opacity+'" stroke="#f4e6db" stroke-width="2"/>';
    });
    const rightActive=region==='septal';
    return '<svg class="ecg-territory-heart" viewBox="0 0 240 210" role="img" aria-label="Schematic heart showing the selected ECG territory"><path class="ecg-territory-base" d="M120 184 C108 174 66 141 52 108 C34 65 61 35 94 43 C109 46 117 59 121 70 C132 44 154 34 176 44 C207 58 203 94 185 124 C169 151 143 175 120 184Z" fill="#29343a" stroke="#d7c7b7" stroke-width="3"/>'+shapes+'<path d="M120 70 C117 95 124 132 132 158" fill="none" stroke="#f0e3d5" stroke-width="2" stroke-dasharray="4 4"/><text class="territory-orientation" x="120" y="18" text-anchor="middle" font-size="10">ANTERIOR</text><text class="territory-orientation" x="36" y="32" font-size="10">RIGHT</text><text class="territory-orientation" x="166" y="32" font-size="10">LEFT</text><text class="territory-selection" x="120" y="204" text-anchor="middle" font-size="10">'+(label[region]||'Regional view')+'</text></svg>';
  }
  function renderLead() {
    const info=LEAD_INFO[activeLead];
    leadGrid.querySelectorAll('[data-ecg-lead]').forEach(b=>{
      const selected=b.dataset.ecgLead===activeLead;
      b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
    });
    $('#ecg-selected-lead').textContent='Lead '+activeLead;
    $('#ecg-lead-type').textContent=info.type;
    $('#ecg-lead-direction').textContent=info.angle;
    $('#ecg-lead-pole').innerHTML='<strong>Positive / reference</strong><span>'+info.positive+' · '+info.negative+'</span>';
    $('#ecg-lead-area').textContent=info.area;
    $('#ecg-lead-explanation').textContent=info.note;
    let sourceDetails=$('#ecg-lead-sources');
    if(!sourceDetails){
      sourceDetails=document.createElement('details');
      sourceDetails.id='ecg-lead-sources';
      sourceDetails.className='ecg-lead-source-details';
      const summary=document.createElement('summary');summary.textContent='Source & references';
      const source=document.createElement('p');source.id='ecg-lead-source-text';
      sourceDetails.append(summary,source);
      $('#ecg-lead-explanation').insertAdjacentElement('afterend',sourceDetails);
    }
    const sourceText=$('#ecg-lead-source-text');
    sourceText.textContent=activeLead.startsWith('V')
      ?'College: ECG 5th Year 2026 · pp.15, 18–23 (precordial lead relationships and electrode placement). The clinical septal/anterior/lateral grouping is a complementary interpretation convention, not an isolated anatomical boundary.'
      :'College: ECG 5th Year 2026 · pp.13–14 (standard and augmented limb leads). Lead direction and territory are electrical projections, not a direct image of one isolated myocardial wall.';
    $('#ecg-territory-title').textContent=info.territory;
    $('#ecg-territory-map').innerHTML=territoryGraphic(info.region);
    updateMarkerStates();
  }
  function renderElectrode(id) {
    const e=ELECTRODES.find(item=>item.id===id);
    if(!e)return;
    activeElectrode=id;
    $('#ecg-electrode-name').textContent=e.code+' · '+e.name;
    $('#ecg-electrode-position').textContent=e.position;
    electrodeChips.querySelectorAll('[data-electrode]').forEach(b=>{
      const selected=b.dataset.electrode===id;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
    });
    updateMarkerStates();
  }

  function setActiveLead(lead) {
    if(!LEAD_INFO[lead])return;
    activeLead=lead;
    try{localStorage.setItem('medara.ecg.activeLead.v1',activeLead);}catch{}
    renderLead();options.onLeadChange?.(activeLead);
    if(LEAD_INFO[activeLead].positive.length<=2)renderElectrode(LEAD_INFO[activeLead].positive.toLowerCase());
    else renderElectrode(activeLead.toLowerCase());
    drawPaper();
  }
  leadGrid.addEventListener('click',event=>{
    const b=event.target.closest('[data-ecg-lead]');if(!b)return;
    setActiveLead(b.dataset.ecgLead);
  });
  electrodeChips.addEventListener('click',event=>{
    const b=event.target.closest('[data-electrode]');if(b)renderElectrode(b.dataset.electrode);
  });
  function updateThoraxViewUI(view='front') {
    const label={front:'FRONT VIEW',back:'BACK VIEW',side:'SIDE VIEW'}[view]||'FRONT VIEW';
    $('#ecg-thorax-view-label').textContent=label;
    $('#ecg-thorax-view-controls')?.querySelectorAll('[data-thorax-view]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.thoraxView===view));
    });
  }
  $('#ecg-thorax-view-controls')?.addEventListener('click',event=>{
    const button=event.target.closest('[data-thorax-view]');
    if(!button)return;
    thorax?.setView(button.dataset.thoraxView);
    updateThoraxViewUI(button.dataset.thoraxView);
  });
  $('#ecg-anatomy-xray').addEventListener('change',e=>thorax?.setXray(e.target.checked));
  $('#ecg-anatomy-bones').addEventListener('input',e=>thorax?.setBoneOpacity(Number(e.target.value)/100));
  $('#ecg-anatomy-reset').addEventListener('click',()=>thorax?.reset());

  async function createThorax() {
    if(thorax||loading)return;
    loading=true;
    const loadingEl=$('#ecg-thorax-loading');
    loadingEl.hidden=false;
    $('#ecg-thorax-status').textContent='Downloading the shared 3D thorax model…';
    try {
      const {ThoraxScene}=await import('./scene.js?v=shb-lead-lab-performance-12');
      thorax=new ThoraxScene($('#ecg-thorax-view'),$('#ecg-thorax-points'),{
        onPoint:id=>renderElectrode(id),
        onView:view=>updateThoraxViewUI(view),
        onProgress:(received,total)=>{
          const percent=Math.round(received/total*100);
          $('#ecg-thorax-progress').value=percent;
          $('#ecg-thorax-status').textContent='Loading shared anatomy · '+percent+'%';
        },
        onReady:()=>{
          loadingEl.hidden=true;
          $('#ecg-thorax-status').textContent='Shared thorax and detailed heart loaded';
          thorax.setSystem('heart');thorax.setXray($('#ecg-anatomy-xray').checked);
          thorax.setBoneOpacity(Number($('#ecg-anatomy-bones').value)/100);
          thorax.setTeachingFocus('heart');thorax.showPoints(true);
          updateMarkerStates();thorax.setActive(active);
        },
        onError:error=>{
          loadingEl.hidden=false;
          $('#ecg-thorax-status').textContent='3D anatomy could not be loaded. The lead map and ECG exercises remain available.';
          $('#ecg-thorax-error').textContent=error?.message||'Anatomy unavailable';
        }
      },{points:ELECTRODES.map(p=>({...p})),selected:'__no_selected_stethoscope_point__',distance:7.5,centerY:.05,labelsOnModel:true,strictSurfacePoints:true});
      thorax.setSystem('heart');
      thorax.load();
    } catch(error) {
      loadingEl.hidden=false;
      $('#ecg-thorax-status').textContent='3D anatomy could not be initialised. The other learning tools remain available.';
      $('#ecg-thorax-error').textContent=error?.message||'Anatomy unavailable';
    } finally {loading=false;}
  }
  function drawPaper() {
    const speed=paperSpeed,gain=calibration,settings={...getSettings()};
    const limbLeadAngles={I:0,II:60,III:120,aVR:-150,aVL:-30,aVF:90};
    // Precordial views use a separate schematic R-wave progression. They are not frontal-plane axes.
    const chestLeadAngles={V1:180,V2:150,V3:120,V4:90,V5:60,V6:20};
    const isPrecordial=activeLead.startsWith('V');
    const leadAngle=isPrecordial?(chestLeadAngles[activeLead]??90):(limbLeadAngles[activeLead]??60);
    const waveformSettings=isPrecordial?{...settings,axis:0}:settings;
    const width=1220,height=225,baseline=132,startX=145,scale=speed*10,duration=(width-startX-20)/scale;
    const samples=Math.max(650,Math.ceil(duration*260));
    let d='';
    for(let i=0;i<=samples;i++){
      const t=duration*i/samples;
      const x=startX+t*scale;
      const y=Math.max(8,Math.min(215,baseline-voltage(t,waveformSettings,leadAngle)*gain*10));
      d+=(i?' L':'M')+x.toFixed(2)+' '+y.toFixed(2);
    }
    const pulseWidth=speed*2,pulseHeight=gain*10,phase=timing(waveformSettings);
    const waveMarks=[
      ['P',Math.min(.045,phase.pEnd*.55)],
      ['QRS',phase.prS+phase.qrsS*.34],
      ['T',phase.tStart+phase.tDuration*.5]
    ].map(([label,t])=>{
      const x=startX+t*scale,y=Math.max(18,baseline-voltage(t,waveformSettings,leadAngle)*gain*10-12);
      return '<text class="ecg-wave-label" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="middle">'+label+'</text>';
    }).join('');
    $('#ecg-paper-lab').innerHTML='<defs><pattern id="ecg-lab-small" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="var(--ecg-paper-grid-small,#e5a9b0)" stroke-opacity=".18" stroke-width=".4"/></pattern><pattern id="ecg-lab-large" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#ecg-lab-small)"/><path d="M50 0H0V50" fill="none" stroke="var(--ecg-paper-grid-major,#cb7e89)" stroke-opacity=".34" stroke-width=".8"/></pattern></defs><rect width="1220" height="225" fill="var(--ecg-paper-fill,#fffaf7)"/><rect width="1220" height="225" fill="url(#ecg-lab-large)"/><path d="M20 '+baseline+' h15 v-'+pulseHeight+' h'+pulseWidth+' v'+pulseHeight+' h18" fill="none" stroke="var(--ecg-paper-label,#e2edf5)" stroke-width="2"/><text x="36" y="'+(baseline-pulseHeight-8)+'" font-size="12" fill="var(--ecg-paper-label,#e2edf5)">1 mV</text><path d="'+d+'" fill="none" stroke="var(--ecg-paper-wave,#73e4d3)" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>'+waveMarks+'<text x="1150" y="20" text-anchor="end" font-size="11" fill="var(--ecg-paper-label,#e2edf5)">LEAD '+activeLead+' · SYNTHETIC TEACHING TRACE</text>';
    $('#ecg-paper-speed-note').textContent='Paper speed '+speed+' mm/s: 1 small square = '+(1000/speed)+' ms; 1 large square = '+(5000/speed)+' ms.';
    $('#ecg-paper-gain-note').textContent='Calibration '+gain+' mm/mV: 1 mV = '+gain+' mm vertically ('+(gain===10?'standard':'half-standard')+' calibration).';
    $('#ecg-paper-summary').textContent=(isPrecordial?'Precordial view: this teaching model uses a simplified V1–V6 R-wave progression.':'Limb-lead view: each selected lead presents a different projection of the model’s ventricular electrical activity.')+' This waveform is synthetic, not a clinically recorded 12-lead ECG. Paper speed changes horizontal timing; gain changes vertical amplitude. The calibration pulse represents 1 mV.';
  }
  $('#ecg-paper-speed').addEventListener('change',e=>{paperSpeed=Number(e.target.value);drawPaper();});
  $('#ecg-paper-gain').addEventListener('change',e=>{calibration=Number(e.target.value);drawPaper();});

  function gaussian(x,center,width){const z=(x-center)/width;return Math.exp(-z*z);}
  function randomInt(min,max){return Math.floor(Math.random()*(max-min+1))+min;}
  function choose(values){return values[Math.floor(Math.random()*values.length)];}
  function currentHRReference(){
    const ageGroup=$('#measurement-age-group')?.value||'adult';
    if(ageGroup!=='paediatric')return {ageGroup:'adult',ageLabel:'Adult',low:60,high:100};
    const ageId=$('#pediatric-age')?.value||'newborn';
    const age=PEDIATRIC_AGES.find(item=>item.id===ageId)||PEDIATRIC_AGES[0];
    const groupByAge={newborn:'neonate',oneToThreeMonths:'infant',sixmonths:'infant',oneyear:'toddler',twoyears:'toddler',fouryears:'preschool',sixyears:'school',tenyears:'school',fourteen:'adolescent'};
    const reference=PEDIATRIC_COURSE_HR.find(item=>item.id===groupByAge[age.id])||PEDIATRIC_COURSE_HR[0];
    return {ageGroup:'paediatric',ageId:age.id,ageLabel:age.label,low:reference.awake[0],high:reference.awake[1]};
  }
  function createRegularHRChallenge(profile){
    const categories=['normal','tachycardia','bradycardia'];
    let category=choose(categories);
    if(currentHRChallenge&&currentHRChallenge.category===category)category=choose(categories.filter(x=>x!==category));
    const candidates=[];
    for(let squares=7;squares<=42;squares++){
      const rate=1500/squares;
      if(category==='normal'&&rate>=profile.low&&rate<=profile.high)candidates.push(squares);
      if(category==='tachycardia'&&rate>profile.high&&rate<=240)candidates.push(squares);
      if(category==='bradycardia'&&rate<profile.low&&rate>=35)candidates.push(squares);
    }
    if(!candidates.length){
      const fallback=category==='normal'?(profile.low+profile.high)/2:category==='tachycardia'?profile.high+15:Math.max(38,profile.low-15);
      candidates.push(Math.max(7,Math.min(42,Math.round(1500/fallback))));
    }
    const smallSquares=choose(candidates);
    const rate=1500/smallSquares;
    const duration=4,rrSeconds=smallSquares/25,rTimes=[];
    for(let t=.34;t<duration-.12;t+=rrSeconds)rTimes.push(Number(t.toFixed(3)));
    return {ageGroup:profile.ageGroup,ageId:profile.ageId,ageLabel:profile.ageLabel,category,rate,smallSquares,duration,rTimes,irregular:false};
  }
  function createSecondsHRChallenge(profile){
    const duration=windowSeconds;
    const categories=['normal','tachycardia','bradycardia','irregular'];
    let category=choose(categories);
    if(currentHRChallenge&&currentHRChallenge.category===category)category=choose(categories.filter(x=>x!==category));
    const bpmLow=category==='normal'?profile.low:category==='tachycardia'?profile.high+1:category==='bradycardia'?35:profile.low;
    const bpmHigh=category==='normal'?profile.high:category==='tachycardia'?Math.min(240,profile.high+55):category==='bradycardia'?profile.low-1:profile.high;
    const lowBeats=Math.max(2,Math.ceil(bpmLow*duration/60));
    const highBeats=Math.max(lowBeats,Math.floor(bpmHigh*duration/60));
    const beatCount=randomInt(lowBeats,Math.max(lowBeats,highBeats));
    const first=.34,last=duration-.34,span=last-first,rTimes=[first];
    if(beatCount>1){
      const weights=Array.from({length:beatCount-1},()=>category==='irregular'?(0.55+Math.random()*1.15):1);
      const total=weights.reduce((a,b)=>a+b,0);
      let cursor=first;
      for(const weight of weights){cursor+=span*weight/total;rTimes.push(Number(cursor.toFixed(3)));}
    }
    const rate=beatCount*60/duration;
    return {ageGroup:profile.ageGroup,ageId:profile.ageId,ageLabel:profile.ageLabel,category,rate,smallSquares:null,duration,rTimes,irregular:category==='irregular'};
  }
  function generateHRChallenge(){
    const profile=currentHRReference();
    let next=null,key='';
    for(let attempt=0;attempt<20;attempt++){
      next=method==='seconds'?createSecondsHRChallenge(profile):createRegularHRChallenge(profile);
      key=[next.ageGroup,next.ageId||'',method,windowSeconds,next.category,next.smallSquares||next.rTimes.length].join('|');
      if(key!==lastHRChallengeKey)break;
    }
    lastHRChallengeKey=key;
    currentHRChallenge=next;
    hrExerciseNumber++;
    solutionVisible=false;
    return currentHRChallenge;
  }
  function practiceGrid(width,height=190) {
    return '<defs><pattern id="hr-small-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#e6aeb4" stroke-width=".65"/></pattern><pattern id="hr-large-grid" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#hr-small-grid)"/><path d="M50 0H0V50" fill="none" stroke="#cc858f" stroke-width="1.1"/></pattern></defs><rect width="'+width+'" height="'+height+'" fill="#fffaf7"/><rect width="'+width+'" height="'+height+'" fill="url(#hr-large-grid)"/>';
  }
  function renderPracticePath(rTimes,duration,scale=250,start=60){
    const samples=Math.ceil(duration*280);
    let d='';
    for(let i=0;i<=samples;i++){
      const t=duration*i/samples;
      let mv=0;
      rTimes.forEach(r=>{
        mv+=.12*gaussian(t,r-.18,.045);
        mv-=.14*gaussian(t,r-.025,.012);
        mv+=1.02*gaussian(t,r,.014);
        mv-=.28*gaussian(t,r+.028,.018);
        mv+=.30*gaussian(t,r+.25,.075);
      });
      const x=start+t*scale,y=126-mv*78;
      d+=(i?' L':'M')+x.toFixed(2)+' '+y.toFixed(2);
    }
    return d;
  }
  function renderPracticeStrip(){
    if(!currentHRChallenge)generateHRChallenge();
    const challenge=currentHRChallenge,duration=challenge.duration,width=Math.ceil(duration*250+120);
    const path=renderPracticePath(challenge.rTimes,duration);
    const topLabel=method==='seconds'?(windowSeconds+'-SECOND ECG STRIP · 25 mm/s'):'25 mm/s · 1 SMALL SQUARE = 40 ms';
    $('#hr-practice-strip').setAttribute('viewBox','0 0 '+width+' 190');
    $('#hr-practice-strip').setAttribute('width',String(width));
    $('#hr-practice-strip').setAttribute('height','190');
    $('#hr-practice-strip').style.width=width+'px';
    $('#hr-practice-strip').style.maxWidth='none';
    $('#hr-practice-strip').innerHTML=practiceGrid(width)+'<path d="'+path+'" fill="none" stroke="#147e92" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><text x="14" y="16" fill="#68757b" font-size="10">'+topLabel+'</text>';
    $('#hr-strip-note').textContent=method==='seconds'
      ?'Count the QRS complexes across the complete timed strip. No beat count or heart-rate answer is shown.'
      :'Measure the interval on the grid yourself. No interval count, bracket or calculated heart rate is displayed.';
  }
  function renderRuler(){
    const left=25,pxPerSmallSquare=10;
    const ticks=Array.from({length:26},(_,i)=>{
      const x=left+i*pxPerSmallSquare,major=i%5===0;
      return '<line x1="'+x+'" y1="'+(major?25:34)+'" x2="'+x+'" y2="54" stroke="#806d63" stroke-width="'+(major?1.8:1)+'"/>';
    }).join('');
    const bpmValues=[300,250,200,150,120,100,75,60];
    const markers=bpmValues.map((bpm,index)=>{
      const x=left+(1500/bpm)*pxPerSmallSquare;
      return '<line x1="'+x+'" y1="17" x2="'+x+'" y2="54" stroke="#147e92" stroke-width="1.4"/><circle cx="'+x+'" cy="54" r="2.2" fill="#147e92"/><text x="'+x+'" y="'+(index%2===0?68:80)+'" text-anchor="middle" fill="#315c65" font-size="7" font-weight="700">'+bpm+'</text>';
    }).join('');
    const svgMarkup='<svg viewBox="0 0 330 94" width="330" height="94" role="img" aria-label="ECG ruler at 10 pixels per millimetre with R–R distances marked for 300, 250, 200, 150, 120, 100, 75 and 60 beats per minute" style="width:330px;max-width:none;height:94px;display:block"><rect x="20" y="22" width="260" height="33" rx="3" fill="#f4e9e4" stroke="#b6a39c"/>'+ticks+markers+'<text x="310" y="84" text-anchor="end" fill="#68757b" font-size="8">bpm</text></svg>';
    $('#hr-ruler-visual').innerHTML=svgMarkup;
    $('#hr-ruler-distance-note').textContent='Same scale as the ECG strip: 10 px = 1 small square (1 mm) at 25 mm/s. Align zero with the first R peak; each labelled marker shows the R–R distance for that heart rate.';
  }
  function renderMethod(){
    const cfg=METHOD_DATA[method];
    if(!currentHRChallenge)generateHRChallenge();
    $('#hr-method-grid').querySelectorAll('[data-hr-method]').forEach(b=>{
      const selected=b.dataset.hrMethod===method;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));
    });
    $('#hr-method-title').textContent=cfg.title;
    $('#hr-method-tag').textContent='UNSOLVED ECG · 25 mm/s';
    $('#hr-method-description').textContent=cfg.description;
    $('#hr-method-measurement').textContent=cfg.measurement;
    const challenge=currentHRChallenge;
    const patient=challenge.ageGroup==='paediatric'?'Paediatric · '+challenge.ageLabel+' profile':'Adult';
    $('#hr-case-meta').textContent=patient+' · Exercise '+String(hrExerciseNumber).padStart(2,'0');
    const hrAgeProfile=$('#hr-age-profile');
    if(hrAgeProfile)hrAgeProfile.value=challenge.ageGroup==='paediatric'?(challenge.ageId||'newborn'):'adult';
    const categoryPanel=$('#hr-rate-category-question');
    if(categoryPanel)categoryPanel.hidden=true;
    $('#hr-rate-category-feedback')&&($('#hr-rate-category-feedback').textContent='');
    $('#hr-rate-category-feedback')&&($('#hr-rate-category-feedback').className='hr-feedback');
    $('#hr-method-formula').textContent='';
    $('#hr-method-feedback').textContent='';
    $('#hr-method-feedback').className='hr-feedback';
    $('#hr-method-answer').value='';
    $('#hr-method-solution').hidden=true;solutionVisible=false;
    $('#hr-seconds-control').hidden=method!=='seconds';
    $('#hr-ruler-control').hidden=method!=='ruler';
    renderPracticeStrip();
    if(method==='ruler')renderRuler();
  }
  function expectedHeartRate(){
    const challenge=currentHRChallenge;
    return method==='seconds'?Math.round(challenge.rTimes.length*60/challenge.duration):Math.round(1500/challenge.smallSquares);
  }
  function expectedRateCategory(){
    if(!currentHRChallenge)return 'normal';
    if(currentHRChallenge.category!=='irregular')return currentHRChallenge.category;
    const profile=currentHRReference(),rate=expectedHeartRate();
    return rate>profile.high?'tachycardia':rate<profile.low?'bradycardia':'normal';
  }
  function workedSolution(){
    const challenge=currentHRChallenge,answer=expectedHeartRate();
    let calculation='';
    if(method==='seconds'){
      const multiplier=challenge.duration===6?10:6;
      calculation=challenge.rTimes.length+' QRS complexes × '+multiplier+' = '+answer+' bpm. Count all QRS complexes in the full '+challenge.duration+'-second strip.';
    }else if(method==='countoff'){
      const largeSquares=challenge.smallSquares/5;
      calculation='300 ÷ '+largeSquares.toFixed(1)+' large squares = '+answer+' bpm. At 25 mm/s, each large square is 0.2 seconds.';
    }else{
      calculation='1500 ÷ '+challenge.smallSquares+' small squares = '+answer+' bpm. At 25 mm/s, each small square is 0.04 seconds.';
    }
    const profile=currentHRReference(),category=expectedRateCategory();
    const categoryLabel={normal:'normal',tachycardia:'tachycardia',bradycardia:'bradycardia'}[category];
    return calculation+' For '+profile.ageLabel+', this is '+categoryLabel+' (awake reference '+profile.low+'–'+profile.high+' bpm).';
  }
  $('#hr-method-grid').addEventListener('click',event=>{
    const b=event.target.closest('[data-hr-method]');if(!b)return;
    method=b.dataset.hrMethod;generateHRChallenge();renderMethod();
  });
  $('#hr-method-new').addEventListener('click',()=>{generateHRChallenge();renderMethod();});
  $('#hr-seconds-control').addEventListener('click',event=>{
    const b=event.target.closest('[data-window-seconds]');if(!b)return;
    windowSeconds=Number(b.dataset.windowSeconds);
    $('#hr-seconds-control').querySelectorAll('[data-window-seconds]').forEach(x=>{
      const yes=Number(x.dataset.windowSeconds)===windowSeconds;
      x.classList.toggle('active',yes);x.setAttribute('aria-pressed',String(yes));
    });
    generateHRChallenge();renderMethod();
  });
  $('#hr-method-check').addEventListener('click',()=>{
    const raw=Number($('#hr-method-answer').value),expected=expectedHeartRate();
    if(!Number.isFinite(raw)||raw<20||raw>300){$('#hr-method-feedback').textContent='Enter a heart-rate value between 20 and 300 bpm.';return;}
    const tol=method==='seconds'?1:Math.max(3,expected*.03);
    if(Math.abs(raw-expected)<=tol){
      $('#hr-method-feedback').textContent='Correct. Your calculation matches this ECG tracing.';
      $('#hr-method-feedback').className='hr-feedback correct';
      const profile=currentHRReference(),category=expectedRateCategory(),panel=$('#hr-rate-category-question');
      if(panel){
        $('#hr-rate-category-prompt').textContent=(currentHRChallenge.category==='irregular'?'The RR intervals are irregular. ':'')+'For '+profile.ageLabel+' (awake '+profile.low+'–'+profile.high+' bpm), classify the calculated average rate.';
        panel.hidden=false;
      }
    }else{
      $('#hr-method-feedback').textContent='Not quite. Recheck the grid measurement or count against the ECG paper.';
      $('#hr-method-feedback').className='hr-feedback incorrect';
      const panel=$('#hr-rate-category-question');if(panel)panel.hidden=true;
    }
    $('#hr-method-solution').hidden=false;
  });
  $('#hr-method-solution').addEventListener('click',()=>{
    $('#hr-method-formula').textContent=workedSolution();
    $('#hr-method-feedback').textContent='Worked solution shown. Compare the calculation with your measurement.';
    $('#hr-method-feedback').className='hr-feedback';
    solutionVisible=true;
  });
  $('#hr-rate-category-options')?.addEventListener('click',event=>{
    const button=event.target.closest('[data-hr-category]');if(!button||!currentHRChallenge)return;
    const selected=button.dataset.hrCategory,correct=selected===expectedRateCategory();
    $('#hr-rate-category-options').querySelectorAll('[data-hr-category]').forEach(item=>{
      item.classList.toggle('active',item===button);
      item.setAttribute('aria-pressed',String(item===button));
    });
    const feedback=$('#hr-rate-category-feedback');
    feedback.textContent=correct?'Correct. You classified the average heart rate using the selected age range.':'Not quite. Compare the rate with the awake reference range shown above.';
    feedback.className='hr-feedback '+(correct?'correct':'incorrect');
  });
  window.addEventListener('ecg:measurement-age-change',()=>{
    generateHRChallenge();renderMethod();
  });
  let syncingHRAgeProfile=false;
  function syncHRAgeProfile(){
    const group=$('#measurement-age-group')?.value||'adult';
    const mainAge=$('#pediatric-age')?.value||'newborn';
    const hrAge=$('#hr-age-profile');
    if(hrAge)hrAge.value=group==='paediatric'?mainAge:'adult';
  }
  $('#pediatric-age')?.addEventListener('change',()=>{
    syncHRAgeProfile();
    if(!syncingHRAgeProfile&&$('#measurement-age-group')?.value==='paediatric'){generateHRChallenge();renderMethod();}
  });
  $('#measurement-age-group')?.addEventListener('change',()=>{
    syncHRAgeProfile();
    if(!syncingHRAgeProfile){generateHRChallenge();renderMethod();}
  });
  $('#hr-age-profile')?.addEventListener('change',()=>{
    const selected=$('#hr-age-profile').value;
    syncingHRAgeProfile=true;
    const group=$('#measurement-age-group'),mainAge=$('#pediatric-age');
    if(group)group.value=selected==='adult'?'adult':'paediatric';
    if(selected!=='adult'&&mainAge)mainAge.value=selected;
    mainAge?.dispatchEvent(new Event('change',{bubbles:true}));
    group?.dispatchEvent(new Event('change',{bubbles:true}));
    syncingHRAgeProfile=false;
    syncHRAgeProfile();
    generateHRChallenge();renderMethod();
  });
  syncHRAgeProfile();

  function activate() {
    active=true;
    drawPaper();
    if(thorax){thorax.resize();thorax.setActive(true);}
    else createThorax();
  }
  function deactivate() {
    active=false;
    thorax?.setActive(false);
  }
  function refreshTrace() {
    drawPaper();
  }

  renderLead();
  renderElectrode(LEAD_INFO[activeLead].positive.toLowerCase());
  drawPaper();
  renderMethod();
  return {activate,deactivate,refreshTrace,getActiveLead:()=>activeLead,setActiveLead};
}
