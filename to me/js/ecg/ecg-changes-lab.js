import {components,timing} from './ecg-model.js?v=integrated-5';
import {isContentVisible} from './ecg-content-scope.js?v=unified-content-scope-1';

const $=s=>document.querySelector(s);
const PARTS=[
 {id:'p',label:'P wave',sub:'Atrial depolarisation'},
 {id:'pr',label:'PR interval',sub:'Atrial-to-ventricular conduction'},
 {id:'qrs',label:'QRS',sub:'Ventricular depolarisation'},
 {id:'st',label:'ST segment',sub:'Ventricular plateau phase'},
 {id:'t',label:'T wave',sub:'Ventricular repolarisation'},
 {id:'qt',label:'QT interval',sub:'Depolarisation + repolarisation'},
 {id:'u',label:'U wave',sub:'Late repolarisation pattern'},
 {id:'axis',label:'Axis deviation',sub:'Left and right axis deviation'},
 {id:'hypertrophy',label:'Ventricular hypertrophy',sub:'LVH / RVH voltage patterns'}
];

const PATTERNS={
 normal:{id:'normal',part:'all',label:'Normal reference',title:'Normal reference waveform',question:'Which description best matches the normal reference?',options:['A normal organised P–QRS–T sequence','A missing P wave with a wide QRS','A prolonged ST segment in every lead'],answer:0,why:'The reference trace shows an organised P–QRS–T sequence. Normal values and morphology remain age- and lead-dependent.',mechanism:'The normal trace is the reference for comparison. Atrial depolarisation produces P, conduction from atria to ventricles is represented by PR, ventricular depolarisation produces QRS, and ventricular repolarisation contributes to ST–T.',effect:'No added pathological morphology is applied by this teaching model.',meaning:'Always interpret the complete ECG: rhythm, rate, axis, intervals, morphology and lead distribution.'},
 pTall:{id:'pTall',part:'p',label:'Tall P wave · P pulmonale pattern',title:'Tall P wave',pFactor:2.0,level:true,mechanism:'A tall, peaked P wave in appropriate leads can reflect increased right-atrial electrical forces, classically described as a P pulmonale pattern. The P wave is the summed atrial depolarisation, not atrial contraction.',effect:'P-wave amplitude is increased in this schematic trace. The change is most useful when assessed in lead II and the inferior leads.',meaning:'A tall P wave alone does not establish right-atrial enlargement. Check lead, age, calibration and the whole clinical picture.',question:'Which electrical event is represented by the P wave?',options:['Atrial depolarisation','Ventricular depolarisation','Ventricular repolarisation'],answer:0,why:'The P wave represents the summed depolarisation of right and left atrial myocardium.'},
 pBroad:{id:'pBroad',part:'p',label:'Broad / notched P wave · P mitrale pattern',title:'Broad or notched P wave',pBroad:true,level:true,mechanism:'Delayed or non-uniform atrial activation can broaden the P wave and may produce a notched appearance. This pattern is classically associated with left-atrial abnormality.',effect:'The P wave is drawn wider and with two shallow peaks to illustrate delayed components of atrial activation.',meaning:'P-wave morphology depends on lead and age. Do not infer chamber size from a single synthetic lead.',question:'A broad, notched P wave may suggest which pattern?',options:['Left-atrial abnormality','Ventricular repolarisation','A short QT interval'],answer:0,why:'A broad or notched P wave may reflect delayed left-atrial activation; the complete ECG and clinical context are required.'},
 prLong:{id:'prLong',part:'pr',label:'Prolonged PR · first-degree AV delay',title:'Prolonged PR interval',pr:280,mechanism:'The PR interval runs from the beginning of P to the beginning of QRS. It includes atrial conduction, AV-nodal delay and His–Purkinje conduction. First-degree AV block is delayed conduction with every P wave still followed by a QRS.',effect:'The QRS begins later after the P wave while 1:1 P-to-QRS conduction is preserved.',meaning:'The familiar >200 ms adult threshold is not a stand-alone paediatric cut-off. In children, interpret PR using age and heart-rate references.',question:'In first-degree AV block, what happens to P-to-QRS conduction?',options:['Every P is conducted, but PR is prolonged','P waves are absent','Every second P is blocked'],answer:0,why:'First-degree AV block is a prolonged PR interval with 1:1 atrioventricular conduction.'},
 prShort:{id:'prShort',part:'pr',label:'Short PR interval',pr:95,mechanism:'A short PR means the interval from the start of atrial depolarisation to the start of ventricular depolarisation is shorter than expected for the relevant age and rate.',effect:'The QRS is placed earlier after the P wave. This example does not draw a delta wave or model an accessory pathway.',meaning:'Short PR alone does not diagnose pre-excitation or Wolff–Parkinson–White syndrome. Assess QRS onset, delta wave, rhythm and the full 12-lead ECG.',question:'What additional ECG feature is important when assessing possible pre-excitation?',options:['A delta wave / slurred QRS upstroke','A U wave','A tall T wave only'],answer:0,why:'Pre-excitation is assessed using the combination of a short PR, delta wave and QRS morphology; this simulator does not reproduce a full pre-excitation pattern.'},
 qrsWide:{id:'qrsWide',part:'qrs',label:'Wide QRS complex',qrs:145,mechanism:'A wide QRS indicates that ventricular depolarisation is taking longer than usual. Causes include bundle-branch or intraventricular conduction delay, ventricular origin and metabolic or drug effects.',effect:'The ventricular complex is widened in time. The waveform here remains a simplified teaching morphology rather than a specific bundle-branch-block pattern.',meaning:'QRS duration must be interpreted with age, heart rate, morphology and lead distribution. Width alone does not determine the cause.',question:'What electrical event does QRS represent?',options:['Ventricular depolarisation','Atrial depolarisation','AV nodal delay only'],answer:0,why:'QRS is the summed depolarisation of ventricular myocardium.'},
 stElevation:{id:'stElevation',part:'st',label:'ST-segment elevation · regional example',st:.20,region:'inferior',level:true,mechanism:'ST elevation is a shift of the ST segment above the isoelectric baseline. Its significance depends on the J point, morphology, contiguous lead distribution, age and clinical context.',effect:'A schematic ST elevation is added to the selected regional lead group. The model does not simulate myocardial injury currents or diagnostic STEMI criteria.',meaning:'Never diagnose acute coronary occlusion from this isolated synthetic example. Paediatric repolarisation patterns and normal variants require particular care.',question:'Which part of the tracing is assessed against the isoelectric baseline for ST elevation?',options:['ST segment at / after the J point','P-wave height','RR interval'],answer:0,why:'ST assessment begins at the J point and considers the segment relative to the isoelectric baseline and neighbouring leads.'},
 stDepression:{id:'stDepression',part:'st',label:'ST-segment depression',st:-.16,level:true,mechanism:'ST depression describes displacement of the ST segment below the isoelectric baseline. It can occur with subendocardial ischaemia, reciprocal change, rate-related effects, drugs and other conditions.',effect:'The ST segment is shifted down in this simplified example.',meaning:'Interpret morphology and contiguous lead pattern; ST depression is not specific to one diagnosis.',question:'Does ST depression identify one diagnosis by itself?',options:['No; morphology, leads and context matter','Yes, it always means infarction','Yes, it always means hypokalaemia'],answer:0,why:'ST depression has multiple causes and must be interpreted with the full tracing and clinical context.'},
 tPeaked:{id:'tPeaked',part:'t',label:'Tall, peaked T wave',tShape:'peaked',tFactor:1.65,mechanism:'The T wave represents ventricular repolarisation. Tall, narrow, peaked T waves can occur early in hyperkalaemia because elevated extracellular potassium alters myocardial membrane potentials and repolarisation.',effect:'The T wave becomes taller and narrower in the teaching trace.',meaning:'ECG appearance does not reliably grade serum potassium. A normal-looking ECG does not exclude dangerous hyperkalaemia; correlate urgently with clinical state and laboratory results.',question:'Which electrolyte disturbance is classically associated with tall, narrow, peaked T waves?',options:['Hyperkalaemia','Hypocalcaemia','Hyponatraemia'],answer:0,why:'Peaked T waves are a classic possible early ECG feature of hyperkalaemia, but ECG severity does not reliably track the potassium concentration.'},
 tInverted:{id:'tInverted',part:'t',label:'T-wave inversion',tShape:'inverted',mechanism:'T-wave inversion changes the direction of the recorded ventricular repolarisation vector relative to the lead. It may be normal in some leads and ages, or associated with pathology.',effect:'The T wave is inverted in the selected teaching lead.',meaning:'Lead location and age are essential. Juvenile right-precordial T-wave inversion can be normal; do not label it abnormal without age-specific interpretation.',question:'Can T-wave inversion be a normal age-related finding in children?',options:['Yes, in selected right-precordial leads','No, it is always pathological','Only in lead II'],answer:0,why:'Juvenile T-wave inversion may persist in right-precordial leads during childhood; age and lead location matter.'},
 tFlat:{id:'tFlat',part:'t',label:'Flattened T wave',tShape:'flat',tFactor:.28,mechanism:'A flattened T wave has reduced amplitude. It can occur with electrolyte disturbances, including hypokalaemia, and with a range of non-specific conditions.',effect:'T-wave amplitude is reduced in this schematic comparison.',meaning:'Assess the QT/QU interval, U waves and the full electrolyte/clinical context rather than interpreting T flattening alone.',question:'Which additional finding may accompany hypokalaemia?',options:['Prominent U waves','Short PR with delta wave','A fixed tall P wave'],answer:0,why:'Hypokalaemia may produce T-wave flattening, ST depression and prominent U waves; not every patient shows every feature.'},
 hyperK:{id:'hyperK',part:'t',label:'Hyperkalaemia · evolving teaching pattern',multi:'hyperK',level:true,mechanism:'Rising extracellular potassium alters the resting membrane potential, sodium-channel availability and cardiac conduction. ECG changes can include peaked T waves, reduced/absent P waves, PR prolongation and QRS widening.',effect:'Use the level control to reveal a schematic pattern: early peaked T; more pronounced changes may involve P/PR; severe toxicity can widen QRS.',meaning:'This is an explanatory sequence, not a predictable clinical staging system. Changes may occur in a different order or be absent. Suspected hyperkalaemia is urgent and must not be assessed from this model.',question:'Which statement about hyperkalaemia ECG progression is most accurate?',options:['The ECG sequence is variable and cannot safely grade potassium level','Every patient follows the same fixed sequence','A normal ECG excludes severe hyperkalaemia'],answer:0,why:'ECG manifestations are variable, and the tracing cannot reliably estimate serum potassium or exclude severe hyperkalaemia.'},
 hypokalemia:{id:'hypokalemia',part:'u',label:'Hypokalaemia · T / ST / U changes',multi:'hypoK',level:true,mechanism:'Low extracellular potassium alters ventricular repolarisation. Possible findings include ST depression, T-wave flattening or inversion, prominent U waves and apparent QU prolongation.',effect:'This teaching trace combines mild ST depression, reduced T amplitude and a visible U wave; the level control changes their prominence.',meaning:'Not all features are present in every patient. Distinguish U from a second T wave and interpret with electrolytes and the clinical state.',question:'Which combination is compatible with hypokalaemia?',options:['ST depression, flattened T and prominent U','Peaked T alone in every case','Shortened QT as the defining feature'],answer:0,why:'Hypokalaemia can cause ST depression, T-wave flattening/inversion and prominent U waves. The combination and severity vary.'},
 qtShort:{id:'qtShort',part:'qt',label:'Short QT interval',qtc:330,mechanism:'QT includes ventricular depolarisation and repolarisation. Hypercalcaemia shortens the ST segment and can shorten the QT interval.',effect:'The simulated ventricular recovery ends earlier, shortening the QT interval.',meaning:'QT must be measured and corrected for rate using an appropriate method. A model value is not a patient QTc or a diagnostic threshold.',question:'Which electrolyte disturbance can shorten QT by shortening the ST segment?',options:['Hypercalcaemia','Hypocalcaemia','Hypokalaemia'],answer:0,why:'Hypercalcaemia may shorten the ST segment and QT interval.'},
 qtLong:{id:'qtLong',part:'qt',label:'Prolonged QT interval',qtc:490,mechanism:'QT includes ventricular depolarisation and repolarisation. Hypocalcaemia prolongs the ST segment and can prolong the QT interval.',effect:'The simulated ventricular recovery lasts longer, extending QT.',meaning:'Long QT has multiple congenital and acquired causes. Correct rate, medications, electrolytes, measurement method and clinical context must be considered.',question:'Which electrolyte disturbance can prolong QT by prolonging the ST segment?',options:['Hypocalcaemia','Hypercalcaemia','Hypernatraemia'],answer:0,why:'Hypocalcaemia may prolong the ST segment and therefore the QT interval.'},
 uProminent:{id:'uProminent',part:'u',label:'Prominent U wave',u:.16,mechanism:'The U wave is a small deflection after the T wave. Its origin is not fully settled. Prominent U waves can be seen with hypokalaemia and slow heart rates.',effect:'A small post-T deflection is added to the tracing.',meaning:'Do not confuse a U wave with a second T wave. Check the timing, lead, rate and accompanying ST/T changes.',question:'Where is a U wave normally found?',options:['After the T wave','Before the P wave','Inside the QRS complex'],answer:0,why:'A U wave is a small deflection after the T wave.'},
 axisLeft:{id:'axisLeft',part:'axis',label:'Left axis deviation',axis:-45,mechanism:'Left axis deviation means the mean frontal QRS vector is directed more superiorly and leftward than expected for the relevant age group. Possible associations include left anterior fascicular block, inferior infarction and some forms of left-ventricular disease.',effect:'This synthetic example sets the mean frontal QRS vector to −45°. Lead I is predominantly positive while aVF is negative; use Lead II and the full morphology to refine the quadrant.',meaning:'Do not diagnose a cause from the axis alone. Check limb-lead placement, QRS morphology, age and clinical context. In children, use age-specific axis limits; a single adult threshold must not be applied to infants.',question:'Which polarity combination supports a leftward axis in the frontal plane?',options:['Lead I positive with aVF negative','Lead I negative with aVF positive','Lead I and aVF both strongly positive'],answer:0,why:'A positive Lead I and negative aVF place the vector in the leftward/superior quadrant; Lead II helps distinguish borderline normal axis from true left-axis deviation.'},
 axisRight:{id:'axisRight',part:'axis',label:'Right axis deviation',axis:120,mechanism:'Right axis deviation means the mean frontal QRS vector is directed rightward beyond the expected range for the relevant age group. It may be associated with right-ventricular pressure or volume loading, left posterior fascicular block and other conditions.',effect:'This synthetic example sets the mean frontal QRS vector to +120°. Lead I is predominantly negative while aVF is positive.',meaning:'Rightward axis can be a normal developmental finding in newborns and young infants. Check the age-specific reference, limb-lead placement, QRS morphology and clinical context before interpreting it as pathological.',question:'What is especially important before calling right axis deviation in a newborn?',options:['Compare with the normal age-specific axis range','Apply the adult axis range without adjustment','Use the heart rate alone'],answer:0,why:'The QRS axis is age-dependent. A rightward axis may be normal early in life, so newborn and infant references must be used.'},
 lvh:{id:'lvh',part:'hypertrophy',label:'LVH · high lateral voltage / strain pattern',title:'Left ventricular hypertrophy pattern',morphology:'lvh',level:true,mechanism:'Increased left-ventricular muscle mass can increase QRS voltage, especially in lateral leads. Secondary repolarisation changes (the strain pattern) may include ST depression and T-wave inversion in lateral leads.',effect:'This schematic model increases QRS voltage in lateral leads and deepens the right-precordial S-wave component; it adds a simplified lateral repolarisation change.',meaning:'Do not diagnose LVH from this drawing. Paediatric voltage criteria depend on age, sex, body size and lead; isolated voltage is not enough and strain is not always present.',question:'Which leads are commonly examined for increased left-ventricular voltage?',options:['I, aVL, V5 and V6','aVR only','V1 and V2 only'],answer:0,why:'Lateral leads I, aVL, V5 and V6 are important for assessing left-ventricular voltage and repolarisation patterns.'},
 rvh:{id:'rvh',part:'hypertrophy',label:'RVH · right-precordial R-wave pattern',title:'Right ventricular hypertrophy pattern',morphology:'rvh',level:true,mechanism:'Increased right-ventricular electrical forces can increase the R-wave contribution in right-precordial leads (especially V1) and may produce right-axis deviation and deep S waves in lateral leads.',effect:'This teaching model increases the right-precordial R-wave contribution and shows a deeper S-wave pattern in lateral chest leads.',meaning:'Right-precordial T-wave inversion can be age-related in children. Use age-specific voltage and axis references; this synthetic pattern cannot establish RVH.',question:'Which lead is particularly useful when looking for a dominant R-wave pattern in RVH?',options:['V1','aVR only','V6 only'],answer:0,why:'V1 is a key right-precordial lead when assessing a dominant R-wave pattern, interpreted with age, axis and the rest of the ECG.'}
};

const DEFAULT_PATTERN={p:'pTall',pr:'prLong',qrs:'qrsWide',st:'stElevation',t:'hyperK',qt:'qtLong',u:'hypokalemia',axis:'axisLeft',hypertrophy:'lvh'};
const LEAD_ANGLE={I:0,II:60,III:120,aVR:-150,aVL:-30,aVF:90,V1:180,V2:150,V3:120,V4:90,V5:60,V6:20};
const ALL_LEADS=Object.keys(LEAD_ANGLE);
const LVH_LEADS=['I','aVL','V1','V2','V5','V6'];
const RVH_LEADS=['V1','V2','V3','V5','V6'];
const REGION_LEADS={inferior:['II','III','aVF'],lateral:['I','aVL','V5','V6'],anterior:['V3','V4'],septal:['V1','V2']};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const smooth=x=>x<=0||x>=1?0:Math.sin(Math.PI*x)**2;
const gauss=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));

export function initECGChangesLab(options={}){
 const required=['#ecg-change-part-list','#ecg-change-pattern','#ecg-change-lead','#ecg-change-normal','#ecg-change-abnormal'];
 if(required.some(s=>!$(s)))return {activate(){},deactivate(){},refresh(){}};
 const getSettings=options.getSettings||(()=>({rate:72,pr:160,qrs:90,qtc:410,axis:60}));
 const getLead=options.getLead||(()=> 'II');
 const getContext=options.getContext||(()=>({pediatricMode:true,ageId:'newborn'}));
 let activePart='p',patternId=DEFAULT_PATTERN.p,level=1,playing=false,active=false,axisAngle=Number(getSettings().axis??60),hypertrophyReturnLead=null;

 const normalSvg=$('#ecg-change-normal'),abnormalSvg=$('#ecg-change-abnormal');
 const patternSelect=$('#ecg-change-pattern');
 const leadSelect=$('#ecg-change-lead');
 leadSelect.innerHTML=ALL_LEADS.map(name=>'<option value="'+name+'">Lead '+name+'</option>').join('');
 const levelWrap=$('#ecg-change-level-wrap');
 const levelInput=$('#ecg-change-level');
 const playButton=$('#ecg-change-play');
 const partsRoot=$('#ecg-change-part-list');


 function effectiveSettings(base,pattern,intensity){
   const s={...base};
   if(pattern.pr)s.pr=pattern.pr;
   if(pattern.qrs)s.qrs=pattern.qrs;
   if(pattern.qtc)s.qtc=pattern.qtc;
   if(pattern.multi==='hyperK'){
     if(intensity>=2)s.pr=Math.max(s.pr,240);
     if(intensity>=3)s.qrs=Math.max(s.qrs,145);
   }
   return s;
 }
 function waveform(t,base,lead,pattern=null,intensity=1){
   const activePattern=pattern||{id:'normal'};
   const s=effectiveSettings(base,activePattern,intensity);
   if(Number.isFinite(activePattern.axis))s.axis=activePattern.axis;
   const tm=timing(s),x=((t%tm.rr)+tm.rr)%tm.rr;
   const c=components(x,s);
   const angle=LEAD_ANGLE[lead]??60;
   const chest=lead.startsWith('V');
   const leadAngle=chest?(LEAD_ANGLE[lead]??90):angle;
   const theta=((chest?0:(s.axis??60))-leadAngle)*Math.PI/180;
   const pProjection=Math.cos((60-leadAngle)*Math.PI/180);
   const qProjection=Math.cos(theta);
   let p=c.p*pProjection;
   let qrs=c.qrs*qProjection;
   let tWave=c.t*qProjection;
   const transverse=c.qPhase>=0&&c.qPhase<=1?.12*Math.sin(theta)*Math.sin(2*Math.PI*c.qPhase):0;
   if(activePattern.pFactor)p*=activePattern.pFactor*(activePattern.level?(.72+.28*intensity):1);
   if(activePattern.pBroad){
     const atrialShape=.13*(gauss(x,.044,.025)+gauss(x,.105,.026));
     p=atrialShape*pProjection*(.8+.2*intensity);
   }
   let st=0,u=0;
   const stStart=tm.qrsEnd,stEnd=tm.tStart,stDuration=Math.max(0,stEnd-stStart);
   const stElapsed=((x-stStart)%tm.rr+tm.rr)%tm.rr;
   if(activePattern.st&&stElapsed<=stDuration){
     const regional=!activePattern.region||((REGION_LEADS[activePattern.region]||[]).includes(lead));
     const scale=regional?1:(activePattern.region?.includes('inferior')&&['I','aVL','V5','V6'].includes(lead)?-.35:0);
     const ramp=clamp(stElapsed/.018,0,1)*clamp((stDuration-stElapsed)/.018,0,1);
     st=activePattern.st*(activePattern.level?(.65+.35*intensity):1)*scale*ramp;
   }
   if(activePattern.tShape==='peaked'){
     const elapsed=((x-tm.tStart)%tm.rr+tm.rr)%tm.rr,len=Math.max(.045,tm.tDuration*.64);
     tWave=(elapsed>=0&&elapsed<=len?Math.sin(Math.PI*elapsed/len)**1.25:0)*.46*qProjection*(activePattern.level?(.8+.28*intensity):1);
   }else if(activePattern.tShape==='inverted'){
     tWave=-tWave;
   }else if(activePattern.tShape==='flat'){
     tWave*=activePattern.tFactor??.28;
   }
   if(activePattern.multi==='hyperK'){
     if(intensity===1){
       const elapsed=((x-tm.tStart)%tm.rr+tm.rr)%tm.rr,len=Math.max(.045,tm.tDuration*.62);
       tWave=(elapsed>=0&&elapsed<=len?Math.sin(Math.PI*elapsed/len)**1.25:0)*.49*qProjection;
     }else{
       const elapsed=((x-tm.tStart)%tm.rr+tm.rr)%tm.rr,len=Math.max(.045,tm.tDuration*.66);
       tWave=(elapsed>=0&&elapsed<=len?Math.sin(Math.PI*elapsed/len)**1.25:0)*(.48+.08*intensity)*qProjection;
       p*=intensity===2?.52:.16;
     }
   }
   if(activePattern.multi==='hypoK'){
     tWave*=.28;
     st= (x>=stStart&&x<=stEnd)?-.12*intensity*clamp((x-stStart)/.018,0,1)*clamp((stEnd-x)/.018,0,1):st;
     const afterT=((x-tm.tEnd-.045)%tm.rr+tm.rr)%tm.rr;
     if(afterT>=0&&afterT<=.17)u=.16*intensity*gauss(afterT,.065,.045);
   }
   if(activePattern.u){
     const afterT=((x-tm.tEnd-.035)%tm.rr+tm.rr)%tm.rr;
     if(afterT>=0&&afterT<=.18)u=activePattern.u*gauss(afterT,.07,.045);
   }
   if(activePattern.morphology==='lvh'){
     const lateral=['I','aVL','V5','V6'].includes(lead),rightPrecordial=['V1','V2'].includes(lead),gain=1.35+.15*intensity;
     if(lateral)qrs*=gain;
     if(rightPrecordial)qrs=-Math.abs(qrs)*(1.15+.10*intensity);
     if(lateral){tWave=-Math.abs(tWave)*(1.05+.08*intensity);st-=.045*intensity*smooth((x-stStart)/Math.max(.01,stDuration));}
   }else if(activePattern.morphology==='rvh'){
     const rightPrecordial=['V1','V2','V3'].includes(lead),lateral=['V5','V6'].includes(lead),gain=1.25+.15*intensity;
     if(rightPrecordial){qrs=Math.abs(qrs)*gain;tWave=-Math.abs(tWave)*1.08;}
     if(lateral)qrs=-Math.abs(qrs)*(1.05+.12*intensity);
   }
   return p+qrs+tWave+transverse+st+u;
 }

 function displayLeadForPattern(selected,pattern){
   if(pattern.morphology==='lvh'&&!LVH_LEADS.includes(selected))return 'I';
   if(pattern.morphology==='rvh'&&!RVH_LEADS.includes(selected))return 'V1';
   if(pattern.st&&pattern.region){
     const territory=REGION_LEADS[pattern.region]||[];
     if(territory.length&&!territory.includes(selected))return territory[0];
   }
   return selected;
 }
 function draw(svg,base,lead,pattern,intensity,label){
   const measuredWidth=Math.round(svg.clientWidth||svg.parentElement?.clientWidth||360);
   // Match the SVG viewBox to its rendered box so each ECG grid cell remains square.
   const width=Math.max(280,measuredWidth),height=240,left=8,right=8,baseline=132,sweepWidth=width-left-right;
   const rr=Math.max(.2,timing(base).rr),visibleBeats=3,duration=rr*visibleBeats*2;
   const scale=sweepWidth/(rr*visibleBeats),samples=Math.max(1800,Math.ceil(sweepWidth*5));
   const points=[];
   let maxDifference=0,maxPoint=null,path='';
   // The track contains two identical three-beat windows. It scrolls by exactly one
   // window, so the second window replaces the first without a gap at the loop.
   for(let i=0;i<=samples;i++){
     const t=duration*i/samples,x=left+t*scale;
     const mv=waveform(t,base,lead,pattern,intensity);
     const reference=waveform(t,base,lead,PATTERNS.normal,1);
     const difference=Math.abs(mv-reference),y=clamp(baseline-mv*94,18,height-14);
     path+=(i?' L':'M')+x.toFixed(2)+' '+y.toFixed(2);
     points.push({x,y,difference});
     if(difference>maxDifference){maxDifference=difference;maxPoint={x,y};}
   }
   const cutoff=Math.max(.025,maxDifference*.32);let delta='',segmentOpen=false;
   points.forEach(point=>{
     if(point.difference>=cutoff){delta+=(segmentOpen?' L':'M')+point.x.toFixed(2)+' '+point.y.toFixed(2);segmentOpen=true;}
     else segmentOpen=false;
   });
   const grid='<defs><pattern id="change-small" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="var(--ecg-paper-grid-small,#e5a8b0)" stroke-opacity=".18" stroke-width=".4"/></pattern><pattern id="change-large" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#change-small)"/><path d="M50 0H0V50" fill="none" stroke="var(--ecg-paper-grid-major,#c97d88)" stroke-opacity=".34" stroke-width=".8"/></pattern><marker id="change-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#b45c2c"/></marker></defs><rect width="'+width+'" height="'+height+'" fill="var(--ecg-paper-fill,#fffaf7)"/><rect width="'+width+'" height="'+height+'" fill="url(#change-large)"/>';
   const header='<text x="8" y="23" font-size="13" fill="var(--ecg-paper-label,#405159)" font-weight="700">'+label+'</text><text x="'+(width-12)+'" y="21" text-anchor="end" font-size="12" fill="var(--ecg-paper-label,#405159)">LEAD '+lead+' · SYNTHETIC TEACHING TRACE</text>';
   const wave='<path class="ecg-change-wave" d="'+path+'" fill="none" stroke="var(--ecg-paper-wave,#263e4c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
   const highlight=pattern.id!=='normal'&&delta?'<path class="ecg-change-delta" d="'+delta+'"/>':'';
   let annotation='';
   if(pattern.id!=='normal'&&maxPoint){
     const labelText=pattern.label||pattern.title||'Changed waveform';
     const firstWindowX=left+(((maxPoint.x-left)%sweepWidth)+sweepWidth)%sweepWidth;
     const labelX=clamp(firstWindowX,Math.min(48,left+24),Math.max(64,width-36));
     const labelY=Math.max(38,Math.min(78,maxPoint.y-24));
     const annotationBody='<line class="ecg-change-marker" x1="'+labelX+'" y1="'+(labelY+4)+'" x2="'+firstWindowX.toFixed(2)+'" y2="'+(maxPoint.y-4).toFixed(2)+'" marker-end="url(#change-arrow)"/><text class="ecg-change-marker-label" x="'+labelX+'" y="'+labelY+'" text-anchor="middle">'+labelText+'</text>';
     annotation='<g class="ecg-change-annotation">'+annotationBody+'</g><g transform="translate('+sweepWidth.toFixed(2)+' 0)"><g class="ecg-change-annotation">'+annotationBody+'</g></g>';
   }
   const track='<g class="ecg-change-paper-track">'+wave+highlight+annotation+'</g>';
   const cursorX=left+sweepWidth*.62;
   const cursor='<line class="ecg-change-sweep" x1="'+cursorX.toFixed(2)+'" y1="28" x2="'+cursorX.toFixed(2)+'" y2="'+(height-12)+'"/>';
   svg.style.setProperty('--ecg-change-sweep-duration',(rr*visibleBeats)+'s');
   svg.style.setProperty('--ecg-change-scroll-offset',(-sweepWidth).toFixed(2)+'px');
   svg.innerHTML=grid+header+track+cursor;
   svg.setAttribute('viewBox','0 0 '+width+' '+height);
   svg.setAttribute('preserveAspectRatio','none');
   svg.setAttribute('aria-label',pattern.id==='normal'?'Normal reference ECG on Lead '+lead:pattern.label+' pattern on Lead '+lead+', with the changed waveform segment highlighted.');
 }
 function renderParts(){
   partsRoot.innerHTML=PARTS.map(p=>'<button type="button" class="ecg-change-part" data-change-part="'+p.id+'" aria-pressed="'+(p.id===activePart)+'"><strong>'+p.label+'</strong><span>'+p.sub+'</span></button>').join('');
 }
 function renderPatternOptions(){
   const options=Object.values(PATTERNS).filter(p=>
    (p.id==='normal'||p.part===activePart) &&
    isContentVisible({id:p.id,contentTier:p.id==='normal'?'shared':undefined,source:PATTERN_SOURCES[p.id]},contentScope)
   );
   patternSelect.innerHTML=options.map(p=>'<option value="'+p.id+'">'+p.label+'</option>').join('');
   if(!options.some(p=>p.id===patternId))patternId=DEFAULT_PATTERN[activePart]||'normal';
   patternSelect.value=patternId;
 }
 function currentPattern(){return PATTERNS[patternId]||PATTERNS.normal;}
 const PATTERN_SOURCES={
  pTall:'College: ECG 5th Year 2026 · pp.56–57.',
  pBroad:'College: ECG 5th Year 2026 · pp.56–57.',
  prLong:'College: ECG 5th Year 2026 · pp.59–60.',
  prShort:'College: ECG 5th Year 2026 · pp.59–62.',
  qrsWide:'College: ECG 5th Year 2026 · p.62.',
  stElevation:'College: ECG 5th Year 2026 · pp.49, 63.',
  stDepression:'College: ECG 5th Year 2026 · pp.49, 63.',
  qtShort:'College: ECG 5th Year 2026 · pp.51, 64.',
  qtLong:'College: ECG 5th Year 2026 · pp.51, 64.',
  tPeaked:'College: ECG 5th Year 2026 · pp.50, 67.',
  tInverted:'College: ECG 5th Year 2026 · pp.50, 67.',
  tFlat:'College: ECG 5th Year 2026 · pp.50, 67.',
  hyperK:'College: ECG 5th Year 2026 · pp.63–67.',
  hypokalemia:'College: ECG 5th Year 2026 · pp.64, 66–67.',
  uProminent:'College: ECG 5th Year 2026 · pp.66–67.',
  axisLeft:'College: ECG 5th Year 2026 · pp.39–44.',
  axisRight:'College: ECG 5th Year 2026 · pp.39–44.',
  lvh:'College: ECG 5th Year 2026 · pp.80–81. Supplement: age-specific paediatric voltage references.',
  rvh:'College: ECG 5th Year 2026 · pp.80–81. Supplement: age-specific paediatric voltage references.'
 };
 let contentScope=document.documentElement.dataset.ecgScope||'all';
 function renderTeaching(){
   const p=currentPattern();
   $('#ecg-change-pattern-title').textContent=p.title||p.label;
   const sourceDetails=$('#ecg-change-sources'),sourceText=$('#ecg-change-source-text');
   if(sourceDetails&&sourceText){
     sourceText.textContent=PATTERN_SOURCES[p.id]||'Extended learning: this pattern expands beyond the directly mapped ECG 5th Year 2026 lecture. See the supplementary reference register.';
     sourceDetails.dataset.scope=PATTERN_SOURCES[p.id]?'college':'extended';
   }
   $('#ecg-change-mechanism').textContent=p.mechanism;
   const lead=getLead();
   let effect=p.effect;
   if(p.region&&!((REGION_LEADS[p.region]||[]).includes(lead))){
     const reciprocal=p.region==='inferior'&&['I','aVL','V5','V6'].includes(lead);
     effect=reciprocal?'This is a lateral lead outside the primary inferior group. The trace shows only a small schematic reciprocal shift; inspect II, III and aVF for the primary example.':'This selected lead is outside the '+p.region+' lead group, so the model does not add the primary ST shift here. Select '+(REGION_LEADS[p.region]||[]).join(', ')+' to see the main regional example.';
   }
   if(p.morphology==='lvh'&&!['I','aVL','V1','V2','V5','V6'].includes(lead))effect='This selected lead is not one of the main schematic voltage leads. Compare I, aVL, V5 and V6 for increased lateral QRS voltage, then V1–V2 for the deep S-wave component.';
   if(p.morphology==='rvh'&&!['V1','V2','V3','V5','V6'].includes(lead))effect='This selected lead is not one of the main schematic voltage leads. Compare V1–V3 for increased right-precordial R-wave contribution and V5–V6 for deep S waves.';
   $('#ecg-change-effect').textContent=effect;
   $('#ecg-change-meaning').textContent=p.meaning;
   const context=getContext();
   let contextNote=context.pediatricMode
     ?'Paediatric context: this is a general mechanism demonstration, not a paediatric diagnostic rule. P-wave polarity, T-wave patterns, intervals and normal variants vary with age and lead. Use the age-specific course references and the complete 12-lead ECG.'
     :'Use the full 12-lead ECG and clinical context. These examples are schematic and are not diagnostic criteria.';
   if(activePart==='qt')contextNote+=' The live model uses Bazett-corrected QT timing to match the course. Fridericia remains an optional alternative in the Measurement Lab; the formulas are not interchangeable.';
   if(activePart==='axis')contextNote+=' Axis deviation must be interpreted with age-specific limits, QRS morphology, lead placement and the clinical context.';
   if(activePart==='hypertrophy')contextNote+=' Paediatric ventricular-voltage criteria must be checked against age-specific references; the displayed voltage multipliers are schematic, not diagnostic thresholds.';
   $('#ecg-change-context-note').textContent=contextNote;
   const hasLevel=!!p.level||!!p.multi;
   levelWrap.hidden=!hasLevel;
   levelInput.value=String(level);
   $('#ecg-change-level-value').textContent=hasLevel?(p.multi==='hyperK'?['Early-like','More changes','Marked conduction effect'][level-1]:p.multi==='hypoK'?['Subtle','More visible','Prominent'][level-1]:['Mild','Moderate','Pronounced'][level-1]):'';
   const graphLead=displayLeadForPattern(lead,p);$('#ecg-change-active-lead').textContent=graphLead===lead?'Lead '+lead+' · synced with 12-lead ECG':'Graph: Lead '+graphLead+' · selected lead: '+lead;
   leadSelect.value=lead;
   const quiz=$('#ecg-change-question');
   quiz.textContent=p.question||'Which ECG feature is being demonstrated?';
   const choices=(p.options||['Compare the two traces','Check the selected waveform','Review the explanation']).map((value,sourceIndex)=>({value,sourceIndex}));for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}$('#ecg-change-options').innerHTML=choices.map(({value,sourceIndex})=>'<button type="button" class="ecg-change-answer" data-change-answer="'+sourceIndex+'">'+value+'</button>').join('');
   $('#ecg-change-feedback').textContent='';
   $('#ecg-change-feedback').className='ecg-change-feedback';
   $('#ecg-change-explain').hidden=true;
 }
 function syncLeadChoices(){
   const pattern=currentPattern();
   const allowed=activePart==='hypertrophy'?(pattern.morphology==='rvh'?RVH_LEADS:LVH_LEADS):ALL_LEADS;
   const selected=getLead();
   if(!allowed.includes(selected))options.setLead?.(pattern.morphology==='rvh'?'V1':pattern.morphology==='lvh'?'I':'II');
   const desired=allowed.join('|');
   if([...leadSelect.options].map(option=>option.value).join('|')!==desired)
     leadSelect.innerHTML=allowed.map(name=>'<option value="'+name+'">Lead '+name+'</option>').join('');
   leadSelect.value=getLead();
 }
 function changePart(id){
   if(!PARTS.some(item=>item.id===id))return;
   const entering=id==='hypertrophy'&&activePart!=='hypertrophy';
   const leaving=activePart==='hypertrophy'&&id!=='hypertrophy';
   const returnLead=leaving?hypertrophyReturnLead:null;
   if(entering)hypertrophyReturnLead=getLead();
   if(leaving)hypertrophyReturnLead=null;
   activePart=id;patternId=DEFAULT_PATTERN[id]||'normal';level=1;
   if(id==='hypertrophy')options.setLead?.('I');
   else if(returnLead!==null)options.setLead?.(returnLead);
   renderParts();renderPatternOptions();render();
 }
 function render(){
   if(!active&&$('#panel-changes')?.hidden)return;
   const pattern=currentPattern();
   syncLeadChoices();
   const base=getSettings(),selectedLead=getLead();
   const lead=displayLeadForPattern(selectedLead,pattern);
   draw(normalSvg,base,lead,PATTERNS.normal,1,'REFERENCE');
   draw(abnormalSvg,base,lead,pattern,level,'COMPARE');
   renderTeaching();
 }
 partsRoot.addEventListener('click',e=>{
   const b=e.target.closest('[data-change-part]');if(!b)return;
   changePart(b.dataset.changePart);
 });
 patternSelect.addEventListener('change',e=>{
   patternId=e.target.value;level=1;
   if(activePart==='hypertrophy')options.setLead?.(currentPattern().morphology==='rvh'?'V1':'I');
   render();
 });
 window.addEventListener('medara:ecg-scope-change',event=>{
   contentScope=event.detail?.scope||document.documentElement.dataset.ecgScope||'all';
   if(contentScope==='college'&&!PATTERN_SOURCES[patternId]&&patternId!=='normal')patternId=DEFAULT_PATTERN[activePart]||'normal';
   renderPatternOptions();render();
 });
 levelInput.addEventListener('input',e=>{level=Number(e.target.value);render();});
 leadSelect.addEventListener('change',e=>options.setLead?.(e.target.value));
 function setSweepPlaying(value){
   playing=Boolean(value);
   $('#ecg-changes-traces').classList.toggle('is-playing',playing);
   playButton.textContent=playing?'Pause sweep':'Play sweep';
   playButton.setAttribute('aria-pressed',String(playing));
 }
 playButton.addEventListener('click',()=>setSweepPlaying(!playing));
 $('#ecg-change-reset').addEventListener('click',()=>{
   setSweepPlaying(false);
   level=1;patternId=DEFAULT_PATTERN[activePart]||'normal';
   if(activePart==='hypertrophy')options.setLead?.('I');
   renderPatternOptions();render();
 });
 $('#ecg-change-options').addEventListener('click',e=>{
   const b=e.target.closest('[data-change-answer]');if(!b)return;
   const p=currentPattern(),correct=Number(b.dataset.changeAnswer)===p.answer;
   $('#ecg-change-options').querySelectorAll('button').forEach(x=>{x.disabled=true;const isCorrect=Number(x.dataset.changeAnswer)===p.answer;x.classList.toggle('correct',isCorrect);x.classList.toggle('wrong',x===b&&!correct);});
   $('#ecg-change-feedback').textContent=correct?'Correct. '+p.why:'Not quite. '+p.why;
   $('#ecg-change-feedback').classList.add(correct?'correct':'incorrect');
   $('#ecg-change-explain').hidden=false;
   $('#ecg-change-explain').textContent=p.meaning;
 });
 function setPart(id){changePart(id);}
 function activate(){
   if(activePart==='hypertrophy'&&hypertrophyReturnLead===null){hypertrophyReturnLead=getLead();options.setLead?.(currentPattern().morphology==='rvh'?'V1':'I');}
   active=true;render();if(playing)$('#ecg-changes-traces').classList.add('is-playing');
 }
 function deactivate(){
   active=false;$('#ecg-changes-traces').classList.remove('is-playing');
   if(activePart==='hypertrophy'&&hypertrophyReturnLead!==null){options.setLead?.(hypertrophyReturnLead);hypertrophyReturnLead=null;}
 }
 function refresh(){render();}
 let lastTraceWidth=0;
 if(typeof ResizeObserver==='function'){
   const traceResizeObserver=new ResizeObserver(()=>{
     const nextWidth=Math.round(normalSvg.getBoundingClientRect().width);
     if(nextWidth>0&&nextWidth!==lastTraceWidth){lastTraceWidth=nextWidth;if(active)render();}
   });
   traceResizeObserver.observe(normalSvg);
 }
 setSweepPlaying(false);
 renderParts();renderPatternOptions();render();
 return {activate,deactivate,refresh,setPart,getPattern:()=>patternId,getPart:()=>activePart};
}
