const $ = (s, r=document) => r.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const shuffleIndexed=items=>{const out=items.map((value,index)=>({value,index}));for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const make = (tag, cls, text, parent) => {
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  if(parent)parent.append(n);
  return n;
};
const btn = (text, cls, parent, action) => {
  const n=make('button',cls,text,parent); n.type='button'; n.addEventListener('click',action); return n;
};
const svg = (tag, attrs, parent) => {
  const n=document.createElementNS(NS,tag);
  Object.entries(attrs||{}).forEach(([k,v])=>n.setAttribute(k,String(v)));
  if(parent)parent.append(n);
  return n;
};
const txt = (parent,x,y,value,fill='#74494c',size=10,weight='normal') => {
  const n=svg('text',{x,y,fill,'font-size':size,'font-family':'Arial, sans-serif','font-weight':weight},parent);
  n.textContent=value; return n;
};

const PACERS = [
 {id:'atrial',name:'Atrial pacing',tag:'ATRIAL PACED',summary:'A pacing stimulus depolarises the atrium; the impulse then travels through the native AV conduction system.',
  clues:['A narrow pacing spike immediately before a P wave','A P wave follows the atrial stimulus','A native, usually narrow QRS follows after the AV delay'],
  trap:'Identify the chamber from the depolarisation that follows the spike. An atrial spike should be followed by a P wave, not an immediate ventricular QRS.',
  action:'Describe the pacing chamber, confirm atrial capture, then assess native AV conduction and the resulting QRS.',
  q:'Which event should follow a successfully captured atrial pacing spike?',opts:['A P wave','A broad QRS immediately','A T wave'],a:0,
  why:'Atrial myocardium is stimulated first, so a paced P wave should follow. Ventricular activation usually follows through the AV node and His–Purkinje system.'},
 {id:'ventricular',name:'Ventricular pacing',tag:'VENTRICULAR PACED',summary:'A ventricular pacing stimulus directly depolarises ventricular myocardium rather than using the normal His–Purkinje activation sequence.',
  clues:['A pacing spike immediately before the QRS','A captured, often broad QRS with an abnormal activation pattern','The QRS morphology depends on the pacing site and device configuration'],
  trap:'A broad paced QRS is common, but morphology is not identical for every device. Conduction-system pacing and biventricular pacing may look different.',
  action:'Check spike-to-QRS capture, QRS morphology, rate and whether intrinsic beats are also present.',
  q:'What is the key evidence of ventricular capture?',opts:['A QRS follows the ventricular pacing spike','A P wave follows every ventricular spike','The pacing spike is visible without a QRS'],a:0,
  why:'Capture means the stimulus successfully depolarises the intended myocardium. A ventricular pacing spike should be followed by a QRS complex.'},
 {id:'dual',name:'Dual-chamber pacing',tag:'AV-SEQUENTIAL',summary:'The device can stimulate the atrium and, after a programmed AV delay, stimulate the ventricle if native conduction has not occurred.',
  clues:['An atrial pacing spike followed by a P wave','A programmed AV interval','A ventricular pacing spike followed by a captured QRS when required'],
  trap:'Not every dual-chamber beat must contain two spikes. If native AV conduction occurs within the programmed interval, ventricular pacing may be inhibited.',
  action:'Read the sequence in order: atrial stimulus/capture, AV interval, then native or paced ventricular activation.',
  q:'Why might a dual-chamber paced beat show an atrial spike but no ventricular spike?',opts:['Native AV conduction occurred before ventricular output was due','The atrial chamber failed to capture','The ECG machine removed the second spike'],a:0,
  why:'Many dual-chamber devices inhibit ventricular output when a sensed or conducted ventricular event occurs within the programmed AV interval.'},
 {id:'capture',name:'Failure to capture',tag:'CAPTURE FAILURE',summary:'A pacing stimulus is delivered, but the intended chamber does not depolarise.',
  clues:['A pacing spike is present','The expected P wave or QRS does not follow the spike','A pause or escape rhythm may follow, depending on the underlying rhythm'],
  trap:'A spike falling in refractory tissue may fail to produce a new complex even when the device is functioning. Review timing and the full device context.',
  action:'Treat loss of capture as potentially urgent in a pacing-dependent patient. Check the patient first and obtain device assessment.',
  q:'Which finding most strongly suggests failure to capture?',opts:['A pacing spike is not followed by the expected depolarisation','Every spike is followed by a consistent QRS','A narrow QRS appears before the pacing spike'],a:0,
  why:'Failure to capture is a pacing stimulus without the expected atrial or ventricular depolarisation.'},
 {id:'undersense',name:'Undersensing',tag:'SENSING FAILURE',summary:'The device fails to recognise intrinsic cardiac activity and therefore delivers a pacing stimulus when it should have been inhibited.',
  clues:['Pacing spikes appear despite spontaneous P waves or QRS complexes','A spike may fall shortly after an intrinsic QRS or during repolarisation','An inappropriate stimulus may not capture if the myocardium is refractory'],
  trap:'Do not label every non-capturing spike as a capture problem. First ask whether an intrinsic event should have been sensed.',
  action:'Look for pacing stimuli that are not appropriately timed to intrinsic activity. Confirm suspected undersensing with device interrogation.',
  q:'What is the core problem in undersensing?',opts:['The device misses intrinsic depolarisation','The device delivers a stimulus but myocardium does not respond','The device senses non-cardiac noise'],a:0,
  why:'Undersensing means intrinsic electrical activity is not detected, so the pacemaker may fire inappropriately despite a native beat.'},
 {id:'oversense',name:'Oversensing / inhibited pacing',tag:'INAPPROPRIATE INHIBITION',summary:'The device interprets non-target signals as cardiac activity and may withhold a pacing output that should have occurred.',
  clues:['A pause or unexpectedly slow rhythm may occur','The expected pacing spike is absent during the pause','The surface ECG alone usually cannot identify which signal was oversensed'],
  trap:'Absence of a pacing spike is not enough to diagnose oversensing. Failure to pace and programming issues are alternatives.',
  action:'Assess the patient and rhythm urgently if pacing is required. Device interrogation is needed to identify oversensing and its cause.',
  q:'What may oversensing cause on the surface ECG?',opts:['Inappropriate inhibition with a pause and no expected pacing spike','A pacing spike after every intrinsic QRS','A consistent broad QRS after each spike'],a:0,
  why:'Oversensing can inhibit pacing output. The resulting pause may be visible, but the cause requires device interrogation.'}
];

const ATLAS = [
 {id:'pericarditis',name:'Acute pericarditis',leads:'I, II, aVL, aVF, V2–V6; aVR often reciprocal',
  signature:'Widespread, often concave ST elevation with PR-segment depression. Lead aVR commonly shows the reciprocal direction; changes evolve and are not present in every patient.',
  mechanism:'Inflammation involving the epicardial surface changes atrial and ventricular injury/repolarisation currents. PR depression can be an early clue.',
  distinguish:'Look at the distribution across multiple territories and the clinical story: pleuritic or positional chest pain and a possible pericardial rub. Acute coronary occlusion must still be considered when the presentation or ECG is concerning.',
  caution:'The ECG is not diagnostic in isolation. Myocardial involvement, infarction and other causes of ST elevation can overlap. Interpret serial ECGs, symptoms, troponin and imaging as clinically indicated.',
  q:'Which combination is classically associated with acute pericarditis?',opts:['Widespread ST elevation with PR depression','ST elevation confined to one coronary territory only','Short PR with a delta wave'],a:0,
  why:'Widespread ST elevation and diffuse PR depression are characteristic clues, but clinical criteria and exclusion of important mimics are still required.'},
 {id:'brugada',name:'Brugada type 1 pattern',leads:'Right precordial leads V1–V2 (sometimes V3); standard or higher intercostal placement',
  signature:'Coved ST-segment elevation with a descending ST segment and negative T wave in at least one right-precordial lead. V1–V2 may be recorded in higher intercostal spaces when clinically directed.',
  mechanism:'An inherited or acquired electrical substrate, often involving sodium-channel function, can create regional right-ventricular outflow-tract conduction/repolarisation abnormalities.',
  distinguish:'Check correct precordial lead placement, fever, drugs and electrolyte state. A type 2 saddleback pattern is not equivalent to a diagnostic type 1 pattern.',
  caution:'A Brugada ECG pattern is not automatically the same as Brugada syndrome. Assess syncope, documented ventricular arrhythmia, family history and phenocopies with specialist input.',
  q:'Which morphology defines the type 1 Brugada ECG pattern?',opts:['Coved ST elevation with a negative T wave in a right-precordial lead','A saddleback ST segment only','Diffuse PR depression'],a:0,
  why:'The type 1 pattern is the coved right-precordial ST-elevation pattern with T-wave inversion. Clinical context and exclusion of mimics remain essential.'},
 {id:'pe',name:'Pulmonary embolism / right-heart strain',leads:'V1–V4, III, aVF, I and II',
  signature:'Sinus tachycardia is common. Possible right-heart strain findings include T-wave inversion in V1–V4, right bundle-branch block, right-axis deviation or an S1Q3T3 pattern.',
  mechanism:'Acute pressure loading of the right ventricle can alter depolarisation and repolarisation. The ECG may be normal or show non-specific abnormalities.',
  distinguish:'Treat the ECG as a clue to right-heart strain, not proof of pulmonary embolism. Integrate haemodynamic state, symptoms, VTE risk, validated pre-test probability and appropriate testing.',
  caution:'No ECG pattern reliably confirms or excludes pulmonary embolism. Diagnostic pathways rely on clinical probability, laboratory testing where appropriate, and imaging such as CTPA or V/Q scanning.',
  q:'What does an S1Q3T3 pattern establish?',opts:['A possible right-heart strain clue, not a diagnosis of PE','It confirms pulmonary embolism','It excludes pulmonary embolism'],a:0,
  why:'S1Q3T3 may occur with acute right-heart strain but is neither sensitive nor specific enough to confirm or rule out PE.'},
 {id:'dextrocardia',name:'Dextrocardia / lead-placement check',leads:'I, aVR and V1–V6',
  signature:'A mirror-image pattern may show negative P/QRS/T in lead I, a positive aVR, and reversed or poor precordial R-wave progression when standard left-sided chest leads are used.',
  mechanism:'The cardiac electrical axis and anatomical orientation are mirrored, so standard electrode positions record vectors from an unexpected direction.',
  distinguish:'Before diagnosing dextrocardia, check for right–left arm lead reversal and other placement errors. Correlate with examination and chest imaging when indicated.',
  caution:'A 12-lead ECG pattern alone is not enough to define anatomy. A repeat ECG with documented lead placement and appropriate right-sided precordial leads may clarify the pattern.',
  q:'What should be checked before calling an ECG dextrocardia?',opts:['Limb-lead reversal and electrode placement','Only the QT interval','The paper speed alone'],a:0,
  why:'Lead reversal can mimic parts of the pattern. Confirm electrode positions and correlate with the patient and imaging.'}
];

const CASES = [
 {id:'svt',label:'01 - INFANT CASE',title:'An infant with feeding difficulty',
  vignette:'A 3-month-old infant is brought in with reduced feeding, pallor and unusual irritability. An ECG is recorded during the episode.',
  rate:250,qrs:'narrow',prompt:'Which interpretation best fits this tracing?',
  opts:['Re-entry supraventricular tachycardia','Normal sinus rhythm for age','Atrial fibrillation'],a:0,
  interpretation:'The rhythm is very regular and fast, with narrow QRS complexes and no clear sinus P wave before each complex. This favours SVT over sinus tachycardia, but rate alone is not diagnostic.',
  findings:'Fixed regular R–R intervals; narrow QRS; atrial activity is hidden or not clearly sinus.',
  action:'Assess airway, breathing, perfusion and haemodynamic stability immediately. Follow the appropriate paediatric tachyarrhythmia pathway and seek senior help.',
  caution:'This synthetic tracing is an interpretation exercise, not a treatment algorithm. Infant SVT is a clinical emergency when perfusion is compromised.'},
 {id:'wpw',label:'02 - ADOLESCENT CASE',title:'Intermittent palpitations',
  vignette:'A 14-year-old is reviewed after several brief episodes of palpitations. The current recording is obtained while the adolescent is haemodynamically well.',
  rate:88,qrs:'delta',prompt:'Which ECG pattern is suggested by the combination?',
  opts:['Wolff–Parkinson–White pattern','First-degree AV block','Complete AV block'],a:0,
  interpretation:'A short PR interval for age, a delta wave (slurred initial QRS upstroke) and a widened QRS form the classic WPW pattern. A short PR alone is not enough.',
  findings:'Short PR + delta wave + widened QRS. Assess all leads and age-specific intervals.',
  action:'Document symptoms and rhythm history and arrange appropriate clinical/cardiology assessment. Do not infer an individual risk level from this teaching ECG.',
  caution:'The image is a simplified synthetic pattern. It does not measure a real patient PR interval or reproduce every pre-excitation morphology.'},
 {id:'pericarditis',label:'03 - CHEST DISCOMFORT',title:'Chest discomfort after recent illness',
  vignette:'A young adult presents with chest discomfort after a recent viral-type illness. The ECG is obtained as part of the assessment.',
  rate:96,qrs:'normal',prompt:'Which pattern should be considered from these ECG and clinical clues?',
  opts:['Acute pericarditis','A single-territory STEMI pattern','Hyperkalaemia'],a:0,
  interpretation:'Widespread ST elevation with PR depression, together with pleuritic/positional chest pain, supports acute pericarditis. The ECG must still be interpreted alongside the full clinical assessment.',
  findings:'Widespread rather than single-territory ST elevation; PR depression; reciprocal direction may appear in aVR.',
  action:'Assess for high-risk features and myocardial involvement; use serial ECGs, biomarkers and imaging where indicated. Exclude acute coronary disease when clinically relevant.',
  caution:'Pericarditis and acute coronary syndromes can overlap. Never use a synthetic ECG or one isolated sign to make a real-world diagnosis.'},
 {id:'hyperk',label:'04 - WEAKNESS',title:'Weakness in renal impairment',
  vignette:'A patient with known renal impairment presents with new generalised weakness. Electrolytes and a 12-lead ECG are requested.',
  rate:72,qrs:'wide',prompt:'Which electrolyte disturbance is the immediate concern?',
  opts:['Hyperkalaemia','Hypocalcaemia','Hyponatraemia'],a:0,
  interpretation:'The combination is concerning for hyperkalaemia. Peaked T waves may occur, and conduction abnormalities can include P-wave flattening, PR prolongation and QRS widening.',
  findings:'Look at the whole tracing: T-wave shape, P-wave visibility, PR interval and QRS duration.',
  action:'This is time-critical in a real patient: obtain urgent clinical assessment and serum potassium, and follow the local emergency hyperkalaemia protocol.',
  caution:'ECG manifestations are variable and do not follow one fixed sequence. A normal-looking ECG does not safely exclude severe hyperkalaemia.'},
 {id:'brugada',label:'05 - FEVER AND COLLAPSE',title:'Fever and unexplained collapse',
  vignette:'A patient presents during a febrile illness after an episode of unexplained collapse. The ECG is obtained during the assessment.',
  rate:78,qrs:'normal',prompt:'Which ECG pattern is demonstrated?',
  opts:['Brugada type 1 pattern','Early repolarisation only','Acute pericarditis'],a:0,
  interpretation:'The coved ST elevation with a negative T wave in a right-precordial lead is the type 1 Brugada ECG pattern. Lead position and clinical context are essential.',
  findings:'Coved ST elevation and T-wave inversion in V1/V2; fever may unmask the pattern.',
  action:'Fever plus syncope and a possible Brugada type 1 pattern warrants urgent assessment and specialist advice. Review drugs, electrolytes and alternative explanations.',
  caution:'A Brugada ECG pattern is not automatically a complete Brugada syndrome diagnosis. Exclude phenocopies and assess the clinical history.'}
];

let svgCounter=0;
function gridSvg(width,height,kind,className,label) {
  const id='ecx-grid-'+(++svgCounter);
  const root=svg('svg',{viewBox:'0 0 '+width+' '+height,role:'img','aria-label':label});
  root.classList.add(className);
  const defs=svg('defs',{},root);
  const minor=svg('pattern',{id:id+'-s',width:5,height:5,patternUnits:'userSpaceOnUse'},defs);
  svg('path',{d:'M 5 0 L 0 0 0 5',fill:'none',stroke:'#f5dede','stroke-width':0.65},minor);
  const major=svg('pattern',{id:id+'-l',width:25,height:25,patternUnits:'userSpaceOnUse'},defs);
  svg('rect',{width:25,height:25,fill:'url(#'+id+'-s)'},major);
  svg('path',{d:'M 25 0 L 0 0 0 25',fill:'none',stroke:'#e9bcbc','stroke-width':0.95},major);
  svg('rect',{width,height,fill:'#fffafa'},root);
  svg('rect',{width,height,fill:'url(#'+id+'-l)'},root);
  return root;
}
function gauss(x,c,w){return Math.exp(-Math.pow((x-c)/w,2));}
const gains={I:.5,II:1,V1:-.72,V2:-.5,V3:.18,V4:.85,V5:1,V6:.9};
function rawValueAt(phase,lead,kind) {
  const gain=lead==='I'?gains.I:lead==='II'?gains.II:(['III','aVR','aVL','aVF'].includes(lead)?1:(gains[lead]??.8));
  const p=kind==='svt'?0:kind==='hyperk'?.12:1;
  const pr=kind==='wpw'?.08:.18;
  const q=kind==='wpw'?.32:kind==='hyperk'?.34:.35;
  const qw=kind==='hyperk'?.04:kind==='wpw'?.033:kind==='svt'?.018:.019;
  let y=p*.17*gain*gauss(phase,pr,.027);
  if(kind==='wpw')y+=.20*gain*gauss(phase,.285,.055);
  y-=.16*gain*gauss(phase,q-qw*1.15,qw*.48);
  y+=1.1*gain*(kind==='hyperk'?.68:1)*gauss(phase,q,qw);
  y-=.38*gain*gauss(phase,q+qw*1.45,qw*.62);
  if(kind==='pericarditis'){
    const st=1/(1+Math.exp(-(phase-.39)*80))-1/(1+Math.exp(-(phase-.58)*80));
    y+=(lead==='aVR'?-.25:.25)*st+(lead==='aVR'?.08:-.07)*gauss(phase,.23,.035);
  }
  if(kind==='brugada'&&['V1','V2','V3'].includes(lead))y+=.48*gauss(phase,.46,.105)-.28*gauss(phase,.67,.075);
  if(kind==='hyperk')y+=.62*gain*gauss(phase,.69,.045);
  else y+=.30*gain*gauss(phase,.68,.085);
  if(kind==='svt')y+=.035*Math.sin(phase*Math.PI*18);
  if(lead==='aVR'&&kind!=='pericarditis')y*=-1;
  return y;
}
// Limb-lead source signals are Lead I and Lead II. Lead III and the augmented leads are derived here, not independently scaled, so Einthoven's relationships remain intact.
export function deriveEinthovenLeads(leadI,leadII){
  return {I:leadI,II:leadII,III:leadII-leadI,aVR:-(leadI+leadII)/2,aVL:leadI-leadII/2,aVF:leadII-leadI/2};
}
function valueAt(phase,lead,kind){
  const limb=['I','II','III','aVR','aVL','aVF'];
  if(!limb.includes(lead))return rawValueAt(phase,lead,kind);
  const derived=deriveEinthovenLeads(rawValueAt(phase,'I',kind),rawValueAt(phase,'II',kind));
  return derived[lead];
}
function tracePath(lead,kind,x,baseline,width,seconds,rate) {
  const cycle=60/rate,points=[];
  for(let i=0;i<=Math.ceil(width);i++){
    const t=(i/width)*seconds,phase=((t%cycle)+cycle)%cycle/cycle;
    const y=baseline-valueAt(phase,lead,kind)*(kind==='hyperk'?24:21);
    points.push((i===0?'M':'L')+(x+i).toFixed(1)+' '+y.toFixed(2));
  }
  return points.join(' ');
}
function leadText(parent,x,y,textValue){
  txt(parent,x,y,textValue,'#73484b',11,'bold');
}
function caseSvg(c) {
  const root=gridSvg(960,340,c.id,'ecx-ecg-svg',c.title+', original synthetic 12-lead ECG');
  const rows=[['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']];
  rows.forEach((row,r)=>row.forEach((lead,col)=>{
    const x=10+col*237,y=11+r*77;
    leadText(root,x+2,y+10,lead);
    svg('path',{d:tracePath(lead,c.id,x+7,y+43,212,2.5,c.rate),fill:'none',stroke:'#303a38','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round'},root);
  }));
  leadText(root,12,253,'LONG LEAD II');
  svg('path',{d:tracePath('II',c.id,92,286,850,8.4,c.rate),fill:'none',stroke:'#303a38','stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round'},root);
  svg('path',{d:'M 19 285 L 19 273 L 28 273 L 28 285',fill:'none',stroke:'#303a38','stroke-width':1.7},root);
  txt(root,12,328,'25 mm/s  ·  10 mm/mV  ·  SYNTHETIC TEACHING ECG','#88716d',9);
  return root;
}

function pacerSvg(mode) {
  const root=gridSvg(760,175,mode.id,'ecx-pacer-svg',mode.title+', schematic paced ECG');
  const y=100;
  svg('path',{d:'M 12 '+y+' H 748',fill:'none',stroke:'#bdada8','stroke-width':.8},root);
  const spike=x=>svg('path',{d:'M '+x+' '+(y+12)+' L '+x+' '+(y-19),fill:'none',stroke:'#b33649','stroke-width':2.7,'stroke-linecap':'round'},root);
  const p=x=>svg('path',{d:'M '+(x-18)+' '+y+' Q '+(x-8)+' '+(y-15)+' '+x+' '+y+' Q '+(x+8)+' '+(y+4)+' '+(x+15)+' '+y,fill:'none',stroke:'#34413d','stroke-width':2},root);
  const qrs=x=>svg('path',{d:'M '+(x-20)+' '+y+' L '+(x-5)+' '+(y+3)+' L '+x+' '+(y-34)+' L '+(x+5)+' '+(y+8)+' L '+(x+12)+' '+y+' Q '+(x+35)+' '+(y-1)+' '+(x+50)+' '+y,fill:'none',stroke:'#34413d','stroke-width':2.1,'stroke-linejoin':'round'},root);
  const wide=x=>svg('path',{d:'M '+(x-27)+' '+y+' L '+(x-13)+' '+(y-6)+' Q '+(x-3)+' '+(y-20)+' '+(x+5)+' '+(y-32)+' Q '+(x+20)+' '+(y-26)+' '+(x+28)+' '+(y+16)+' L '+(x+42)+' '+(y+8)+' Q '+(x+58)+' '+(y-2)+' '+(x+78)+' '+y,fill:'none',stroke:'#34413d','stroke-width':2.3,'stroke-linejoin':'round'},root);
  const t=x=>svg('path',{d:'M '+x+' '+y+' Q '+(x+18)+' '+(y-23)+' '+(x+37)+' '+y,fill:'none',stroke:'#34413d','stroke-width':2},root);
  if(mode.id==='atrial')[105,300,495,690].forEach(x=>{spike(x-28);p(x);qrs(x+78);t(x+132);});
  else if(mode.id==='ventricular')[105,300,495,690].forEach(x=>{spike(x);wide(x+13);t(x+102);});
  else if(mode.id==='dual')[105,300,495,690].forEach(x=>{spike(x-35);p(x-7);spike(x+77);wide(x+91);t(x+182);});
  else if(mode.id==='capture'){[130,360,590].forEach(spike);[244,510,704].forEach(x=>{p(x-45);qrs(x);t(x+68);});}
  else if(mode.id==='undersense'){[100,305,510,690].forEach(x=>{p(x-48);qrs(x);t(x+62);});[170,375,580].forEach(spike);}
  else [115,535].forEach(x=>{p(x-45);qrs(x);t(x+65);});
  txt(root,16,20,mode.tag,'#874b52',10,'bold');
  txt(root,16,160,'Pacing artefacts are schematic; confirm device function with interrogation.','#88716d',9);
  return root;
}

function renderPacemaker(root) {
  if(!root||$('#rhythm-study-pacemaker',root))return;
  const panel=make('section','rhythm-study-panel ecx-pacemaker-panel');
  panel.id='rhythm-study-pacemaker';panel.setAttribute('role','region');panel.hidden=false;
  const head=make('header','ecx-section-heading',undefined,panel);
  make('p','ecx-overline','PACEMAKER ECG · RECOGNITION & TROUBLESHOOTING',head);
  make('h2','','Pacemaker rhythm and device troubleshooting - Optional advanced',head);
  make('p','','Core recognition: identify the pacing spike, the chamber captured and the resulting QRS. The six device-failure patterns below are optional advanced material; detailed device troubleshooting is beyond the core fifth-year ECG level.',head);
  const layout=make('div','ecx-pacer-layout',undefined,panel);
  const list=make('div','ecx-pacer-list',undefined,layout);list.setAttribute('role','group');list.setAttribute('aria-label','Pacemaker ECG patterns');
  const detail=make('article','ecx-pacer-detail',undefined,layout);
  const task=make('section','ecx-pacer-question',undefined,panel);task.setAttribute('aria-live','polite');
  function select(id){
    const item=PACERS.find(x=>x.id===id)||PACERS[0];
    list.replaceChildren();
    PACERS.forEach(x=>{const b=btn(x.name,'ecx-pacer-choice',list,()=>select(x.id));b.setAttribute('aria-pressed',String(x.id===id));});
    detail.replaceChildren();
    make('p','ecx-overline',item.tag,detail);make('h3','',item.name,detail);make('p','ecx-pacer-summary',item.summary,detail);
    const figure=make('figure','ecx-pacer-figure',undefined,detail);figure.append(pacerSvg(item));
    make('figcaption','', 'Schematic surface ECG; timing and morphology are simplified for recognition practice.',figure);
    const facts=make('div','ecx-pacer-facts',undefined,detail);
    const cue=make('section','',undefined,facts);make('h4','','ECG clues',cue);
    const ul=make('ul','',undefined,cue);item.clues.forEach(s=>make('li','',s,ul));
    const pit=make('section','ecx-pacer-pitfall',undefined,facts);make('h4','','Common interpretation trap',pit);make('p','',item.trap,pit);
    const act=make('section','ecx-pacer-action',undefined,detail);make('h4','','What to do with the tracing',act);make('p','',item.action,act);
    task.replaceChildren();make('h3','','Quick check',task);make('p','',item.q,task);
    const answers=make('div','ecx-pacer-answers',undefined,task),feedback=make('p','ecx-feedback','',task);
    shuffleIndexed(item.opts).forEach(({value:option,index:i})=>{const b=btn(option,'ecx-answer',answers,()=>{
      answers.querySelectorAll('button').forEach(n=>n.disabled=true);
      const ok=i===item.a;b.classList.add(ok?'is-correct':'is-wrong');
      answers.querySelectorAll('button').forEach((n,j)=>{if(n.textContent===item.opts[item.a])n.classList.add('is-correct');});
      feedback.textContent=(ok?'Correct. ':'Review this point. ')+item.why;feedback.classList.toggle('is-correct',ok);
    });});
  }
  const refs=make('p','ecx-source-line','Reference: ESC Council on Cardiology Practice · Clinical troubleshooting of cardiac implantable electronic devices.',panel);
  const link=make('a','ecx-reference-link','Read the ESC practical review',panel);
  link.href='https://www.escardio.org/communities/councils/cardiology-practice/education/cardiopractice/clinical-troubleshooting-of-cardiac-implantable-electronic-devices-a-practical-bedside-approach-for-the-general-cardiologist/';
  link.target='_blank';link.rel='noopener noreferrer';
  root.append(panel);select('atrial');
}

function answerBlock(parent,question,options,correct,explanation) {
  const wrap=make('section','ecx-atlas-quiz',undefined,parent);
  make('h4','','Check your interpretation',wrap);make('p','',question,wrap);
  const list=make('div','ecx-atlas-options',undefined,wrap),feedback=make('p','ecx-feedback','',wrap);
  shuffleIndexed(options).forEach(({value:option,index:i})=>{const b=btn(option,'ecx-answer',list,()=>{
    list.querySelectorAll('button').forEach(n=>n.disabled=true);
    const ok=i===correct;b.classList.add(ok?'is-correct':'is-wrong');
    list.querySelectorAll('button').forEach((n,j)=>{if(n.textContent===options[correct])n.classList.add('is-correct');});
    feedback.textContent=(ok?'Correct. ':'Not quite. ')+explanation;feedback.classList.toggle('is-correct',ok);
  });});
}
function renderAtlas() {
  const host=$('#panel-changes .ecg-changes-teaching-grid');
  if(!host||$('#ecx-clinical-atlas'))return;
  const section=make('section','ecx-clinical-atlas');section.id='ecx-clinical-atlas';
  const disclosure=make('details','ecx-atlas-disclosure',undefined,section);
  make('summary','','Open Clinical Pattern Atlas · 4 lead-specific patterns',disclosure);
  const content=make('div','ecx-atlas-content',undefined,disclosure);
  const head=make('header','ecx-section-heading',undefined,content);
  make('p','ecx-overline','LEAD-SPECIFIC ECG PATTERNS',head);make('h2','','Clinical pattern atlas',head);
  make('p','','A quick reference for patterns that depend on distribution across leads, not one isolated waveform. Select a pattern to review its key leads and common mimics.',head);
  const tabs=make('div','ecx-atlas-tabs',undefined,content);tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Clinical ECG patterns');
  const detail=make('article','ecx-atlas-detail',undefined,content);
  function choose(id){
    const item=ATLAS.find(x=>x.id===id)||ATLAS[0];tabs.replaceChildren();
    ATLAS.forEach(x=>{const b=btn(x.name,'ecx-atlas-tab',tabs,()=>choose(x.id));b.setAttribute('aria-pressed',String(x.id===id));});
    detail.replaceChildren();make('p','ecx-overline',item.leads,detail);make('h3','',item.name,detail);
    const grid=make('div','ecx-atlas-grid',undefined,detail);
    [['ECG signature',item.signature],['Why it happens',item.mechanism],['How to distinguish it',item.distinguish],['Important limitation',item.caution]].forEach(([label,value],i)=>{
      const card=make('section',i===3?'ecx-atlas-caution':'ecx-atlas-fact',undefined,grid);
      make('h4','',label,card);make('p','',value,card);
    });
    answerBlock(detail,item.q,item.opts,item.a,item.why);
  }
  const refs=make('p','ecx-source-line','Clinical references: ESC 2025 pericardial disease guideline · ESC 2022 ventricular arrhythmia / Brugada guideline · AHA/ACC 2026 pulmonary embolism guideline.',content);
  const refsLinks=make('div','ecx-source-links',undefined,content);
  [
    ['ESC 2025 · Pericardial diseases','https://academic.oup.com/eurheartj/article/46/40/3952/8234483'],
    ['ESC 2022 · Ventricular arrhythmias and Brugada','https://academic.oup.com/eurheartj/article/43/40/3997/6675633'],
    ['AHA/ACC 2026 · Pulmonary embolism','https://www.jacc.org/doi/full/10.1016/j.jacc.2025.11.005']
  ].forEach(([label,url])=>{const a=make('a','',label,refsLinks);a.href=url;a.target='_blank';a.rel='noopener noreferrer';});
  host.insertAdjacentElement('afterend',section);choose('pericarditis');
}
function renderCases() {
  const root=$('#clinical-cases-12lead');if(!root||$('#ecx-case-library'))return;
  const section=make('section','ecx-case-library');section.id='ecx-case-library';
  const disclosure=make('details','ecx-case-disclosure',undefined,section);
  make('summary','','Open 5 Medara 12-lead practice cases',disclosure);
  const content=make('div','ecx-case-content',undefined,disclosure);
  const head=make('header','ecx-section-heading',undefined,content);
  make('p','ecx-overline','IMAGE-BASED INTERPRETATION · MEDARA-GENERATED TRACINGS',head);
  make('h2','','Medara 12-lead practice cases',head);
  make('p','','Practise reading a complete 12-lead layout. These synthetic tracings are separate from the square-counting exercises above; use them to practise rhythm, intervals, morphology and lead distribution.',head);
  make('aside','ecx-case-warning','These are original educational drawings, not patient ECG recordings. Do not use a simulated tracing to make a clinical diagnosis or treatment decision.',content);
  const selector=make('div','ecx-case-selector',undefined,content);selector.setAttribute('role','group');selector.setAttribute('aria-label','Select a 12-lead ECG case');
  const display=make('article','ecx-case-display',undefined,content);
  function choose(id){
    const item=CASES.find(x=>x.id===id)||CASES[0];selector.replaceChildren();
    CASES.forEach(x=>{const b=btn(x.label,'ecx-case-button',selector,()=>choose(x.id));b.setAttribute('aria-pressed',String(x.id===id));});
    display.replaceChildren();
    const top=make('div','ecx-case-top',undefined,display);make('p','ecx-overline',item.label,top);make('h3','',item.title,top);
    make('p','ecx-case-vignette',item.vignette,display);
    const figure=make('figure','ecx-case-figure',undefined,display);figure.append(caseSvg(item));
    make('figcaption','', '12-lead layout: I / aVR / V1 / V4 · II / aVL / V2 / V5 · III / aVF / V3 / V6 + long Lead II.',figure);
    const task=make('section','ecx-case-task',undefined,display);make('h4','','Your interpretation',task);make('p','',item.prompt,task);
    const answers=make('div','ecx-case-options',undefined,task),feedback=make('p','ecx-feedback','',task);
    const reveal=make('details','ecx-case-reveal',undefined,task);make('summary','','Reveal the worked interpretation',reveal);
    const body=make('div','ecx-case-answer',undefined,reveal);
    [['ECG interpretation',item.interpretation],['Key findings',item.findings],['Clinical next step',item.action],['Important limitation',item.caution]].forEach(([label,value],i)=>{
      const block=make('section',i===3?'ecx-atlas-caution':'',undefined,body);make('h4','',label,block);make('p','',value,block);
    });
    shuffleIndexed(item.opts).forEach(({value:option,index:i})=>{const b=btn(option,'ecx-answer',answers,()=>{
      answers.querySelectorAll('button').forEach(n=>n.disabled=true);
      const ok=i===item.a;b.classList.add(ok?'is-correct':'is-wrong');
      answers.querySelectorAll('button').forEach((n,j)=>{if(n.textContent===item.opts[item.a])n.classList.add('is-correct');});
      feedback.textContent=(ok?'Correct. ':'Review the pattern. ')+item.findings;feedback.classList.toggle('is-correct',ok);
      if(ok)reveal.open=true;
    });});
  }
  root.append(section);choose('svt');
}
function init() {
  const pacemakerRoot=$('#panel-interpretation-pacemaker');
  renderPacemaker(pacemakerRoot);renderAtlas();renderCases();
}
export function initClinicalExpansion(){try{init();}catch(error){console.error('Medara ECG clinical expansion initialisation failed:',error);}}


[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]