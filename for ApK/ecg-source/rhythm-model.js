// One deterministic event timeline drives the ECG and the shared 3D activation model.
// Waveforms are synthetic teaching illustrations, not patient ECGs.
export const RHYTHMS={
 sinus:{name:'Sinus rhythm',short:'Sinus',rate:72,rr:5/6,duration:10,atrialOffset:0,ventricularOffset:.16,
  mechanism:'The sinus node starts each beat. Atrial activation reaches the AV node, pauses briefly, then travels through the His–Purkinje system to the ventricles.',
  ecg:'One P wave before every narrow QRS, with a constant PR interval and regular R–R intervals.',
  watch:'Follow the atrial wave, the AV delay and then the ventricular wave.',tag:'One impulse · one beat'},
 af:{name:'Atrial fibrillation',short:'AF',rate:100,duration:12,
  mechanism:'Disorganised electrical activity continually reactivates the atria. The AV node conducts only some impulses, producing an irregular ventricular response.',
  ecg:'No consistent P waves. The baseline fluctuates and the R–R intervals are irregularly irregular.',
  watch:'The atrial activity is disorganised while ventricular activations follow an uneven rhythm. This is an illustrative rate, not a fixed feature of AF.',tag:'Disorganised atria · irregular response'},
 flutter:{name:'Atrial flutter',short:'Flutter',rate:100,rr:.6,duration:12,ventricularOffset:.14,
  mechanism:'In typical flutter, a large re-entry circuit travels around the tricuspid annulus in the right atrium, through the cavotricuspid isthmus. The left atrium is activated from this circuit.',
  ecg:'Repeating flutter waves replace separate P waves. This example uses an atrial rate of 300/min and fixed 3:1 AV conduction, giving a ventricular rate of 100/min.',
  watch:'Three atrial circuits for each ventricular activation. Other conduction ratios can occur; this example deliberately keeps 3:1.',tag:'Typical flutter · 3:1 conduction'},
 avnrt:{name:'AV nodal re-entry',short:'AVNRT',rate:180,rr:1/3,duration:12,atrialOffset:.255,ventricularOffset:.24,
  mechanism:'Typical slow–fast AVNRT uses functionally slow and fast pathways in the AV nodal region. The impulse travels down the slow pathway and returns up the fast pathway. Atria and ventricles are activated nearly together; neither is a necessary part of the core circuit.',
  ecg:'A regular, narrow-complex tachycardia. Retrograde atrial activity is often hidden in the QRS or appears at its end; here it overlaps the QRS.',
  watch:'Use “AV node” to inspect the enlarged schematic loop: slow conduction down, fast conduction back.',tag:'Typical slow–fast AVNRT'},
 avrt:{name:'AV re-entry',short:'AVRT',rate:150,rr:.4,duration:12,atrialOffset:.32,ventricularOffset:.20,
  mechanism:'Orthodromic AVRT travels down the AV node and His–Purkinje system, then returns from ventricle to atrium through an accessory pathway. Both atrium and ventricle belong to the circuit.',
  ecg:'A regular, usually narrow-complex tachycardia. In this example a retrograde, inverted P wave follows the QRS. Its visibility and timing depend on the pathway.',
  watch:'Follow the ventricular activation and the accessory pathway returning to the atrium. Its position here is illustrative.',tag:'Orthodromic AVRT · accessory pathway'},

 'sinus-tachy':{name:'Sinus tachycardia',short:'Sinus tachy',rate:150,rr:.4,duration:10,atrialOffset:0,ventricularOffset:.13,
  mechanism:'The sinoatrial node fires faster. Each impulse still follows the normal atrial–AV–His–Purkinje route.',
  ecg:'Regular narrow QRS complexes with a sinus P wave before each QRS. Rate is an illustrative model value; assess the child against age and clinical state.',
  watch:'The same normal conduction route repeats more frequently; this is not a re-entry circuit.',tag:'Fast sinus drive · 1:1 conduction'},
 'sinus-brady':{name:'Sinus bradycardia',short:'Sinus brady',rate:55,rr:60/55,duration:12,atrialOffset:0,ventricularOffset:.17,
  mechanism:'The sinoatrial node fires more slowly, while the normal conduction pathway remains intact.',
  ecg:'Regular sinus P waves precede narrow QRS complexes at a slower rate. Judge the rate by the child’s age, sleep state and clinical condition.',
  watch:'The wavefront follows the normal route but the interval between beats is longer.',tag:'Slow sinus drive · 1:1 conduction'},
 'sinus-arrhythmia':{name:'Respiratory sinus arrhythmia',short:'Sinus arrhythmia',rate:78,rr:.77,duration:12,atrialOffset:0,ventricularOffset:.16,
  mechanism:'The sinus node remains the pacemaker; respiratory variation in autonomic tone changes the interval between sinus discharges.',
  ecg:'Sinus P waves remain before each QRS. R–R intervals vary gradually with the respiratory cycle.',
  watch:'Follow the normal pathway while the sinus interval gradually shortens and lengthens.',tag:'Respiratory rate variation'},
 pac:{name:'Premature atrial contraction',short:'PAC',rate:75,rr:.8,duration:12,atrialOffset:0,ventricularOffset:.15,
  mechanism:'An ectopic atrial focus fires before the next expected sinus impulse. The premature atrial impulse usually conducts through the AV node.',
  ecg:'An early P wave with a different morphology may be followed by a usually narrow QRS; the preceding T wave may be distorted.',
  watch:'An early atrial wave interrupts the underlying sinus sequence.',tag:'Early atrial impulse'},
 pvc:{name:'Premature ventricular contraction',short:'PVC',rate:75,rr:.8,duration:12,atrialOffset:0,ventricularOffset:.15,
  mechanism:'An ectopic ventricular focus activates the ventricles outside the normal atrial–AV–His sequence.',
  ecg:'A premature broad QRS without a preceding conducting P wave; the T wave is commonly discordant and a pause may follow.',
  watch:'The premature wave starts in ventricular tissue instead of following the usual atrial-to-His pathway.',tag:'Early ventricular impulse'},
 'atrial-tachycardia':{name:'Atrial tachycardia',short:'Atrial tachy',rate:180,rr:.333,duration:12,atrialOffset:0,ventricularOffset:.14,
  mechanism:'An ectopic atrial focus fires rapidly. The AV node may conduct every impulse or only a proportion of them.',
  ecg:'Abnormal atrial P waves precede conducted QRS complexes; this teaching example uses 2:1 AV conduction.',
  watch:'Rapid atrial activation is faster than the ventricular response in this illustrative 2:1 pattern.',tag:'Ectopic atrial drive · 2:1 example'},
 av1:{name:'First-degree AV block',short:'1° AV block',rate:75,rr:.8,duration:12,atrialOffset:0,ventricularOffset:.29,
  mechanism:'Every atrial impulse conducts, but AV conduction is delayed. The delay is constant in this example.',
  ecg:'Every P wave is followed by a QRS, with a constant prolonged PR interval. Assess PR against pediatric age- and rate-specific limits.',
  watch:'The atrial wave reaches the AV node, waits longer, then proceeds through His–Purkinje.',tag:'Prolonged AV delay · 1:1 conduction'},
 mobitz1:{name:'Mobitz I (Wenckebach)',short:'Mobitz I',rate:75,rr:.8,duration:12,
  mechanism:'AV nodal conduction progressively slows until one atrial impulse fails to conduct; the cycle then resets.',
  ecg:'PR intervals lengthen progressively before a P wave is not followed by a QRS; the pattern repeats.',
  watch:'Watch the progressively delayed conducted beats and the dropped ventricular response.',tag:'Progressive AV delay · dropped beat'},
 mobitz2:{name:'Mobitz II',short:'Mobitz II',rate:75,rr:.8,duration:12,
  mechanism:'Intermittent failure of conduction occurs without progressive PR prolongation in the conducted beats.',
  ecg:'P waves continue regularly; conducted PR intervals are constant, but an intermittent P wave is not followed by a QRS.',
  watch:'A regularly timed atrial impulse is blocked unexpectedly while the conducted PR interval remains fixed.',tag:'Intermittent infranodal block · 2:1 example'},
 av3:{name:'Complete AV block',short:'Complete block',rate:45,rr:60/45,duration:12,
  mechanism:'Atrial impulses do not conduct to the ventricles. An independent escape pacemaker maintains ventricular activation.',
  ecg:'P waves and QRS complexes march independently, with no fixed PR relationship. The escape QRS may be narrow or broad depending on its origin.',
  watch:'Atrial and ventricular clocks run independently; the ventricular escape does not follow each P wave.',tag:'Complete AV dissociation'},
 wpw:{name:'WPW pre-excitation',short:'WPW',rate:80,rr:.75,duration:12,atrialOffset:0,ventricularOffset:.105,qrsWidth:.12,
  mechanism:'An accessory atrioventricular pathway conducts some activation to the ventricles before the normal AV nodal route has completed conduction.',
  ecg:'In sinus rhythm, pre-excitation may produce a short PR for age, a delta wave and a widened QRS. A short PR alone is not diagnostic.',
  watch:'The accessory route provides an early ventricular contribution alongside the normal conduction system; the pathway drawing is schematic.',tag:'Accessory pathway · pre-excitation'},
 vt:{name:'Ventricular tachycardia',short:'VT',rate:180,rr:1/3,duration:12,qrsWidth:.16,
  mechanism:'A rapid ventricular focus or re-entry circuit activates ventricular tissue independently of normal sinus conduction.',
  ecg:'A rapid broad-complex rhythm. Atrial activity may continue independently; a wide-complex tachycardia needs urgent clinical assessment.',
  watch:'Rapid activation starts within the ventricles rather than following a normal sinus P–QRS sequence.',tag:'Rapid ventricular rhythm'},
 torsades:{name:'Torsades de pointes',short:'Torsades',rate:220,rr:60/220,duration:12,qrsWidth:.17,polymorphic:true,
  mechanism:'A polymorphic ventricular tachycardia associated with prolonged repolarisation/QT; the QRS axis and amplitude appear to twist around the baseline.',
  ecg:'A broad-complex polymorphic rhythm with waxing and waning amplitude and changing polarity. Check the preceding QT/QTc and reversible causes.',
  watch:'The ventricular activation remains rapid while the schematic ventricular wavefront changes orientation from beat to beat.',tag:'Polymorphic VT · long-QT association'},
 vf:{name:'Ventricular fibrillation',short:'VF',rate:0,duration:12,disorganised:true,
  mechanism:'Disorganised ventricular electrical activity produces no coordinated ventricular depolarisation or effective cardiac output.',
  ecg:'Chaotic baseline with no organised QRS complexes or measurable ventricular rate.',
  watch:'The heart surface shows diffuse disorganised electrical activity rather than a propagating coordinated beat.',tag:'Disorganised ventricular activity'},

 junctional:{name:'Junctional rhythm',short:'Junctional',rate:50,rr:1.2,duration:12,ventricularOffset:.15,
  mechanism:'A subsidiary pacemaker in the AV-junctional region drives the ventricles when sinus-node impulses are absent or fail to dominate. Atrial activation may occur retrogradely.',
  ecg:'Usually a regular narrow-complex rhythm. P waves may be absent, inverted before the QRS, hidden within it, or inverted after it. Interpret paediatric rates by age.',
  watch:'A junctional impulse activates the ventricles and may activate the atria retrogradely; this model places an inverted P wave after each QRS.',tag:'AV junction - subsidiary pacemaker'},
 'sinus-arrest':{name:'Sinus arrest',short:'Sinus arrest',rate:75,rr:.8,duration:12,ventricularOffset:.16,
  mechanism:'The sinus node temporarily fails to generate an impulse. No sinus P wave is produced during the pause; a junctional or ventricular escape beat may occur if the pause is prolonged.',
  ecg:'A pause occurs with absent P waves and absent conducted QRS complexes during the interval. Unlike sinoatrial exit block, the pause is not necessarily an exact multiple of baseline P-P interval.',
  watch:'Normal sinus beats are followed by a prolonged pause with no P wave, then sinus activity resumes.',tag:'Absent sinus impulse - pause'},
 mat:{name:'Multifocal atrial tachycardia',short:'MAT',rate:133,rr:.45,duration:12,ventricularOffset:.16,
  mechanism:'Three or more distinct atrial ectopic foci depolarise the atria at different times. The result is an irregular atrial rhythm with variable P-wave morphology and PR intervals.',
  ecg:'An irregular narrow-complex tachycardia with at least three distinct P-wave morphologies and an isoelectric baseline between P waves.',
  watch:'The P-wave shape changes from beat to beat while atrial and ventricular timing remains irregular; inspect a long strip for multiple morphologies.',tag:'3+ P morphologies - irregular atrial rhythm'},
 rbbb:{name:'Right bundle-branch block',short:'RBBB',rate:75,rr:.8,duration:12,atrialOffset:0,ventricularOffset:.16,qrsWidth:.145,
  mechanism:'The impulse reaches the ventricles through the left bundle first. Right-ventricular activation is delayed because conduction through the right bundle is blocked or slowed, so the right ventricle completes depolarisation later.',
  ecg:'Sinus P waves precede a broad QRS for age. A terminal right-precordial R′ pattern and broad terminal S waves in left lateral leads may be seen; interpret the full 12-lead ECG with pediatric criteria.',
  watch:'The surface animation delays the right-sided ventricular region after the initial ventricular wavefront. This is a spatial teaching approximation, not a segmented Purkinje map.',tag:'Delayed right-ventricular activation'},
 lbbb:{name:'Left bundle-branch block',short:'LBBB',rate:75,rr:.8,duration:12,atrialOffset:0,ventricularOffset:.16,qrsWidth:.145,
  mechanism:'Activation reaches the right ventricle first, while left-ventricular depolarisation is delayed and spreads through slower cell-to-cell conduction from the right side.',
  ecg:'Sinus P waves precede a broad QRS for age. Septal activation and left-precordial QRS morphology are altered; use age-appropriate duration and morphology criteria.',
  watch:'The surface animation delays the left-sided ventricular region after the initial ventricular wavefront. This is a spatial teaching approximation, not a segmented Purkinje map.',tag:'Delayed left-ventricular activation'}

};

const mod=(x,n)=>((x%n)+n)%n;
const afIntervals=[.46,.77,.52,.91,.39,.65,.48,.82,.56,.43,.72,.51,.88,.42,.63,.54,.76,.41,.67,.45];
const afScale=12/afIntervals.reduce((a,b)=>a+b,0);
const sinusIds=new Set(['sinus','sinus-tachy','sinus-brady','sinus-arrhythmia','pac','pvc','av1','mobitz1','mobitz2','wpw']);
const repeat=(duration,interval,start=0)=>{const events=[];for(let t=start;t<duration+interval;t+=interval)events.push(t);return events;};
function makeSinusEvents(id,r){
 const atrial=[],ventricular=[],atrialEctopic=[],ventricularEctopic=[];
 if(id==='sinus-arrhythmia'){
  const intervals=[.68,.73,.81,.88,.84,.75,.68,.72,.82,.88,.84,.75,.68,.72,.82,.88,.84,.75];
  let t=-1;for(const gap of intervals){atrial.push(t);ventricular.push(t+r.ventricularOffset);t+=gap;}
 }else{
  const base=repeat(r.duration,r.rr,-r.rr);
  for(let i=0;i<base.length;i++){
   const t=base[i];atrial.push(t+(r.atrialOffset??0));ventricular.push(t+(r.ventricularOffset??.16));
  }
  if(id==='pac'){
   for(let i=1;i<base.length;i+=4){
    const t=base[i]+r.rr*.67;atrialEctopic.push(t);ventricular.push(t+.15);
   }
  }
  if(id==='pvc'){
   for(let i=2;i<base.length;i+=4)ventricularEctopic.push(base[i]+r.rr*.55);
  }
 }
 return {atrial,ventricular,atrialEctopic,ventricularEctopic};
}
export function makeTimeline(id){
 const r=RHYTHMS[id];if(!r)throw Error('Unknown rhythm');
 let atrial=[],ventricular=[],atrialEctopic=[],ventricularEctopic=[];
 if(id==='junctional'){
  for(let loop=-1;loop<=1;loop++){const base=loop*r.duration;for(let n=0;n<Math.ceil(r.duration/r.rr)+2;n++){const t=base+n*r.rr;ventricular.push(t+(r.ventricularOffset??.15));atrial.push(t+.28);}}
 }else if(id==='sinus-arrest'){
  const times=[-1.6,-.8,0,3.2,4,4.8,5.6,6.4,7.2,8,8.8,9.6,10.4,11.2,12];
  for(let loop=-1;loop<=1;loop++){const base=loop*r.duration;for(const point of times){const t=base+point;atrial.push(t);ventricular.push(t+(r.ventricularOffset??.16));}}
 }else if(id==='mat'){
  const gaps=[.34,.56,.43,.36,.58,.42,.40,.61,.37,.48,.33,.57];
  for(let loop=-1;loop<=1;loop++){let t=loop*r.duration,n=0;while(t<loop*r.duration+r.duration+1){atrial.push(t);ventricular.push(t+(r.ventricularOffset??.16));t+=gaps[n%gaps.length];n++;}}
 }else if(id==='af'){
  let t=0;for(let loop=-1;loop<=1;loop++){t=loop*r.duration;for(const gap of afIntervals){ventricular.push(t);t+=gap*afScale;}}
 }else if(id==='flutter'){
  for(let loop=-1;loop<=1;loop++){const base=loop*r.duration;for(let n=0;n<60;n++)atrial.push(base+n*.2);for(let n=0;n<20;n++)ventricular.push(base+n*.6+r.ventricularOffset);}
 }else if(id==='mobitz1'){
  for(let loop=-1;loop<=1;loop++){const base=loop*r.duration;for(let n=0;n<16;n++){const t=base+n*.8;atrial.push(t);const phase=n%4;if(phase<3)ventricular.push(t+[.16,.22,.28][phase]);}}
 }else if(id==='mobitz2'){
  for(let loop=-1;loop<=1;loop++){const base=loop*r.duration;for(let n=0;n<16;n++){const t=base+n*.8;atrial.push(t);if(n%2===0)ventricular.push(t+.16);}}
 }else if(id==='av3'){
  for(let loop=-1;loop<=1;loop++){const base=loop*r.duration;for(let n=0;n<24;n++)atrial.push(base+n*(2/3));for(let n=0;n<13;n++)ventricular.push(base+n*(4/3)+.18);}
 }else if(id==='vt'||id==='torsades'){
  for(let loop=-1;loop<=1;loop++){const base=loop*r.duration;for(let n=0;n<16;n++)atrial.push(base+n*.8);for(let n=0;n<Math.ceil(r.duration/r.rr)+2;n++)ventricular.push(base+n*r.rr);}
 }else if(id==='vf'){
  // Ventricular fibrillation has no organised P/QRS event anchors.
 }else if(id==='atrial-tachycardia'){
  for(let loop=-1;loop<=1;loop++){const base=loop*r.duration;for(let n=0;n<Math.ceil(r.duration/.333)+2;n++){const t=base+n*.333;atrial.push(t);if(n%2===0)ventricular.push(t+.14);}}
 }else{
  const events=makeSinusEvents(id,r);atrial=events.atrial;ventricular=events.ventricular;atrialEctopic=events.atrialEctopic;ventricularEctopic=events.ventricularEctopic;
 }
 return {id,...r,atrial:atrial.sort((a,b)=>a-b),ventricular:ventricular.sort((a,b)=>a-b),atrialEctopic,ventricularEctopic};
}
export const TIMELINES=Object.fromEntries(Object.keys(RHYTHMS).map(id=>[id,makeTimeline(id)]));
const gaussian=(t,center,width)=>Math.exp(-.5*((t-center)/width)**2);
const ageOf=(t,events)=>{let age=100;for(const e of events){if(e<=t)age=Math.min(age,t-e);}return age;};
const progressAt=(time,events,offset,duration)=>{for(const event of events){const p=(time-event-offset)/duration;if(p>=0&&p<=1)return p;}return -1;};
export function ventricularTiming(id){
 const r=RHYTHMS[id],wide=(r.qrsWidth||.085)>.1,fast=id==='avnrt'||id==='avrt';
 return {qrsEnd:r.qrsWidth||.085,tStart:wide?.20:fast?.105:.16,tPeak:wide?.28:fast?.19:.29,tEnd:wide?.48:fast?.275:.42,tWidth:wide?.060:fast?.034:.052,tAmplitude:fast?.19:.28};
}
export function recoveryEnvelope(age,id){
 const k=ventricularTiming(id);if(age<=k.tStart||age>=k.tEnd)return 0;
 const edge=Math.min(1,(age-k.tStart)/.018,(k.tEnd-age)/.018);
 return gaussian(age,k.tPeak,k.tWidth)*edge;
}
export function rhythmComponents(time,id){
 const r=TIMELINES[id],t=mod(time,r.duration);let atrial=0,qrs=0,recovery=0;
 if(id==='vf')return {atrial:0,qrs:.23*Math.sin(t*2*Math.PI*7.2)+.12*Math.sin(t*2*Math.PI*11.7+1.1)+.09*Math.sin(t*2*Math.PI*17.3+.4),recovery:0,tWave:0};
 if(id==='af')atrial=.028*Math.sin(t*2*Math.PI*6.25)+.019*Math.sin(t*2*Math.PI*8.75+1)+.013*Math.sin(t*2*Math.PI*11.5);
 if(id==='flutter'){const p=mod(t,.2)/.2;atrial=-.17*(p<.8?p/.8:(1-p)/.2)+.06;}
 const atrialEvents=id==='af'||id==='flutter'?[]:r.atrial;
 for(const a of atrialEvents){
  const age=t-a,duration=.09;if(age<0||age>duration)continue;
  const ectopic=id==='atrial-tachycardia',eventIndex=r.atrial.indexOf(a);
  let amplitude=ectopic?-.11:.13;
  if(id==='junctional')amplitude=-.11;
  if(id==='mat')amplitude=[.13,-.11,.17][mod(eventIndex,3)];
  atrial+=amplitude*gaussian(age,ectopic?.026:.045,ectopic?.015:.02)*Math.min(1,age/.006,(duration-age)/.006);
 }
 for(const a of r.atrialEctopic||[]){
  const age=t-a,duration=.075;if(age<0||age>duration)continue;
  atrial+=-.12*gaussian(age,.022,.014)*Math.min(1,age/.006,(duration-age)/.006);
 }
 const qrsEvents=[...(r.ventricular||[]),...(r.ventricularEctopic||[])];
 for(const q of qrsEvents){
  const d=t-q,ectopic=(r.ventricularEctopic||[]).includes(q);
  const duration=ectopic?.16:(r.qrsWidth||.085);if(d<0||d>duration)continue;
  const x=d/duration,polarity=id==='torsades'?Math.sin((q/r.duration)*Math.PI*2.8):1;
  const scale=ectopic?.82:1;
  qrs+=scale*polarity*(-.13*gaussian(x,.17,.075)+1.04*gaussian(x,.40,.09)-.24*gaussian(x,.68,.085))*Math.min(1,d/.004,(duration-d)/.006);
  if(id==='wpw'&&d<.032)qrs+=.22*(d/.032)*Math.min(1,d/.004);
  recovery+=recoveryEnvelope(d,id);
 }
 if(id==='torsades')qrs+=.035*Math.sin(t*2*Math.PI*3.7)*Math.sin(t*2*Math.PI*.23);
 const tWave=recovery*ventricularTiming(id).tAmplitude;
 return {atrial,qrs,recovery,tWave};
}
export function rhythmVoltage(time,id){const c=rhythmComponents(time,id);return c.atrial+c.qrs+c.tWave;}
export function pathwayState(time,id){
 const r=TIMELINES[id],t=mod(time,r.duration),p={};
 const ventricular=r.ventricular||[];
 p.his=progressAt(t,ventricular,-.04,.04);
 p.bundle=progressAt(t,ventricular,0,.025);
 p.purkinje=progressAt(t,ventricular,.015,.045);
 p.atrial=progressAt(t,r.atrial||[],0,.09);
 p.flutter=id==='flutter'?mod(t,.2)/.2:-1;
 p.slow=id==='avnrt'?progressAt(t,ventricular,-.04-(r.rr-.055),r.rr-.055):-1;
 p.fast=id==='avnrt'?progressAt(t,ventricular,-.04,.055):-1;
 p.ventricularBridge=id==='avrt'?progressAt(t,ventricular,.035,.035):-1;
 p.accessory=id==='avrt'?progressAt(t,ventricular,.07,.05):-1;
 p.atrialReturn=id==='avrt'?progressAt(t,r.atrial||[],0,.08):-1;
 p.pac=progressAt(t,r.atrialEctopic||[],0,.075);
 p.pvc=progressAt(t,r.ventricularEctopic||[],0,.16);
 p.preexcitation=id==='wpw'?progressAt(t,ventricular,-.055,.09):-1;
 return p;
}
export function rhythmState(time,id){
 const r=TIMELINES[id],t=mod(time,r.duration),a=ageOf(t,r.atrial||[]),v=ageOf(t,[...(r.ventricular||[]),...(r.ventricularEctopic||[])]),
  cycle=r.rr?mod(t,r.rr)/r.rr:0,paths=pathwayState(t,id),components=rhythmComponents(t,id),k=ventricularTiming(id);
 let recoveryAge=100,best=0;
 for(const q of r.ventricular||[]){const e=recoveryEnvelope(t-q,id);if(e>best){best=e;recoveryAge=t-q;}}
 let stage='Between ventricular beats';
 if(id==='sinus'||id==='sinus-tachy'||id==='sinus-brady'||id==='sinus-arrhythmia')stage=a<.12?'Atrial activation · P wave':v<.1?'Ventricular activation · QRS':'Between sinus beats';
 if(id==='junctional')stage=v<k.qrsEnd?'Junctional ventricular activation':'Retrograde atrial activation · inverted P wave';
 if(id==='sinus-arrest')stage=a>1.5?'Sinus pause · no P wave or conducted QRS':a<.12?'Sinus activation · P wave':'Sinus rhythm';
 if(id==='mat')stage=a<.12?'Multifocal atrial activation · changing P morphology':'Multifocal atrial tachycardia · variable AV conduction';
 if(id==='pac')stage=paths.pac>=0?'Premature atrial activation · PAC':a<.12?'Sinus P wave':'Between beats';
 if(id==='pvc')stage=paths.pvc>=0?'Premature ventricular activation · PVC':v<k.qrsEnd?'Ventricular activation · QRS':'Underlying sinus cycle';
 if(id==='atrial-tachycardia')stage=a<.1?'Ectopic atrial activation':'Atrial tachycardia · AV conduction';
 if(id==='af')stage='Disorganised atrial activity';
 if(id==='flutter'){const circuit=Math.floor((t+1e-8)/.2)%3;stage=circuit===0?'Flutter · conducted atrial impulse':`Flutter · ${circuit}/3 · blocked at AV node`;}
 if(id==='avnrt')stage=paths.fast>=0?'Fast pathway · returning towards atria':'Slow pathway · towards AV nodal junction';
 if(id==='avrt')stage=paths.accessory>=0?'Accessory pathway · ventricle to atrium':paths.atrialReturn>=0?'Retrograde atrial activation · P wave':'AV node · forward conduction';
 if(id==='wpw')stage=paths.preexcitation>=0?'Accessory pathway · early ventricular activation':v<k.qrsEnd?'Ventricular activation · pre-excitation':'Sinus activation';
 if(id==='av1')stage=a<.12?'Atrial activation · prolonged AV delay':v<k.qrsEnd?'Ventricular activation after long PR':'Prolonged AV conduction';
 if(id==='mobitz1')stage=a<.12?'Atrial impulse · progressive AV delay':v<k.qrsEnd?'Conducted ventricular beat':'Wenckebach cycle · waiting for next P';
 if(id==='mobitz2')stage=a<.12?'Atrial impulse · fixed PR when conducted':v<k.qrsEnd?'Conducted ventricular beat':'Intermittent non-conducted P wave';
 if(id==='av3')stage=a<.12?'Independent atrial depolarisation':v<k.qrsEnd?'Independent ventricular escape':'Complete AV dissociation';
 if(id==='vt')stage=v<k.qrsEnd?'Rapid ventricular activation · wide QRS':'Ventricular tachycardia';
 if(id==='torsades')stage=v<k.qrsEnd?'Polymorphic ventricular activation':'Torsades · changing QRS polarity';
 if(id==='vf')stage='Disorganised ventricular electrical activity';
 if(['rbbb','lbbb'].includes(id))stage=v<k.qrsEnd?'Delayed ventricular activation · broad QRS':'Bundle-branch conduction delay';
 if(paths.his>=0&&!(id==='av3'||id==='vt'||id==='torsades'||id==='vf'))stage='His bundle · before the QRS';
 if(v<k.qrsEnd&&!(id==='vt'||id==='torsades'||id==='vf'))stage='Ventricular activation · QRS';
 else if(components.recovery>.06&&paths.accessory<0&&paths.atrialReturn<0&&id!=='torsades')stage='Ventricular recovery · T wave';
 return {id,time:t,atrialAge:a,ventricularAge:v,cycle,flutterPhase:mod(t,.2)/.2,stage,paths,recovery:components.recovery,recoveryProgress:Math.max(0,Math.min(1,(recoveryAge-k.tStart)/(k.tEnd-k.tStart)))};
}
const phaseStops=[.05,.11,.18,.3,.45];
export const PHASE_STOPS=Object.fromEntries(Object.keys(RHYTHMS).map(id=>[id,
 id==='avnrt'?[.12,.22,.273,.43]:id==='avrt'?[.14,.18,.233,.295,.35,.39]:id==='flutter'?[.05,.12,.173,.25,.45]:id==='af'?[.033,.29,.48]:phaseStops
]));

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]