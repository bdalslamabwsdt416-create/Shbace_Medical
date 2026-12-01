const root = document.querySelector('#panel-measurement');
import {PEDIATRIC_AGES} from './pediatric-ecg-data.js?v=ecg-ui-copy-repair-1';
import {isContentVisible} from './ecg-content-scope.js?v=unified-content-scope-1';

if (root) {
  const $ = selector => root.querySelector(selector);
  const svg = $('#measurement-svg');
  const SCALE = 4;
  const HEART_RATE_TOLERANCE_BPM = 3;
  const SMALL_SQUARE_MEASUREMENT_TOLERANCE = 1;
  const RR_SMALL_SQUARE_TOLERANCE = SMALL_SQUARE_MEASUREMENT_TOLERANCE;
  const LEAD_ORDER = ['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
  const LEAD_ROWS = [['I','aVR','V1','V4'],['II','aVL','V2','V5'],['III','aVF','V3','V6']];
  const LEAD_AXES = {I:0,II:60,III:120,aVR:-150,aVL:-30,aVF:90};
  const BASE_LEADS = {
    I:{p:.10,q:-.05,r:.68,s:-.12,t:.24},
    II:{p:.13,q:-.07,r:1.00,s:-.16,t:.31},
    III:{p:.08,q:-.05,r:.50,s:-.18,t:.16},
    aVR:{p:-.09,q:.04,r:-.68,s:.13,t:-.20},
    aVL:{p:.06,q:-.04,r:.30,s:-.07,t:.12},
    aVF:{p:.09,q:-.06,r:.72,s:-.14,t:.23},
    V1:{p:.05,q:-.04,r:.24,s:-.72,t:-.10},
    V2:{p:.07,q:-.06,r:.40,s:-.70,t:.15},
    V3:{p:.09,q:-.07,r:.65,s:-.55,t:.24},
    V4:{p:.10,q:-.07,r:1.05,s:-.14,t:.31},
    V5:{p:.10,q:-.05,r:.98,s:-.09,t:.29},
    V6:{p:.09,q:-.04,r:.78,s:-.07,t:.25}
  };
  const LEAD_GROUPS = {
    'rhythm':['II'],
    'limb':['I','II','III','aVR','aVL','aVF'],
    'chest':['V1','V2','V3','V4','V5','V6'],
    'qt':['II','V5','V6'],
    'st':['I','II','III','aVL','aVF','V2','V3','V4','V5','V6']
  };
  const TASKS = {
    'p-duration':{title:'P-wave duration',view:'single',lead:'II'},
    'pr-interval':{title:'PR interval',view:'single',lead:'II'},
    'qrs-duration':{title:'QRS duration',view:'single',lead:'II'},
    'qt-interval':{title:'QT interval',view:'single',lead:'II'},
    'rr-interval':{title:'RR interval and heart rate',view:'single',lead:'II'},
    'p-amplitude':{title:'P-wave amplitude',view:'single',lead:'II'},
    't-amplitude':{title:'T-wave amplitude',view:'single',lead:'V5'},
    'r-amplitude':{title:'R-wave amplitude',view:'single',lead:'V5'},
    'q-depth':{title:'Q-wave depth',view:'single',lead:'V5'},
    's-depth':{title:'S-wave depth',view:'single',lead:'V1'},
    'st-deviation':{title:'ST-segment deviation',view:'single',lead:'V4'},
    'rate-300':{title:'Heart rate — 300 method',view:'single',lead:'II',fixedSpeed:25},
    'rate-1500':{title:'Heart rate — 1500 method',view:'single',lead:'II',fixedSpeed:25},
    'rate-6sec':{title:'Heart rate — 6-second method',view:'single',lead:'II',fixedSpeed:25},
    'qt-correction':{title:'QT correction (QTc)',view:'single',lead:'V5'},
    'rs-ratio':{title:'R/S ratio',view:'single',lead:'V1'},
    'axis':{title:'Mean QRS axis',view:'12lead',lead:'II'},
    'progression':{title:'R-wave progression',view:'12lead',lead:'V1'},
    'integrated':{title:'Complete ECG calculation case',view:'12lead',lead:'II'},
    'clinical-case':{title:'Clinical ECG challenge',view:'12lead',lead:'II',fixedSpeed:25}
  };


  const DIAGNOSIS_OPTIONS = [
    ['normal-sinus','Normal sinus rhythm'],
    ['early-repolarisation','Benign early repolarisation pattern'],
    ['athlete-brady','Physiological sinus bradycardia'],
    ['sinus-arrhythmia','Respiratory sinus arrhythmia'],
    ['atrial-fibrillation','Atrial fibrillation'],
    ['first-degree-av','First-degree AV block'],
    ['complete-av-block','Complete AV block'],
    ['rbbb','Right bundle branch block'],
    ['lbbb','Left bundle branch block'],
    ['wpw','Wolff–Parkinson–White pattern'],
    ['hyperkalaemia','Hyperkalaemia-related ECG changes'],
    ['hypokalaemia','Hypokalaemia-related ECG changes'],
    ['long-qt','Long QT pattern / long QT syndrome'],
    ['inferior-stemi','Acute inferior STEMI pattern'],
    ['pericarditis','Acute pericarditis pattern'],
    ['brugada','Brugada type 1 pattern'],
    ['sinus-tachycardia','Sinus tachycardia'],
    ['svt','Paroxysmal supraventricular tachycardia'],
    ['sinus-bradycardia','Sinus bradycardia'],
    ['right-ventricular-hypertrophy','Right ventricular hypertrophy pattern'],
    ['left-ventricular-hypertrophy','Left ventricular hypertrophy pattern'],
    ['ventricular-tachycardia','Ventricular tachycardia']
  ].map(([value,label])=>({value,label}));

  const CLINICAL_CASES = [
    {id:'adult-nsr-1',ageGroup:'adult',category:'normal',patient:'29-year-old adult attending a routine health assessment; no symptoms and no cardiac history.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm',ddxCorrect:'sinus-arrhythmia',ddxList:['Respiratory sinus arrhythmia','Atrial ectopy','Atrial flutter with fixed conduction'],reason:'Regular P waves precede every QRS, the PR interval is stable, QRS is narrow and the rate and intervals are within adult reference limits.',findings:'Rate 75 bpm · PR 160 ms · QRS 90 ms · QT 400 ms · frontal axis approximately +60°.',values:{hr:75,rrMs:800,prMs:160,qrsMs:90,qtMs:400},pPresent:true,leadChanges:{}},
    {id:'adult-athlete-brady',ageGroup:'adult',category:'normal',patient:'24-year-old endurance athlete; asymptomatic at rest, normal examination and no concerning family history.',diagnosisId:'athlete-brady',diagnosis:'Physiological sinus bradycardia in an athlete',ddxCorrect:'pathological-brady',ddxList:['Pathological sinus-node dysfunction','Drug-related bradycardia','Second-degree AV block'],reason:'A slow sinus rate can be a physiological finding in a trained, asymptomatic athlete. P waves remain related to each QRS and conduction intervals are appropriate. Symptoms or red flags would change the assessment.',findings:'Sinus rate 50 bpm · PR 180 ms · QRS 90 ms · no dropped beats.',values:{hr:50,rrMs:1200,prMs:180,qrsMs:90,qtMs:440},pPresent:true,leadChanges:{}},
    {id:'adult-sinus-arrhythmia',ageGroup:'adult',category:'normal',patient:'21-year-old adult with sinus rate varying gently with respiration; otherwise well.',diagnosisId:'sinus-arrhythmia',diagnosis:'Respiratory sinus arrhythmia (benign variation)',ddxCorrect:'atrial-ectopy',ddxList:['Frequent atrial ectopic beats','Atrial fibrillation','Sinus-node dysfunction'],reason:'The PP and RR intervals vary gradually with respiration while sinus P-wave morphology and 1:1 AV conduction are maintained. This is a common benign pattern, particularly in younger people.',findings:'Sinus P waves before each QRS · gradual cyclical RR variation · narrow QRS.',rateMethod:'count10',values:{hr:72,rrMs:800,rrPatternMs:[720,760,800,840,880,840,800,760],prMs:160,qrsMs:90,qtMs:400},pPresent:true,leadChanges:{}},
    {id:'adult-nsr-2',ageGroup:'adult',category:'normal',patient:'46-year-old adult with no cardiac symptoms; ECG obtained before a planned elective procedure.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm',ddxCorrect:'early-repolarisation',ddxList:['Benign early repolarisation variant','Respiratory sinus arrhythmia','Atrial ectopy'],reason:'The rate, rhythm, axis, intervals and precordial R-wave progression are within expected adult limits, with no convincing regional ST-T abnormality.',findings:'Rate 68 bpm · PR 170 ms · QRS 90 ms · QT 410 ms · normal R-wave progression.',values:{hr:68,rrMs:880,prMs:170,qrsMs:90,qtMs:410},pPresent:true,leadChanges:{}},
    {id:'adult-early-repolarisation',ageGroup:'adult',category:'normal',patient:'23-year-old asymptomatic adult with no exertional symptoms, no concerning family history and a normal clinical assessment.',diagnosisId:'early-repolarisation',diagnosis:'Benign early repolarisation pattern',ddxCorrect:'inferior-stemi',ddxList:['Acute coronary occlusion / STEMI','Acute pericarditis','Left ventricular hypertrophy with secondary repolarisation changes'],reason:'Mild concave-up ST elevation with J-point notching in contiguous anterior to lateral chest leads can be a normal early-repolarisation pattern in an asymptomatic young adult. The absence of reciprocal changes and the clinical context support a benign variant, but symptoms or red flags require a different assessment.',findings:'Mild concave J-point/ST elevation and J-point notching in V2–V5 · no reciprocal ST depression · normal PR and QRS intervals.',values:{hr:75,rrMs:800,prMs:160,qrsMs:90,qtMs:380},pPresent:true,morphology:'early-repolarisation',leadChanges:{V2:{st:.09,concave:true,jNotch:.035,t:.28},V3:{st:.12,concave:true,jNotch:.04,t:.34},V4:{st:.11,concave:true,jNotch:.04,t:.36},V5:{st:.08,concave:true,jNotch:.03,t:.32}}},

    {id:'af-rvr',ageGroup:'adult',category:'abnormal',patient:'72-year-old adult with palpitations and breathlessness. The pulse is irregularly irregular.',diagnosisId:'atrial-fibrillation',diagnosis:'Atrial fibrillation with a rapid ventricular response',ddxCorrect:'atrial-flutter',ddxList:['Atrial flutter with variable AV block','Frequent atrial or ventricular ectopy','Multifocal atrial tachycardia'],reason:'There are no consistent sinus P waves and the ventricular rhythm is irregularly irregular. The complete RR pattern averages 481 ms, corresponding to approximately 125 bpm by the mean-interval method. Counting 20 QRS complexes across the displayed 10-second strip gives approximately 120 bpm; the small difference reflects the different estimation windows. Confirm the rhythm in the full clinical context and assess haemodynamic status.',findings:'No organised P waves · irregularly irregular RR intervals (360–620 ms) · mean RR 481 ms (approximately 125 bpm) · 20 QRS complexes across 10 seconds (approximately 120 bpm by count) · narrow QRS complexes.',rateMethod:'count10',qrsCount10:20,skipQT:true,values:{hr:125,rrMs:481,prMs:null,qrsMs:90,qtMs:360,rrPatternMs:[420,620,360,600,440,560,380,500,480,520,400,600,440,500,360,560,420,500,440,520]},pPresent:false,atrialFibrillation:true,leadChanges:{}},
    {id:'first-degree-av',ageGroup:'adult',category:'abnormal',patient:'58-year-old adult; routine ECG shows a prolonged but constant PR interval. Every P wave conducts.',diagnosisId:'first-degree-av',diagnosis:'First-degree AV block',ddxCorrect:'drug-av-delay',ddxList:['Medication-related AV nodal slowing','Vagal AV nodal delay','Ischaemic or degenerative AV conduction disease'],reason:'The PR interval is prolonged (>200 ms in an adult) but each P wave is followed by a QRS. This is delayed AV conduction, not a dropped beat.',findings:'PR 240 ms · 1:1 AV conduction · narrow QRS · rate about 68 bpm.',values:{hr:68,rrMs:880,prMs:240,qrsMs:90,qtMs:410},pPresent:true,leadChanges:{}},
    {id:'complete-av-block',ageGroup:'adult',category:'abnormal',patient:'76-year-old adult with dizziness and near-syncope. Atrial activity and ventricular escape beats occur independently.',diagnosisId:'complete-av-block',diagnosis:'Complete (third-degree) AV block',ddxCorrect:'av-dissociation',ddxList:['AV dissociation from another mechanism','High-grade second-degree AV block','Junctional or ventricular escape rhythm'],reason:'P waves and QRS complexes have independent rates with no fixed PR relationship (AV dissociation due to complete AV block). The ventricular escape rate is slow.',findings:'Atrial rate about 90 bpm · ventricular escape rate about 36 bpm · no fixed PR relationship · escape QRS approximately 110 ms.',rateMethod:'block',atrialRate:90,values:{hr:36,rrMs:1660,prMs:null,qrsMs:110,qtMs:500},pPresent:false,pIndependent:true,pRateBpm:90,leadChanges:{}},
    {id:'rbbb',ageGroup:'adult',category:'abnormal',patient:'63-year-old adult referred for ECG review. The tracing shows a wide QRS and a right-precordial terminal deflection.',diagnosisId:'rbbb',diagnosis:'Right bundle branch block (RBBB)',ddxCorrect:'rv-conduction-delay',ddxList:['Right ventricular conduction delay / right ventricular hypertrophy','Ventricular pacing','Nonspecific intraventricular conduction delay'],reason:'The QRS is wide (≥120 ms) with an rSR′-type terminal pattern in V1 and a broad terminal S wave in lateral leads such as I and V6. Check morphology across leads, not one isolated lead.',findings:'QRS 140 ms · terminal R′ in V1/V2 · broad terminal S in I/V6 · secondary right-precordial ST-T discordance.',values:{hr:72,rrMs:840,prMs:160,qrsMs:140,qtMs:420},pPresent:true,morphology:'rbbb',leadChanges:{V1:{rPrime:.42,t:-.10},V2:{rPrime:.34,t:-.12},I:{sTail:-.28},V6:{sTail:-.30},V5:{sTail:-.20}}},
    {id:'lbbb',ageGroup:'adult',category:'abnormal',patient:'69-year-old adult with known structural heart disease. ECG shows broad ventricular activation.',diagnosisId:'lbbb',diagnosis:'Left bundle branch block (LBBB) pattern',ddxCorrect:'ventricular-pacing',ddxList:['Ventricular-paced rhythm','Nonspecific intraventricular conduction delay','Ventricular hypertrophy with secondary repolarisation change'],reason:'The QRS is markedly prolonged, with a predominantly negative complex in V1 and broad/notched lateral R waves in I, aVL, V5 and V6. Secondary ST-T changes are discordant. Clinical context and prior ECGs are essential.',findings:'QRS 160 ms · deep broad S in V1 · broad/notched R in lateral leads · secondary discordant ST-T changes.',values:{hr:70,rrMs:860,prMs:170,qrsMs:160,qtMs:440},pPresent:true,morphology:'lbbb',leadChanges:{V1:{s:-.85,t:.12},V2:{s:-.65,t:.16},I:{r:.82,rNotch:.18,t:-.16},aVL:{r:.78,rNotch:.16,t:-.16},V5:{r:1.0,rNotch:.20,t:-.20},V6:{r:.86,rNotch:.18,t:-.17}}},
    {id:'wpw',ageGroup:'adult',category:'abnormal',patient:'19-year-old adult with intermittent episodes of rapid palpitations. The resting ECG shows ventricular pre-excitation.',diagnosisId:'wpw',diagnosis:'Wolff–Parkinson–White (WPW) pattern',ddxCorrect:'short-pr-pre-excitation',ddxList:['Other causes of short PR interval','Ventricular ectopy with fusion','Nonspecific intraventricular conduction delay'],reason:'The combination of short PR interval, slurred initial QRS upstroke (delta wave) and widened QRS supports an overt pre-excitation pattern. The ECG pattern alone is not the same as symptomatic WPW syndrome.',findings:'PR approximately 100 ms · delta wave · QRS approximately 130 ms.',values:{hr:74,rrMs:810,prMs:100,qrsMs:130,qtMs:400},pPresent:true,morphology:'wpw',leadChanges:{I:{delta:.12},II:{delta:.13},V2:{delta:.18},V3:{delta:.16},V4:{delta:.12},V5:{delta:.09}}},
    {id:'hyperkalaemia',ageGroup:'adult',category:'abnormal',patient:'61-year-old adult with chronic kidney disease and weakness. Serum potassium is 6.8 mmol/L.',diagnosisId:'hyperkalaemia',diagnosis:'Hyperkalaemia-related ECG changes',ddxCorrect:'early-repolarisation',ddxList:['Early repolarisation (for tall T waves alone)','Acute myocardial ischaemia (if regional changes or symptoms)','Drug/toxin-related conduction disturbance'],reason:'Tall, narrow-based peaked T waves with reduced P-wave amplitude, PR prolongation and QRS widening can occur with significant hyperkalaemia. ECG progression is variable and does not follow a guaranteed sequence; urgent clinical assessment and potassium confirmation are required.',findings:'Peaked T waves · small P waves · PR about 220 ms · QRS about 120 ms · potassium 6.8 mmol/L in the vignette.',values:{hr:58,rrMs:1030,prMs:220,qrsMs:120,qtMs:400},pPresent:true,leadChanges:{I:{p:.035},II:{p:.045,t:.52,tWidth:.55},V2:{p:.03,t:.60,tWidth:.50},V3:{p:.03,t:.62,tWidth:.50},V4:{p:.04,t:.55,tWidth:.55},V5:{p:.04,t:.48,tWidth:.60},aVF:{p:.04,t:.45,tWidth:.60}}},
    {id:'hypokalaemia',ageGroup:'adult',category:'abnormal',patient:'54-year-old adult taking a loop diuretic, presenting with weakness. Serum potassium is 2.7 mmol/L.',diagnosisId:'hypokalaemia',diagnosis:'Hypokalaemia-related ECG changes',ddxCorrect:'digoxin-effect',ddxList:['Digoxin effect (especially scooped ST depression)','Non-specific ST-T change','Myocardial ischaemia (interpret with symptoms and distribution)'],reason:'ST depression, flattened T waves and prominent U waves are a characteristic pattern in hypokalaemia. Severe hypokalaemia increases arrhythmia risk; confirm and treat the electrolyte disturbance clinically.',findings:'Flattened T waves · ST depression · visible U waves · potassium 2.7 mmol/L in the vignette.',values:{hr:76,rrMs:790,prMs:160,qrsMs:100,qtMs:440},pPresent:true,leadChanges:{II:{st:-.10,t:.07,u:.14},V2:{st:-.12,t:.05,u:.18},V3:{st:-.10,t:.05,u:.18},V4:{st:-.08,t:.07,u:.15},V5:{st:-.07,t:.08,u:.12},V6:{st:-.06,t:.08,u:.10}}},
    {id:'long-qt',ageGroup:'adult',category:'abnormal',patient:'19-year-old adult with exertional syncope and a family history of unexplained sudden death. No QT-prolonging medication is reported.',diagnosisId:'long-qt',diagnosis:'Prolonged QT / suspected congenital long QT syndrome',ddxCorrect:'drug-induced-qt',ddxList:['Drug-induced QT prolongation','Electrolyte disturbance (low Kâپ؛, Mg²âپ؛ or Ca²âپ؛)','Acquired myocardial or neurological causes'],reason:'QT is prolonged relative to the RR interval and the corrected QT remains markedly prolonged. The history raises concern for congenital long QT syndrome, but diagnosis requires clinical evaluation, repeat ECGs and exclusion of acquired causes.',findings:'Heart rate about 60 bpm · QT approximately 520 ms · QTc markedly prolonged.',values:{hr:60,rrMs:1000,prMs:160,qrsMs:90,qtMs:520},pPresent:true,leadChanges:{II:{tWidth:1.65},V5:{tWidth:1.7},V6:{tWidth:1.65}},includeQTc:true},
    {id:'inferior-stemi',ageGroup:'adult',category:'abnormal',patient:'58-year-old adult with acute central chest pressure, diaphoresis and nausea. Symptoms began 45 minutes ago.',diagnosisId:'inferior-stemi',diagnosis:'Acute inferior STEMI pattern',ddxCorrect:'acute-pericarditis',ddxList:['Acute pericarditis','Benign early repolarisation','Old inferior infarction with persistent ST change'],reason:'ST elevation is present in contiguous inferior leads II, III and aVF with reciprocal ST depression in I and aVL. In a patient with acute ischaemic symptoms this is a time-critical pattern requiring urgent emergency management; ECG alone does not establish coronary anatomy.',findings:'ST elevation II (+1.5 mm), III (+2 mm), aVF (+1.5 mm) · reciprocal depression I/aVL · acute chest-pain context.',values:{hr:90,rrMs:670,prMs:160,qrsMs:90,qtMs:380},stMeasurements:{II:1.5,III:2,aVF:1.5,I:-1,aVL:-1.2},pPresent:true,leadChanges:{II:{st:.20,t:.38},III:{st:.25,t:.42},aVF:{st:.20,t:.38},I:{st:-.12},aVL:{st:-.15}}},
    {id:'pericarditis',ageGroup:'adult',category:'abnormal',patient:'26-year-old adult with sharp pleuritic chest pain that improves when sitting forward, following a recent viral illness.',diagnosisId:'pericarditis',diagnosis:'Acute pericarditis pattern',ddxCorrect:'inferior-stemi',ddxList:['Acute coronary occlusion / STEMI','Early repolarisation','Myopericarditis'],reason:'Widespread concave ST elevation with PR depression supports acute pericarditis. Reciprocal ST depression is usually limited to aVR (and sometimes V1), unlike a territorial infarction. The ECG must be interpreted with symptoms, examination and troponin.',findings:'Widespread concave ST elevation · PR depression in multiple leads · reciprocal ST/PR changes in aVR.',morphology:'pericarditis',values:{hr:100,rrMs:600,prMs:150,qrsMs:90,qtMs:360},stMeasurements:{II:1.2,aVR:-1},prMeasurements:{II:-.5,aVR:.5},pPresent:true,leadChanges:{I:{st:.12,prDep:-.10},II:{st:.14,prDep:-.11},III:{st:.10,prDep:-.09},aVL:{st:.10,prDep:-.09},aVF:{st:.11,prDep:-.10},V2:{st:.12,prDep:-.10},V3:{st:.14,prDep:-.11},V4:{st:.14,prDep:-.11},V5:{st:.12,prDep:-.10},V6:{st:.11,prDep:-.10},aVR:{st:-.12,prDep:.10},V1:{st:-.05,prDep:.06}}},
    {id:'brugada',ageGroup:'adult',category:'abnormal',morphology:'brugada',patient:'34-year-old adult with nocturnal syncope and a family history of sudden unexplained death. The ECG shows a right-precordial pattern.',diagnosisId:'brugada',diagnosis:'Brugada type 1 ECG pattern',ddxCorrect:'rbbb',ddxList:['Right bundle branch block','Other causes of right-precordial ST elevation','Electrolyte or drug-related Brugada phenocopy'],reason:'A coved type 1 ST elevation pattern in V1–V2 followed by T-wave inversion is concerning for a Brugada pattern. The ECG pattern must be distinguished from phenocopies and assessed with clinical/family history; it is not diagnosed from one measurement alone.',findings:'Coved ST elevation in V1–V2 with descending ST segment and inverted T wave.',values:{hr:68,rrMs:880,prMs:170,qrsMs:110,qtMs:410},stMeasurements:{V1:2.5,V2:2.2},pPresent:true,leadChanges:{V1:{st:.25,coved:true,t:-.22},V2:{st:.22,coved:true,t:-.20},V3:{st:.08,t:-.08}}},
    {id:'sinus-tach-fever',ageGroup:'adult',category:'abnormal',patient:'32-year-old adult with temperature 39.2°C, dehydration and a regular fast pulse. The P waves have sinus morphology.',diagnosisId:'sinus-tachycardia',diagnosis:'Sinus tachycardia associated with febrile illness',ddxCorrect:'svt',ddxList:['Paroxysmal supraventricular tachycardia','Atrial flutter with 2:1 conduction','Sinus tachycardia due to pain, dehydration, sepsis or other physiological stress'],reason:'A regular tachycardia with a sinus P wave before every QRS and a narrow QRS supports sinus tachycardia. The ECG identifies the rhythm, while fever and dehydration are clinical context rather than ECG diagnoses.',findings:'Sinus rate about 130 bpm · normal P-QRS relationship · narrow QRS · fever and dehydration in the vignette.',values:{hr:130,rrMs:460,prMs:140,qrsMs:85,qtMs:320},pPresent:true,leadChanges:{}},
    {id:'svt',ageGroup:'adult',category:'abnormal',patient:'23-year-old adult with sudden-onset, sudden-offset palpitations. Regular narrow-complex tachycardia is recorded.',diagnosisId:'svt',diagnosis:'Paroxysmal supraventricular tachycardia (PSVT pattern)',ddxCorrect:'sinus-tachycardia',ddxList:['Sinus tachycardia','Atrial flutter with 2:1 AV conduction','Atrial tachycardia'],reason:'A very regular narrow-complex tachycardia with abrupt onset/offset and no clearly preceding sinus P waves supports PSVT. Further rhythm detail is needed to distinguish AVNRT, AVRT and atrial tachycardia.',findings:'Regular narrow-complex tachycardia about 190–200 bpm · P waves not clearly preceding QRS.',skipQT:true,values:{hr:200,rrMs:300,prMs:null,qrsMs:80,qtMs:260},pPresent:false,retrogradeP:true,leadChanges:{}},

    {id:'paed-normal-10y',ageGroup:'paediatric',ageId:'tenyears',ageLabel:'10 years',category:'normal',patient:'10-year-old child, asymptomatic, attending a sports assessment. Age-specific intervals and axis are used.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm for age',ddxCorrect:'sinus-arrhythmia',ddxList:['Respiratory sinus arrhythmia','Atrial ectopy','Pre-excitation'],reason:'The rate is appropriate for age and the PR interval is within the expected range for an older child at this heart rate. QRS is narrow and the axis is age-appropriate. Always use paediatric age-specific reference values.',findings:'Rate 92 bpm · PR 140 ms · QRS 80 ms · axis approximately +60°.',values:{hr:92,rrMs:650,prMs:140,qrsMs:80,qtMs:340},pPresent:true,leadChanges:{}},
    {id:'paed-normal-infant',ageGroup:'paediatric',ageId:'sixmonths',ageLabel:'6 months',category:'normal',patient:'6-month-old infant, well and alert, with a normal cardiovascular examination. Interpret using infant reference ranges.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm for an infant',ddxCorrect:'sinus-arrhythmia',ddxList:['Respiratory sinus arrhythmia','Atrial ectopy','SVT (if the rate becomes fixed and very rapid)'],reason:'The heart rate is appropriate for this age and the PR interval is within an infant reference range. The rightward QRS axis and right ventricular dominance can be normal in infancy; do not apply adult axis limits.',findings:'Rate about 140 bpm · PR 110 ms · QRS 70 ms · rightward axis appropriate for infancy.',values:{hr:140,rrMs:430,prMs:110,qrsMs:70,qtMs:280},pPresent:true,axisDegrees:80,leadChanges:{V1:{r:.62,s:-.30,t:.08},V2:{r:.72,s:-.22,t:.12}}},
    {id:'paed-svt',ageGroup:'paediatric',ageId:'tenyears',ageLabel:'8 years',category:'abnormal',patient:'8-year-old child with sudden palpitations and dizziness. Regular narrow-complex tachycardia at approximately 220 bpm.',diagnosisId:'svt',diagnosis:'Paroxysmal supraventricular tachycardia in a child',ddxCorrect:'sinus-tachycardia',ddxList:['Sinus tachycardia (fever, dehydration, pain)','Atrial flutter','Atrial tachycardia'],reason:'A very rapid, fixed, regular narrow-complex rhythm with no clearly visible sinus P before each QRS is strongly suggestive of SVT. In children, compare rate with age and clinical condition; do not use adult thresholds.',findings:'Regular rate about 220 bpm · narrow QRS approximately 80 ms · P waves not clearly visible before QRS.',skipQT:true,values:{hr:220,rrMs:270,prMs:null,qrsMs:80,qtMs:220},pPresent:false,leadChanges:{}},
    {id:'paed-wpw',ageGroup:'paediatric',ageId:'tenyears',ageLabel:'12 years',category:'abnormal',patient:'12-year-old child with recurrent episodes of palpitations. Resting ECG shows ventricular pre-excitation.',diagnosisId:'wpw',diagnosis:'Wolff–Parkinson–White pattern in a child',ddxCorrect:'short-pr-pre-excitation',ddxList:['Other causes of short PR interval','Ventricular ectopy / fusion','Nonspecific intraventricular conduction delay'],reason:'Short PR, delta wave and widened QRS indicate a manifest accessory pathway pattern. Symptoms and risk assessment require paediatric cardiology evaluation.',findings:'PR approximately 90 ms · delta wave · QRS approximately 120 ms.',values:{hr:88,rrMs:680,prMs:90,qrsMs:120,qtMs:360},pPresent:true,morphology:'wpw',leadChanges:{I:{delta:.12},II:{delta:.13},V2:{delta:.17},V3:{delta:.15},V4:{delta:.12}}},
    {id:'paed-long-qt',ageGroup:'paediatric',ageId:'fourteen',ageLabel:'15 years',category:'abnormal',patient:'15-year-old adolescent with exertional syncope and a family history of sudden unexplained death.',diagnosisId:'long-qt',diagnosis:'Prolonged QT / suspected congenital long QT syndrome',ddxCorrect:'electrolyte-qt',ddxList:['Drug-induced QT prolongation','Electrolyte disturbance (low Kâپ؛, Mg²âپ؛ or Ca²âپ؛)','Acquired myocardial or neurological causes'],reason:'QTc is markedly prolonged after correction for heart rate. The exertional syncope and family history are red flags. Paediatric QT interpretation and evaluation should be age-appropriate and specialist-led.',findings:'QT approximately 500 ms with prolonged QTc · clinical red flags in the vignette.',values:{hr:75,rrMs:800,prMs:150,qrsMs:90,qtMs:500},pPresent:true,leadChanges:{II:{tWidth:1.55},V5:{tWidth:1.60},V6:{tWidth:1.55}},includeQTc:true},

    {id:'paed-normal-newborn',ageGroup:'paediatric',ageId:'newborn',ageLabel:'2 days / Newborn',category:'normal',patient:'2-day-old term newborn, clinically well after an uncomplicated delivery. The ECG shows the expected early postnatal right-sided dominance.',diagnosisId:'normal-sinus',diagnosis:'Normal neonatal sinus rhythm with age-appropriate right ventricular dominance',ddxCorrect:'sinus-arrhythmia',ddxList:['Neonatal sinus tachycardia','Supraventricular ectopy','Right ventricular hypertrophy beyond expected neonatal limits'],reason:'The rate, short PR and narrow QRS are appropriate for a newborn. A rightward axis and dominant right-precordial forces are expected during the neonatal transition; do not apply adult axis or voltage thresholds.',findings:'Sinus rate 150 bpm · PR 90 ms · QRS 60 ms · axis about +130° · dominant R in V1 with an age-appropriate right-precordial pattern.',values:{hr:150,rrMs:400,prMs:90,qrsMs:60,qtMs:260},pPresent:true,axisDegrees:130,leadChanges:{V1:{r:.92,s:-.18,t:.10},V2:{r:.75,s:-.24,t:.12},V6:{r:.38,s:-.30,t:.18}}},
    {id:'paed-normal-1month',ageGroup:'paediatric',ageId:'oneToThreeMonths',ageLabel:'1 month',category:'normal',patient:'1-month-old infant seen for a routine review; feeding well, normal perfusion and no cardiac symptoms.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm for age',ddxCorrect:'sinus-arrhythmia',ddxList:['Respiratory sinus arrhythmia','Atrial ectopy','SVT if the rate becomes fixed and markedly faster'],reason:'The rate and short conduction intervals are within expected early-infant ranges. Rightward axis and right ventricular dominance may still be physiological at this age.',findings:'Rate 145 bpm · PR 100 ms · QRS 60 ms · axis approximately +120°.',values:{hr:145,rrMs:414,prMs:100,qrsMs:60,qtMs:270},pPresent:true,axisDegrees:120,leadChanges:{V1:{r:.82,s:-.22,t:.12},V2:{r:.72,s:-.26,t:.12},V6:{r:.42,s:-.28,t:.16}}},
    {id:'paed-normal-3months',ageGroup:'paediatric',ageId:'oneToThreeMonths',ageLabel:'3 months',category:'normal',patient:'3-month-old infant with a normal cardiovascular examination and a gently variable pulse with breathing.',diagnosisId:'sinus-arrhythmia',diagnosis:'Respiratory sinus arrhythmia in an infant',ddxCorrect:'atrial-ectopy',ddxList:['Frequent atrial ectopic beats','Atrial tachycardia','Sinus-node dysfunction'],reason:'The gradual cyclical variation in RR intervals with preserved sinus P waves and 1:1 conduction supports respiratory sinus arrhythmia. Rate and axis must be interpreted using infant values.',findings:'Sinus P waves before each QRS · gradual RR variation · narrow QRS · axis appropriate for an infant.',rateMethod:'count10',values:{hr:133,rrMs:450,rrPatternMs:[420,440,460,480,460,440,420,480],prMs:105,qrsMs:65,qtMs:280},pPresent:true,axisDegrees:95,leadChanges:{V1:{r:.72,s:-.25,t:.10},V2:{r:.68,s:-.28,t:.12}}},
    {id:'paed-normal-1year',ageGroup:'paediatric',ageId:'oneyear',ageLabel:'1 year',category:'normal',patient:'1-year-old toddler attending a routine health check; active, well perfused and asymptomatic.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm for a 1-year-old child',ddxCorrect:'sinus-arrhythmia',ddxList:['Respiratory sinus arrhythmia','Atrial ectopy','Sinus tachycardia due to distress'],reason:'The heart rate, PR and QRS durations are appropriate for a 1-year-old. Some right-precordial dominance may persist; axis and voltage should be compared with age-specific limits.',findings:'Rate 125 bpm · PR 120 ms · QRS 70 ms · axis approximately +80°.',values:{hr:125,rrMs:480,prMs:120,qrsMs:70,qtMs:300},pPresent:true,axisDegrees:80,leadChanges:{V1:{r:.65,s:-.30,t:.08},V2:{r:.62,s:-.30,t:.12},V6:{r:.52,s:-.22,t:.20}}},
    {id:'paed-normal-2years',ageGroup:'paediatric',ageId:'twoyears',ageLabel:'2 years',category:'normal',patient:'2-year-old child referred for an innocent murmur; no exercise limitation, normal growth and normal examination apart from the murmur.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm for age',ddxCorrect:'sinus-arrhythmia',ddxList:['Respiratory sinus arrhythmia','Atrial ectopy','Ventricular hypertrophy if age limits are exceeded'],reason:'Rate 115 bpm and the stated intervals are compatible with a well toddler. The QRS axis remains more rightward than the usual adult axis range and must be judged against age norms.',findings:'Rate 115 bpm · PR 120 ms · QRS 70 ms · axis approximately +70°.',values:{hr:115,rrMs:522,prMs:120,qrsMs:70,qtMs:320},pPresent:true,axisDegrees:70,leadChanges:{V1:{r:.55,s:-.32,t:.04},V2:{r:.62,s:-.30,t:.12},V6:{r:.58,s:-.20,t:.22}}},
    {id:'paed-normal-4years',ageGroup:'paediatric',ageId:'fouryears',ageLabel:'4 years',category:'normal',patient:'4-year-old child undergoing an ECG before a planned non-cardiac procedure; asymptomatic with a normal cardiovascular examination.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm for age',ddxCorrect:'early-repolarisation',ddxList:['Benign early repolarisation variant','Respiratory sinus arrhythmia','Atrial ectopy'],reason:'Rate and conduction intervals are age-appropriate. The frontal axis has moved toward the typical childhood range. No regional ST-T abnormality or pathological Q-wave pattern is present.',findings:'Rate 108 bpm · PR 130 ms · QRS 75 ms · QT 330 ms · axis approximately +60°.',values:{hr:108,rrMs:556,prMs:130,qrsMs:75,qtMs:330},pPresent:true,axisDegrees:60,leadChanges:{V1:{r:.42,s:-.38,t:.02},V2:{r:.55,s:-.34,t:.12},V6:{r:.68,s:-.12,t:.24}}},
    {id:'paed-normal-7years',ageGroup:'paediatric',ageId:'sixyears',ageLabel:'7 years',category:'normal',patient:'7-year-old school-age child with brief non-exertional chest discomfort, normal examination and no red-flag history.',diagnosisId:'normal-sinus',diagnosis:'Normal sinus rhythm with a juvenile T-wave pattern',ddxCorrect:'sinus-arrhythmia',ddxList:['Myocardial ischaemia (unlikely in this context)','Right ventricular strain','Respiratory sinus arrhythmia'],reason:'The rate, axis and conduction intervals are appropriate for age. T-wave inversion confined to the right precordial leads can be a normal juvenile pattern in children; assess its distribution and clinical context rather than applying adult criteria.',findings:'Rate 95 bpm · PR 140 ms · QRS 75 ms · axis +60° · T-wave inversion in V1–V3 with upright lateral T waves.',values:{hr:95,rrMs:632,prMs:140,qrsMs:75,qtMs:360},pPresent:true,axisDegrees:60,leadChanges:{V1:{r:.34,s:-.50,t:-.16},V2:{r:.56,s:-.34,t:-.14},V3:{r:.78,s:-.18,t:-.08},V4:{r:.95,s:-.10,t:.18},V5:{r:.98,s:-.08,t:.24},V6:{r:.82,s:-.06,t:.22}}},
    {id:'paed-normal-14years',ageGroup:'paediatric',ageId:'fourteen',ageLabel:'14 years',category:'normal',patient:'14-year-old adolescent athlete attending a baseline sports assessment; no exertional syncope, chest pain or family history of sudden death.',diagnosisId:'normal-sinus',diagnosis:'Normal adolescent sinus rhythm',ddxCorrect:'early-repolarisation',ddxList:['Benign early repolarisation variant','Pathological hypertrophy if voltage and repolarisation criteria coexist','Atrial ectopy'],reason:'By adolescence many ECG measurements approach adult values, but the patient is still assessed with age and sex-appropriate criteria. Mild early repolarisation can be a normal finding in an asymptomatic athlete.',findings:'Rate 85 bpm · PR 150 ms · QRS 85 ms · QT 380 ms · axis approximately +55°.',values:{hr:85,rrMs:706,prMs:150,qrsMs:85,qtMs:380},pPresent:true,axisDegrees:55,leadChanges:{V2:{st:.07,concave:true,jNotch:.025,t:.22},V3:{st:.09,concave:true,jNotch:.03,t:.28},V4:{st:.07,concave:true,jNotch:.025,t:.29}}},
    {id:'paed-svt-infant',ageGroup:'paediatric',ageId:'sixmonths',ageLabel:'4 months',category:'abnormal',patient:'4-month-old infant with sudden-onset pallor, feeding difficulty and a persistently very rapid regular pulse. The child is assessed urgently.',diagnosisId:'svt',diagnosis:'Paroxysmal supraventricular tachycardia in an infant',ddxCorrect:'sinus-tachycardia',ddxList:['Sinus tachycardia due to fever or dehydration','Atrial tachycardia','Atrial flutter'],reason:'A fixed, very rapid narrow-complex rhythm with no clearly preceding sinus P waves is concerning for SVT. In infants, rate thresholds are substantially higher than adult thresholds; assess haemodynamic status immediately.',findings:'Regular narrow-complex tachycardia about 220 bpm · RR approximately 273 ms · QRS 70 ms · P waves not clearly visible before QRS.',skipQT:true,values:{hr:220,rrMs:273,prMs:null,qrsMs:70,qtMs:220},pPresent:false,leadChanges:{}},
    {id:'paed-sinus-tachy-fever',ageGroup:'paediatric',ageId:'fouryears',ageLabel:'5 years',category:'abnormal',patient:'5-year-old child with fever, reduced oral intake and mild dehydration; pulse remains 170 bpm after settling.',diagnosisId:'sinus-tachycardia',diagnosis:'Sinus tachycardia associated with febrile illness',ddxCorrect:'svt',ddxList:['Paroxysmal supraventricular tachycardia','Atrial flutter','Sinus tachycardia due to pain, fever or dehydration'],reason:'Sinus P waves precede each QRS with a stable PR and narrow QRS. The rate is above the expected range for a calm 5-year-old, but fever and dehydration provide a physiological trigger. A gradual onset and rate variability favour sinus tachycardia over SVT.',findings:'Sinus rate approximately 170 bpm · PR 110 ms · QRS 75 ms · narrow complexes with visible sinus P waves.',values:{hr:170,rrMs:353,prMs:110,qrsMs:75,qtMs:300},pPresent:true,leadChanges:{}},
    {id:'paed-sinus-brady',ageGroup:'paediatric',ageId:'tenyears',ageLabel:'9 years',category:'abnormal',patient:'9-year-old child with recurrent dizziness and exercise intolerance; resting pulse is 48 bpm and the child is not an endurance athlete.',diagnosisId:'sinus-bradycardia',diagnosis:'Symptomatic sinus bradycardia requiring clinical evaluation',ddxCorrect:'sinus-node-dysfunction',ddxList:['Physiological bradycardia in a trained athlete','Medication-related bradycardia','High-grade AV block'],reason:'Sinus P waves precede each QRS with a stable PR, but the rate is unusually slow for the age and symptoms are present. Correlate with medications, sleep, vagal tone, systemic illness and sinus-node function; an ECG alone does not establish the cause.',findings:'Sinus rate 48 bpm · RR approximately 1250 ms · PR 160 ms · narrow QRS.',values:{hr:48,rrMs:1250,prMs:160,qrsMs:85,qtMs:480},pPresent:true,leadChanges:{}},
    {id:'paed-first-degree-av',ageGroup:'paediatric',ageId:'tenyears',ageLabel:'11 years',category:'abnormal',patient:'11-year-old child referred after an ECG showed a prolonged PR interval; no syncope, exercise limitation or medication known to slow AV conduction.',diagnosisId:'first-degree-av',diagnosis:'First-degree atrioventricular block in a child',ddxCorrect:'drug-av-delay',ddxList:['Vagally mediated AV nodal delay','Medication-related AV nodal slowing','Myocarditis or structural conduction disease'],reason:'The PR interval is 210 ms, above the age- and rate-appropriate upper reference for this child, while every P wave conducts to a narrow QRS. Confirm the measurement and review symptoms, medications and prior ECGs.',findings:'PR approximately 210 ms · 1:1 AV conduction · QRS 85 ms · rate about 80 bpm.',values:{hr:80,rrMs:750,prMs:210,qrsMs:85,qtMs:400},pPresent:true,leadChanges:{}},
    {id:'paed-complete-av-block',ageGroup:'paediatric',ageId:'newborn',ageLabel:'2 weeks',category:'abnormal',patient:'2-week-old infant with persistent bradycardia detected on examination. Maternal history includes autoimmune disease; the infant is referred for urgent paediatric cardiology assessment.',diagnosisId:'complete-av-block',diagnosis:'Congenital complete atrioventricular block',ddxCorrect:'av-dissociation',ddxList:['High-grade second-degree AV block','Sinus bradycardia','Junctional escape rhythm'],reason:'Atrial depolarisations and ventricular escape complexes occur independently with no fixed PR relationship. A slow ventricular escape rhythm in a neonate is clinically significant and requires specialist assessment; confirm congenital and reversible causes.',findings:'Atrial rate about 140 bpm · ventricular escape rate about 55 bpm · AV dissociation · escape QRS about 90 ms.',rateMethod:'block',atrialRate:140,values:{hr:55,rrMs:1090,prMs:null,qrsMs:90,qtMs:500},pPresent:false,pIndependent:true,pRateBpm:140,leadChanges:{}},
    {id:'paed-rbbb-postop',ageGroup:'paediatric',ageId:'tenyears',ageLabel:'8 years',category:'abnormal',patient:'8-year-old child with repaired congenital heart disease, now attending follow-up. The ECG shows a broad QRS and a right-precordial terminal R-prime.',diagnosisId:'rbbb',diagnosis:'Right bundle branch block pattern after congenital heart surgery',ddxCorrect:'rv-conduction-delay',ddxList:['Expected postoperative conduction change','Right ventricular enlargement','Nonspecific intraventricular conduction delay'],reason:'A broad QRS with an rSR-prime pattern in V1 and a broad terminal S in I/V6 supports RBBB. Compare with the postoperative baseline and assess QRS duration and ventricular function in the clinical context.',findings:'QRS approximately 130 ms · terminal R-prime in V1/V2 · broad terminal S in I and V6.',values:{hr:90,rrMs:667,prMs:150,qrsMs:130,qtMs:400},pPresent:true,morphology:'rbbb',leadChanges:{V1:{rPrime:.45,t:-.10},V2:{rPrime:.35,t:-.12},I:{sTail:-.28},V6:{sTail:-.28}}},
    {id:'paed-rvh-tof',ageGroup:'paediatric',ageId:'twoyears',ageLabel:'3 years',category:'abnormal',patient:'3-year-old child with unrepaired Tetralogy of Fallot reviewed before planned intervention. The tracing shows right ventricular dominance beyond the expected age pattern.',diagnosisId:'right-ventricular-hypertrophy',diagnosis:'Right ventricular hypertrophy pattern in Tetralogy of Fallot',ddxCorrect:'pulmonary-stenosis',ddxList:['Pulmonary stenosis with right ventricular pressure load','Expected early-childhood right ventricular dominance','Right bundle branch block'],reason:'Marked right-axis deviation with tall R waves in V1 and deep S waves in V6 supports RVH when the pattern exceeds age-specific limits and matches the known congenital lesion. Do not diagnose RVH from one isolated voltage criterion.',findings:'Axis approximately +145° · tall R in V1 · deep S in V6 · QRS about 110 ms.',values:{hr:115,rrMs:522,prMs:120,qrsMs:110,qtMs:330},pPresent:true,axisDegrees:145,leadChanges:{V1:{r:1.05,s:-.10,t:.14},V2:{r:.90,s:-.18,t:.16},V5:{r:.42,s:-.52,t:-.12},V6:{r:.28,s:-.62,t:-.12}}},
    {id:'paed-lvh-hcm',ageGroup:'paediatric',ageId:'fourteen',ageLabel:'15 years',category:'abnormal',patient:'15-year-old adolescent with exertional presyncope and a first-degree family history of hypertrophic cardiomyopathy. The ECG has high lateral voltages and repolarisation changes.',diagnosisId:'left-ventricular-hypertrophy',diagnosis:'Left ventricular hypertrophy pattern suspicious for hypertrophic cardiomyopathy',ddxCorrect:'athlete-heart',ddxList:['Physiological athletic remodelling','Hypertensive left ventricular hypertrophy','Other cardiomyopathy'],reason:'High QRS voltages with lateral ST depression and T-wave inversion raise concern for pathological LVH in this clinical context. Voltage alone is insufficient; symptoms and family history warrant echocardiography and specialist assessment.',findings:'High R-wave voltages in I/aVL/V5–V6 · lateral ST depression and T-wave inversion · QRS about 115 ms.',values:{hr:72,rrMs:833,prMs:170,qrsMs:115,qtMs:420},pPresent:true,axisDegrees:45,leadChanges:{I:{r:1.15,st:-.09,t:-.18},aVL:{r:1.20,st:-.11,t:-.22},V5:{r:1.25,st:-.12,t:-.24},V6:{r:1.05,st:-.10,t:-.20}}},
    {id:'paed-pericarditis',ageGroup:'paediatric',ageId:'fourteen',ageLabel:'14 years',category:'abnormal',patient:'14-year-old adolescent with sharp pleuritic chest pain, recent viral illness and pain that improves when sitting forward.',diagnosisId:'pericarditis',diagnosis:'Acute pericarditis pattern in an adolescent',ddxCorrect:'myopericarditis',ddxList:['Myopericarditis','Early repolarisation','Acute coronary or inflammatory myocardial injury'],reason:'Widespread concave ST elevation with PR-segment depression supports pericarditis in the clinical setting. Consider myocarditis overlap, troponin and echocardiography; symptoms and haemodynamic status guide urgency.',findings:'Diffuse concave ST elevation in multiple limb and chest leads · PR depression · no single territorial reciprocal pattern.',morphology:'pericarditis',values:{hr:110,rrMs:545,prMs:140,qrsMs:80,qtMs:360},stMeasurements:{I:1.0,II:1.2,aVL:.8,aVF:1.0,V3:1.1,V4:1.2,V5:1.0},prMeasurements:{II:-.5,aVR:.5},pPresent:true,axisDegrees:55,leadChanges:{I:{st:.10,prDep:-.10},II:{st:.12,prDep:-.11},aVL:{st:.08,prDep:-.08},aVF:{st:.10,prDep:-.10},V3:{st:.11,prDep:-.10},V4:{st:.12,prDep:-.11},V5:{st:.10,prDep:-.10},aVR:{st:-.10,prDep:.10}}},
    {id:'paed-hyperkalaemia',ageGroup:'paediatric',ageId:'fouryears',ageLabel:'4 years',category:'abnormal',patient:'4-year-old child with acute kidney injury and weakness after significant dehydration. Serum potassium is 6.7 mmol/L.',diagnosisId:'hyperkalaemia',diagnosis:'Hyperkalaemia-related ECG changes in a child',ddxCorrect:'drug-effect',ddxList:['Drug-related conduction slowing','Other electrolyte disturbance','Myocardial or conduction disease'],reason:'Tall narrow-based peaked T waves with PR prolongation and QRS widening can occur in hyperkalaemia. ECG changes are variable and do not reliably stage potassium concentration; this is an emergency requiring immediate clinical assessment and biochemical confirmation.',findings:'Peaked T waves · PR about 180 ms · QRS about 110 ms · potassium 6.7 mmol/L in the vignette.',values:{hr:80,rrMs:750,prMs:180,qrsMs:110,qtMs:390},pPresent:true,leadChanges:{I:{p:.04,t:.46,tWidth:.55},II:{p:.05,t:.62,tWidth:.5},V2:{p:.03,t:.70,tWidth:.5},V3:{p:.04,t:.68,tWidth:.5},V4:{p:.04,t:.60,tWidth:.55},V5:{p:.04,t:.52,tWidth:.6}}},
    {id:'paed-vt',ageGroup:'paediatric',ageId:'tenyears',ageLabel:'9 years',category:'abnormal',patient:'9-year-old child with abrupt palpitations, pallor and syncope. ECG records a regular broad-complex tachycardia; the child is treated as unstable until assessed.',diagnosisId:'ventricular-tachycardia',diagnosis:'Monomorphic ventricular tachycardia until proven otherwise',ddxCorrect:'svt-with-aberrancy',ddxList:['Supraventricular tachycardia with aberrant conduction','Pre-excited tachycardia','Ventricular paced rhythm'],reason:'A regular broad-complex tachycardia in a child with syncope must be treated as VT until proven otherwise. The clinical state takes priority; specialist review and a full rhythm assessment are essential.',findings:'Regular broad-complex tachycardia about 190 bpm · QRS approximately 150 ms · P waves not clearly related to QRS.',skipQT:true,values:{hr:190,rrMs:316,prMs:null,qrsMs:150,qtMs:240},pPresent:false,leadChanges:{V1:{r:.78,s:-.52},V2:{r:.85,s:-.46},V5:{r:.82,s:-.42},V6:{r:.72,s:-.38}}}

  ];

  window.MEDARA_ECG_MEASUREMENT_CASE_COUNTS = Object.freeze({
    adult:CLINICAL_CASES.filter(item=>item.ageGroup==='adult').length,
    paediatric:CLINICAL_CASES.filter(item=>item.ageGroup==='paediatric').length,
    normal:Object.freeze({adult:CLINICAL_CASES.filter(item=>item.ageGroup==='adult'&&item.category==='normal').length,paediatric:CLINICAL_CASES.filter(item=>item.ageGroup==='paediatric'&&item.category==='normal').length}),
    abnormal:Object.freeze({adult:CLINICAL_CASES.filter(item=>item.ageGroup==='adult'&&item.category==='abnormal').length,paediatric:CLINICAL_CASES.filter(item=>item.ageGroup==='paediatric'&&item.category==='abnormal').length})
  });

  // Share the complete 43-case bank with Adaptive Cases and Report Trainer; all existing case IDs and fields remain stable.
  const SHARED_ECG_CASES = CLINICAL_CASES;
  window.MEDARA_ECG_CLINICAL_CASES = Object.freeze(SHARED_ECG_CASES.map(({id,ageGroup,ageId,ageLabel,category,patient,diagnosis,reason,findings,ddxList,values,axisDegrees}) => Object.freeze({
    id, ageGroup, ageId, ageLabel, category, patient, diagnosis, reason, findings, axisDegrees,
    values: Object.freeze({...values}),
    ddxList: Object.freeze([...(ddxList || [])])
  })));

  const CASE_DDX_OPTIONS = {
    'sinus-arrhythmia':['sinus-arrhythmia','Respiratory sinus arrhythmia'],
    'atrial-ectopy':['atrial-ectopy','Frequent atrial ectopic beats'],
    'early-repolarisation':['early-repolarisation','Benign early repolarisation variant'],
    'pathological-brady':['pathological-brady','Pathological sinus-node dysfunction'],
    'drug-av-delay':['drug-av-delay','Medication-related AV nodal slowing'],
    'av-dissociation':['av-dissociation','AV dissociation from another mechanism'],
    'rv-conduction-delay':['rv-conduction-delay','Right ventricular conduction delay / right ventricular hypertrophy'],
    'ventricular-pacing':['ventricular-pacing','Ventricular-paced rhythm'],
    'short-pr-pre-excitation':['short-pr-pre-excitation','Other causes of short PR interval'],
    'digoxin-effect':['digoxin-effect','Digoxin effect (especially scooped ST depression)'],
    'drug-induced-qt':['drug-induced-qt','Drug-induced QT prolongation'],
    'acute-pericarditis':['acute-pericarditis','Acute pericarditis'],
    'inferior-stemi':['inferior-stemi','Acute inferior STEMI'],
    'rbbb':['rbbb','Right bundle branch block'],
    'svt':['svt','Paroxysmal supraventricular tachycardia'],
    'sinus-tachycardia':['sinus-tachycardia','Sinus tachycardia'],
    'atrial-flutter':['atrial-flutter','Atrial flutter with variable AV block'],
    'electrolyte-qt':['electrolyte-qt','Electrolyte disturbance (low Kâپ؛, Mg²âپ؛ or Ca²âپ؛)']
  };

  let trainingMode='skills',selectedTrainingMode='skills',challengeNumber=0,lastClinicalCaseId=null,clinicalDeck=[],clinicalDeckKey='',challenge=null,checkedCount=0,accurateCount=0,solutionShown=false,calipersVisible=false,paperImmersiveActive=false;
  const measurementModeStates={skills:null,normal:null,abnormal:null,mixed:null};

  let cursor={a:0,b:0},axis='x',dragging=null;

  const randInt=(min,max)=>Math.floor(Math.random()*(max-min+1))+min;
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  const fmt=value=>Number.isInteger(value)?String(value):Number(value).toFixed(1);
  const near=(a,b,tolerance)=>Number.isFinite(a)&&Math.abs(a-b)<=tolerance;
  const smallMs=speed=>1000/speed;
  const getTask=()=>TASKS[$('#measurement-task').value]||TASKS['pr-interval'];
  const currentLead=()=>$('#measurement-lead').value||'II';
  const taskScopeSelections=new Map();
  let measurementContentScope=document.documentElement.dataset.ecgScope||'all';
  function applyMeasurementTaskScope(scope=measurementContentScope){
    const select=$('#measurement-task');if(!select)return;
    if(select.value&&!select.selectedOptions[0]?.hidden)taskScopeSelections.set(measurementContentScope,select.value);
    const options=[...select.querySelectorAll('option')];
    options.forEach(option=>{
      if(option.dataset.scopeBaseHidden===undefined)option.dataset.scopeBaseHidden=String(option.hidden);
      const tier=option.dataset.contentTier||option.parentElement?.dataset.contentTier||'college';
      option.hidden=option.dataset.scopeBaseHidden==='true'||!isContentVisible({contentTier:tier},scope);
    });
    const saved=taskScopeSelections.get(scope);
    if(saved&&options.some(option=>option.value===saved&&!option.hidden))select.value=saved;
    if(select.selectedOptions[0]?.hidden){
      const firstVisible=options.find(option=>!option.hidden);
      if(firstVisible)select.value=firstVisible.value;
    }
    measurementContentScope=scope;
  }
  $('#measurement-task').addEventListener('change',()=>taskScopeSelections.set(measurementContentScope,$('#measurement-task').value));
  applyMeasurementTaskScope();
  window.addEventListener('medara:ecg-scope-change',event=>{
    applyMeasurementTaskScope(event.detail?.scope||document.documentElement.dataset.ecgScope||'all');
  });

  function setLeadOptions(taskKey){
    const task=TASKS[taskKey]||TASKS['pr-interval'];
    const current=$('#measurement-lead').value;
    let options=LEAD_ORDER.slice();
    if(taskKey==='clinical-case')options=LEAD_ORDER.slice();
    if(taskKey==='axis')options=['I','II','aVF'];
    if(taskKey==='progression')options=['V1','V2','V3','V4','V5','V6'];
    if(taskKey==='qt-correction'||taskKey==='qt-interval')options=LEAD_GROUPS.qt;
    if(taskKey==='st-deviation')options=LEAD_GROUPS.st;
    if(taskKey==='rs-ratio')options=LEAD_GROUPS.chest;
    $('#measurement-lead').innerHTML=options.map(lead=>'<option value="'+lead+'">'+lead+'</option>').join('');
    const preferred=task.lead;
    $('#measurement-lead').value=options.includes(current)?current:preferred;
    if(!options.includes($('#measurement-lead').value))$('#measurement-lead').value=options[0];
    $('#measurement-lead').disabled=taskKey==='axis'||taskKey==='progression'||taskKey==='integrated';
  }

  function buildAxisLeads(angle){
    const result={};
    for(const lead of ['I','II','III','aVR','aVL','aVF']){
      const projection=Math.cos((angle-LEAD_AXES[lead])*Math.PI/180);
      const magnitude=Math.abs(projection);
      const positive=projection>=0;
      const r=positive?0.25+magnitude*.72:0.12+(1-magnitude)*.12;
      const s=positive?-(0.12+(1-magnitude)*.08):-(0.25+magnitude*.72);
      result[lead]={...BASE_LEADS[lead],q:-.04,r,s,t:Math.abs(BASE_LEADS[lead].t)*(positive?1:-1)*(.5+.5*magnitude)};
    }
    return result;
  }

  function makeBeat(rPeak,values,rrToNext){
    const qrsStart=rPeak-35;
    return {
      rPeak,
      pStart:values.prMs==null?null:qrsStart-values.prMs,
      qrsStart,
      qrsEnd:qrsStart+values.qrsMs,
      tEnd:qrsStart+values.qtMs,
      rrToNext
    };
  }

  function createBeats(values,key,caseDef=null){
    const beats=[];
    const rrPattern=caseDef?.rrPatternMs||caseDef?.values?.rrPatternMs;
    if(rrPattern?.length){
      let r=420,index=0;
      while(r<10000){const rr=rrPattern[index%rrPattern.length];beats.push(makeBeat(r,values,rr));r+=rr;index++;}
      return beats;
    }
    if(key==='rate-6sec'){
      const sequence=[520,720,560,840,600,760,540,700,640,820,560,740];
      let r=320,index=0;
      while(r<10000){
        const rr=sequence[index%sequence.length];
        beats.push(makeBeat(r,values,rr));
        r+=rr;index++;
      }
      return beats;
    }
    let r=420;
    while(r<10000){
      beats.push(makeBeat(r,values,values.rrMs));
      r+=values.rrMs;
    }
    return beats;
  }

  function createField(field){
    if(field.type==='calculated'){
      return '<div class="measurement-derived-output" id="'+field.id+'" data-derived-output="'+field.id+'" role="status" aria-live="polite"><span>'+field.label+'</span><strong data-derived-value></strong><small data-derived-formula></small></div>';
    }
    if(field.type==='select'){
      return '<label for="'+field.id+'">'+field.label+'<select id="'+field.id+'"><option value="" selected disabled>Select an answer</option>'+field.options.map(option=>'<option value="'+option.value+'">'+option.label+'</option>').join('')+'</select></label>';
    }
    const unit=/square/i.test(field.placeholder||'')?'small squares':'';
    return '<label class="measurement-entry-row" for="'+field.id+'"><span class="measurement-entry-label">'+field.label+'</span><span class="measurement-entry-control"><input id="'+field.id+'" type="number" min="'+(field.min??'-9999')+'" step="'+(field.step||'0.1')+'" inputmode="decimal" placeholder="0">'+(unit?'<small>'+unit+'</small>':'')+'</span></label>';
  }

  function numberField(id,label,placeholder,step='1',tolerance=.1,min='-9999'){
    return {id,label,placeholder,step,tolerance,min};
  }
  function selectField(id,label,options){
    return {id,label,type:'select',options};
  }
  const polarityOptions=[
    {value:'positive',label:'Predominantly positive'},
    {value:'negative',label:'Predominantly negative'},
    {value:'equiphasic',label:'Equiphasic / nearly equal'}
  ];
  const axisOptions=[
    {value:'normal',label:'Normal axis'},
    {value:'left',label:'Left axis deviation'},
    {value:'right',label:'Right axis deviation'},
    {value:'extreme',label:'Extreme axis'}
  ];
  const precordialOptions=['V1','V2','V3','V4','V5','V6'].map(v=>({value:v,label:v}));

  function renderExerciseFields(config){
    const requiredFields=config.fields.map(createField).join('');
    const optionalFields=config.optionalFields?.length
      ?'<details class="measurement-optional-extension"><summary>Optional extension · Fridericia comparison (not scored)</summary><p>Fridericia is supplementary; the required University of Tripoli method is Bazett. Enter a value here for self-comparison, then reveal the worked solution if needed.</p>'+config.optionalFields.map(createField).join('')+'</details>'
      :'';
    const root=$('#measurement-calculation-fields');
    root.innerHTML=requiredFields+optionalFields;
    root.querySelectorAll('input,select').forEach(input=>{
      input.addEventListener('input',()=>{input.classList.remove('is-correct','is-incorrect');challenge.submittedCalculationReview='';});
      input.addEventListener('change',()=>{input.classList.remove('is-correct','is-incorrect');challenge.submittedCalculationReview='';});
    });
  }
  function setClinicalCaseVignette(text){
    const panel=$('#measurement-case-vignette');
    const copy=$('#measurement-case-vignette-text');
    if(!panel||!copy)return;
    copy.textContent=String(text||'').trim();
    panel.hidden=!copy.textContent;
  }
  function setExercise(config){
    setClinicalCaseVignette('');
    challenge.exercise=config;
    $('#measurement-task-instruction').textContent=config.instruction;
    $('#measurement-calculation-instruction').textContent=config.hint||'Count the ECG grid yourself. Enter every requested measurement and complete the calculation before checking.';
    renderExerciseFields(config);
  }

  function buildExercise(){
    setClinicalCaseVignette('');
    const c=challenge,key=c.key,lead=c.lead,data=getLeadData(lead);
    const g=c.gain,ms=c.smallMs;
    let config={instruction:'',hint:'Count first, then calculate. Keep the units shown in each field.',fields:[],optionalFields:[],expected:{},tolerances:{},solution:''};
    config.optionalFields=config.optionalFields||[];
    const add=(id,label,placeholder,expected,tolerance=.1,step='1')=>{
      config.fields.push(numberField(id,label,placeholder,step,tolerance));
      config.expected[id]=expected;config.tolerances[id]=tolerance;
    };
    const addOptional=(id,label,placeholder,expected,tolerance=.1,step='1')=>{
      config.optionalFields.push(numberField(id,label,placeholder,step,tolerance));
      (config.optionalExpected||(config.optionalExpected={}))[id]=expected;
    };
    const addSelect=(id,label,options,expected)=>{
      config.fields.push(selectField(id,label,options));config.expected[id]=expected;config.tolerances[id]=0;
    };
    const timeFields=(squares,msValue,prompt,includeRate)=>{
      config.instruction=prompt;
      // Visual onset/offset estimates can differ by about one grid square.
      // Propagate that same tolerance into converted milliseconds and bpm.
      const squareTolerance=includeRate?SMALL_SQUARE_MEASUREMENT_TOLERANCE:0.5;
      add('measurement-square-count','Horizontal small squares counted','Whole small squares',squares,squareTolerance,'1');
      add('measurement-duration-answer','Calculated interval (ms)','e.g. 160',msValue,ms*squareTolerance,'1');
      if(includeRate){
        const expectedRate=60000/msValue;
        const lowerRate=msValue>ms*squareTolerance?60000/(msValue+ms*squareTolerance):expectedRate;
        const upperRate=msValue>ms*squareTolerance?60000/(msValue-ms*squareTolerance):expectedRate;
        const propagatedRateTolerance=Math.max(HEART_RATE_TOLERANCE_BPM,Math.abs(expectedRate-lowerRate),Math.abs(upperRate-expectedRate));
        add('measurement-rate-answer','Calculated heart rate (bpm)','e.g. 75',expectedRate,propagatedRateTolerance,'1');
      }
    };
    const voltageFields=(squares,mvValue,prompt,word)=>{
      config.instruction=prompt;
      add('measurement-square-count','Vertical small squares counted','Whole small squares',squares,SMALL_SQUARE_MEASUREMENT_TOLERANCE,'1');
      add('measurement-amplitude-mm','Deflection height (mm)','Whole millimetres',squares,SMALL_SQUARE_MEASUREMENT_TOLERANCE,'1');
      add('measurement-amplitude-answer','Calculated voltage (mV)','e.g. 1.0',mvValue,SMALL_SQUARE_MEASUREMENT_TOLERANCE/g,'0.01');
      config.hint='One vertical small square = 1 mm. Voltage = deflection height (mm) ÷ gain (mm/mV).';
    };

    if(['p-duration','pr-interval','qrs-duration','qt-interval'].includes(key)){
      const mapping={
        'p-duration':[c.values.pSquares,c.values.pMs,'Count horizontal small squares from the beginning of the P wave to its return to baseline. Convert the count into milliseconds.'],
        'pr-interval':[c.values.prSquares,c.values.prMs,'Count horizontal small squares from P-wave onset to the first QRS deflection. Convert the count into milliseconds.'],
        'qrs-duration':[c.values.qrsSquares,c.values.qrsMs,'Count horizontal small squares from the first QRS deflection to the end of the final QRS deflection (J point). Convert the count into milliseconds.'],
        'qt-interval':[c.values.qtSquares,c.values.qtMs,'Count horizontal small squares from QRS onset to the end of the T wave. The interval includes QRS, ST segment and T wave.']
      };
      timeFields(...mapping[key],false);
      config.hint='Time per small square = 1000 ÷ paper speed (mm/s). Interval (ms) = small squares × time per small square.';
      config.solution=fmt(c.values[key==='p-duration'?'pSquares':key==='pr-interval'?'prSquares':key==='qrs-duration'?'qrsSquares':'qtSquares'])+' small squares × '+ms+' ms per square = '+fmt(c.values[key==='p-duration'?'pMs':key==='pr-interval'?'prMs':key==='qrs-duration'?'qrsMs':'qtMs'])+' ms.';
    } else if(key==='rr-interval'){
      timeFields(c.values.rrSquares,c.values.rrMs,'Count the horizontal small squares between two consecutive R-wave peaks. Convert to RR in milliseconds, then calculate heart rate.',true);
      config.hint='RR (ms) = small squares × '+ms+'. Heart rate (bpm) = 60,000 ÷ RR (ms).';
      config.solution='RR = '+c.values.rrSquares+' × '+ms+' = '+c.values.rrMs+' ms. HR = 60,000 ÷ '+c.values.rrMs+' = '+fmt(60000/c.values.rrMs)+' bpm.';
    } else if(['p-amplitude','t-amplitude','r-amplitude','q-depth','s-depth'].includes(key)){
      const params=data;
      let magnitude=key==='p-amplitude'?Math.abs(params.p):key==='t-amplitude'?Math.abs(params.t):key==='r-amplitude'?Math.abs(params.r):key==='q-depth'?Math.abs(params.q):Math.abs(params.s);
      let squares=Math.max(1,Math.round(magnitude*g));
      let mv=squares/g;
      const name={ 'p-amplitude':'P-wave height','t-amplitude':'T-wave height','r-amplitude':'R-wave height','q-depth':'Q-wave depth','s-depth':'S-wave depth'}[key];
      voltageFields(squares,mv,'Count the vertical small squares from the isoelectric baseline to the '+name+'. Record the height in millimetres, then convert it to millivolts using the gain setting.',name);
      config.solution=name+' = '+squares+' small squares = '+squares+' mm. Voltage = '+squares+' ÷ '+g+' = '+fmt(mv)+' mV.';
    } else if(key==='st-deviation'){
      config.instruction='Use the TP segment as the reference baseline. Count the signed vertical displacement of the ST segment at the J point in the selected lead. Then convert mm to mV.';
      const st=c.values.stMm;
      add('measurement-st-mm','Signed ST displacement (mm)','e.g. +1 or -1',st,.25,'0.1');
      add('measurement-st-mv','Signed ST deviation (mV)','e.g. +0.10 or -0.10',st/g,.026,'0.01');
      config.hint='Above baseline = positive; below baseline = negative. ST deviation (mV) = displacement (mm) ÷ gain.';
      config.solution='ST displacement = '+fmt(st)+' mm. At '+g+' mm/mV, ST deviation = '+fmt(st)+' ÷ '+g+' = '+(st/g).toFixed(2)+' mV. A single-lead value alone does not establish a diagnosis.';
    } else if(key==='rate-300'){
      config.instruction='This is a regular rhythm at the standard paper speed of 25 mm/s. Count the large squares between two consecutive R-wave peaks, then calculate the heart rate using the 300 method.';
      add('measurement-large-count','Large squares between R waves','e.g. 4',c.values.rrLargeSquares,.1,'0.1');
      add('measurement-rate-answer','Calculated heart rate (bpm)','e.g. 75',300/c.values.rrLargeSquares,HEART_RATE_TOLERANCE_BPM,'0.1');
      config.hint='At 25 mm/s: heart rate = 300 ÷ number of large squares between consecutive R waves. Use only for a regular rhythm.';
      config.solution='HR = 300 ÷ '+c.values.rrLargeSquares+' large squares = '+fmt(300/c.values.rrLargeSquares)+' bpm.';
    } else if(key==='rate-1500'){
      config.instruction='This is a regular rhythm at 25 mm/s. Count the small squares between consecutive R-wave peaks, then calculate the heart rate using the 1500 method.';
      const expectedRate=1500/c.values.rrSquares;
      const lowerRate=1500/(c.values.rrSquares+RR_SMALL_SQUARE_TOLERANCE);
      const upperRate=1500/Math.max(1,c.values.rrSquares-RR_SMALL_SQUARE_TOLERANCE);
      const rateTolerance=Math.max(HEART_RATE_TOLERANCE_BPM,Math.abs(expectedRate-lowerRate),Math.abs(upperRate-expectedRate));
      add('measurement-square-count','Small squares between R waves','Whole small squares',c.values.rrSquares,RR_SMALL_SQUARE_TOLERANCE,'1');
      add('measurement-rate-answer','Calculated heart rate (bpm)','e.g. 75',expectedRate,rateTolerance,'1');
      config.hint='At 25 mm/s: heart rate = 1500 ÷ number of small squares between consecutive R waves. Use only for a regular rhythm.';
      config.solution='HR = 1500 ÷ '+c.values.rrSquares+' small squares = '+fmt(1500/c.values.rrSquares)+' bpm.';
    } else if(key==='rate-6sec'){
      config.instruction='The highlighted section is exactly 6 seconds long. Count every QRS complex whose R peak falls inside the marked interval, then estimate the ventricular rate.';
      add('measurement-complex-count','Number of QRS complexes in 6 seconds','e.g. 8',c.values.sixSecondCount,.1,'1');
      add('measurement-rate-answer','Calculated heart rate (bpm)','e.g. 80',c.values.sixSecondCount*10,HEART_RATE_TOLERANCE_BPM,'1');
      config.hint='For a 6-second strip: count QRS complexes in 6 seconds × 10 = estimated beats per minute. This is an estimate for irregular rhythms.';
      config.solution='There are '+c.values.sixSecondCount+' QRS complexes in 6 seconds. Estimated HR = '+c.values.sixSecondCount+' × 10 = '+(c.values.sixSecondCount*10)+' bpm.';
    } else if(key==='qt-correction'){
      const qt=c.values.qtMs,rr=c.values.rrMs,rrSec=rr/1000,qtSec=qt/1000;
      const bazett=qtSec/Math.sqrt(rrSec)*1000,fridericia=qtSec/Math.cbrt(rrSec)*1000;
      config.instruction='Measure QT from QRS onset to T-wave end and RR between consecutive R peaks. Enter both square counts, then calculate QTc using Bazett (the University of Tripoli course method). Fridericia is an optional comparison below.';
      add('measurement-qt-squares','QT interval (small squares)','Whole small squares',c.values.qtSquares,0.5,'1');
      add('measurement-rr-squares','RR interval (small squares)','Whole small squares',c.values.rrSquares,0.5,'1');
      const qtError=(ms*0.5)/1000, rrError=(ms*0.5)/1000;
      const qtcCornerValues=[];
      for(const q of [Math.max(0.05,qtSec-qtError),qtSec+qtError]){
        for(const rrValue of [Math.max(0.05,rrSec-rrError),rrSec+rrError]){
          qtcCornerValues.push(q/Math.sqrt(rrValue)*1000);
        }
      }
      const qtcTolerance=Math.max(2,...qtcCornerValues.map(value=>Math.abs(value-bazett)));
      add('measurement-qtc-bazett','QTc using Bazett (ms) · college method','e.g. 420',bazett,qtcTolerance,'1');
      addOptional('measurement-qtc-fridericia','Optional extension · QTc using Fridericia (ms)','e.g. 410',fridericia,qtcTolerance,'1');
      config.hint='College method: QTc Bazett = QT (s) ÷ √RR (s). Enter Bazett in the required field. Fridericia = QT (s) ÷ ∛RR (s) is an optional comparison and is not included in your score.';
      config.solution='QT = '+c.values.qtSquares+' × '+ms+' = '+qt+' ms ('+qtSec.toFixed(3)+' s). RR = '+c.values.rrSquares+' × '+ms+' = '+rr+' ms ('+rrSec.toFixed(3)+' s). College method: Bazett = '+qtSec.toFixed(3)+' ÷ √'+rrSec.toFixed(3)+' = '+Math.round(bazett)+' ms. Optional extension: Fridericia = '+qtSec.toFixed(3)+' ÷ ∛'+rrSec.toFixed(3)+' = '+Math.round(fridericia)+' ms.';
    } else if(key==='rs-ratio'){
      const rmm=Math.max(1,Math.round(Math.abs(data.r)*g)),smm=Math.max(1,Math.round(Math.abs(data.s)*g)),ratio=rmm/smm;
      config.instruction='In the selected chest lead, measure the R-wave height above baseline and the S-wave depth below baseline. Enter both in millimetres, then calculate the R/S ratio.';
      add('measurement-r-mm','R-wave height (mm)','e.g. 8',rmm,.25,'0.1');
      add('measurement-s-mm','S-wave depth (mm)','e.g. 6',smm,.25,'0.1');
      add('measurement-rs-ratio','Calculated R/S ratio','e.g. 1.33',ratio,.04,'0.01');
      config.hint='R/S ratio = R-wave height ÷ absolute S-wave depth. State the lead because the ratio changes across the chest leads.';
      config.solution='R/S ratio in '+lead+' = '+rmm+' mm ÷ '+smm+' mm = '+ratio.toFixed(2)+'. Compare leads V1–V6 to understand normal R-wave progression.';
    } else if(key==='axis'){
      const p=c.values.axisPolarities;
      addSelect('measurement-axis-i','Lead I QRS polarity',polarityOptions,p.I);
      addSelect('measurement-axis-avf','aVF QRS polarity',polarityOptions,p.aVF);
      addSelect('measurement-axis-ii','Lead II QRS polarity',polarityOptions,p.II);
      addSelect('measurement-axis-category','Calculated frontal QRS axis',axisOptions,c.values.axisCategory);
      config.instruction='Inspect the net QRS direction in leads I, II and aVF on the 12-lead ECG. Classify each polarity, then use the combined pattern to classify the frontal QRS axis.';
      config.hint='Use the adult quadrant method. Lead I and aVF define the main quadrant; Lead II helps distinguish a normal axis from left axis deviation when I is positive and aVF is negative.';
      config.solution='Lead I: '+p.I+'. aVF: '+p.aVF+'. Lead II: '+p.II+'. The generated teaching axis is approximately '+c.values.axisDegrees+'°. Category: '+c.values.axisCategory+'. Adult teaching categories only; paediatric axis reference ranges vary with age.';
    } else if(key==='progression'){
      config.instruction='Inspect the six chest leads. Measure each R-wave height from baseline in V1–V6, enter all six values in millimetres, then identify the transition lead where R becomes at least as large as S.';
      const progression=c.values.progression;
      progression.forEach(item=>add('measurement-'+item.lead.toLowerCase()+'-r',item.lead+' R-wave height (mm)','e.g. 4',item.rmm,.25,'0.1'));
      addSelect('measurement-transition-lead','Transition lead',precordialOptions,c.values.transitionLead);
      config.hint='R-wave progression is assessed across V1–V6. The transition zone is where the R wave becomes approximately equal to or larger than the S wave. This is a teaching pattern, not a patient reference.';
      config.solution='R-wave heights: '+progression.map(item=>item.lead+' '+item.rmm+' mm').join(' · ')+'. The generated transition lead is '+c.values.transitionLead+'.';
    } else if(key==='integrated'){
      const v=c.values,rrSec=v.rrMs/1000,qtSec=v.qtMs/1000,bazett=qtSec/Math.sqrt(rrSec)*1000;
      config.instruction='Work through this 12-lead ECG systematically. Count the grid squares and calculate RR, heart rate, PR, QRS duration, QT and QTc. Enter each intermediate value; do not skip straight to the final answer.';
      add('measurement-case-rr-squares','RR interval (small squares)','e.g. 20',v.rrSquares,.25,'0.1');
      add('measurement-case-hr','Heart rate (bpm)','e.g. 75',60000/v.rrMs,HEART_RATE_TOLERANCE_BPM,'0.1');
      add('measurement-case-pr-squares','PR interval (small squares)','e.g. 4',v.prSquares,.25,'0.1');
      add('measurement-case-pr-ms','PR interval (ms)','e.g. 160',v.prMs,1,'1');
      add('measurement-case-qrs-squares','QRS duration (small squares)','e.g. 2',v.qrsSquares,.25,'0.1');
      add('measurement-case-qrs-ms','QRS duration (ms)','e.g. 80',v.qrsMs,1,'1');
      add('measurement-case-qt-squares','QT interval (small squares)','e.g. 10',v.qtSquares,.25,'0.1');
      add('measurement-case-qt-ms','QT interval (ms)','e.g. 400',v.qtMs,1,'1');
      add('measurement-case-qtc','QTc Bazett (ms)','e.g. 420',bazett,2,'1');
      config.hint='Time per small square = 1000 ÷ paper speed. HR = 60,000 ÷ RR (ms). QTc Bazett = QT (s) ÷ √RR (s).';
      config.solution='RR '+v.rrSquares+' × '+ms+' = '+v.rrMs+' ms; HR = '+Math.round(60000/v.rrMs)+' bpm. PR '+v.prSquares+' × '+ms+' = '+v.prMs+' ms. QRS '+v.qrsSquares+' × '+ms+' = '+v.qrsMs+' ms. QT '+v.qtSquares+' × '+ms+' = '+v.qtMs+' ms. QTc Bazett = '+Math.round(bazett)+' ms.';
    }
    challenge.exercise=config;
    $('#measurement-task-instruction').textContent=config.instruction;
    $('#measurement-calculation-instruction').textContent=config.hint;
    renderExerciseFields(config);
  }

  function buildClinicalCaseExercise(){
    const c=challenge.caseDef,v=c.values,g=challenge.gain,speed=challenge.speed,unit=challenge.smallMs;
    setClinicalCaseVignette(c.patient);
    const config={instruction:'',hint:'Count the tracing first. Enter the primary measurements; the derived conversions appear underneath automatically.',fields:[],measurementFields:[],interpretationFields:[],expected:{},tolerances:{},calculations:[],solution:'',caseReport:''};
    const add=(id,label,placeholder,expected,tolerance=.1,step='1')=>{
      const field=numberField(id,label,placeholder,step,tolerance);
      config.fields.push(field);config.measurementFields.push(field);
      config.expected[id]=expected;config.tolerances[id]=tolerance;
    };
    const addSelect=(id,label,options,expected)=>{
      const field=selectField(id,label,options);config.interpretationFields.push(field);
      config.expected[id]=expected;config.tolerances[id]=0;
    };
    const addCalculated=(id,label,sourceIds,calculate,format,unitLabel)=>{
      config.fields.push({id,label,type:'calculated'});
      config.calculations.push({id,label,sourceIds:Array.isArray(sourceIds)?sourceIds:[sourceIds],calculate,format,unitLabel});
    };
    const interval=(prefix,label,msValue)=>{
      const squares=msValue/unit,squaresId='measurement-case-'+prefix+'-squares',msId='measurement-case-'+prefix+'-ms';
      add(squaresId,label+' (small squares)','Whole small squares',squares,0.5,'1');
      addCalculated(msId,label+' — calculated duration',[squaresId],count=>count*unit,(count,result)=>fmt(count)+' small squares × '+fmt(unit)+' ms = '+fmt(result)+' ms','ms');
      return {squaresId,msId};
    };
    const formulas=[];
    if(c.rateMethod==='count10'){
      const count=challenge.beats.filter(beat=>beat.rPeak>=0&&beat.rPeak<10000).length;
      add('measurement-case-qrs-count','QRS complexes in the 10-second rhythm strip','Count every QRS complex',count,.1,'1');
      addCalculated('measurement-case-rate','Calculated ventricular rate',['measurement-case-qrs-count'],n=>n*6,(n,result)=>n+' QRS complexes × 6 = '+fmt(result)+' bpm','bpm');
      formulas.push('Ventricular rate = '+count+' QRS complexes in 10 seconds × 6 = '+(count*6)+' bpm.');
    }else if(c.rateMethod==='block'){
      const atrialCount=Math.round(c.atrialRate/6),ventricularCount=challenge.beats.filter(beat=>beat.rPeak<10000).length;
      add('measurement-case-p-count','P waves in the 10-second strip','Count each P wave',atrialCount,.1,'1');
      addCalculated('measurement-case-atrial-rate','Calculated atrial rate',['measurement-case-p-count'],n=>n*6,(n,result)=>n+' P waves × 6 = '+fmt(result)+' bpm','bpm');
      add('measurement-case-qrs-count','QRS complexes in the 10-second strip','Count each QRS complex',ventricularCount,.1,'1');
      addCalculated('measurement-case-rate','Calculated ventricular rate',['measurement-case-qrs-count'],n=>n*6,(n,result)=>n+' QRS complexes × 6 = '+fmt(result)+' bpm','bpm');
      formulas.push('Atrial rate = '+atrialCount+' × 6 = '+(atrialCount*6)+' bpm. Ventricular rate = '+ventricularCount+' × 6 = '+(ventricularCount*6)+' bpm. P waves and QRS complexes are independent.');
    }else{
      const rr=v.rrMs,rrSquares=rr/unit;
      add('measurement-case-rr-squares','RR interval (small squares)','Whole small squares',rrSquares,SMALL_SQUARE_MEASUREMENT_TOLERANCE,'1');
      addCalculated('measurement-case-rr-ms','Calculated RR interval',['measurement-case-rr-squares'],count=>count*unit,(count,result)=>fmt(count)+' small squares × '+fmt(unit)+' ms = '+fmt(result)+' ms','ms');
      addCalculated('measurement-case-rate','Calculated heart rate',['measurement-case-rr-ms'],ms=>ms>0?60000/ms:NaN,(ms,result)=>'60,000 ÷ '+fmt(ms)+' ms = '+fmt(result)+' bpm','bpm');
      formulas.push('RR = '+fmt(rrSquares)+' × '+unit+' = '+rr+' ms. Heart rate = 60,000 ÷ '+rr+' = '+fmt(60000/rr)+' bpm.');
    }
    if(v.prMs!=null){
      interval('pr','PR interval',v.prMs);
      formulas.push('PR = '+fmt(v.prMs/unit)+' small squares × '+unit+' ms = '+v.prMs+' ms.');
    }
    if(v.qrsMs!=null){
      interval('qrs','QRS duration',v.qrsMs);
      formulas.push('QRS = '+fmt(v.qrsMs/unit)+' small squares × '+unit+' ms = '+v.qrsMs+' ms.');
    }
    if(v.qtMs!=null&&!c.skipQT){
      interval('qt','QT interval',v.qtMs);
      formulas.push('QT = '+fmt(v.qtMs/unit)+' small squares × '+unit+' ms = '+v.qtMs+' ms.');
      if(c.includeQTc){
        const rr=v.rrMs/1000,qt=v.qtMs/1000;
        const bazett=qt/Math.sqrt(rr)*1000,fridericia=qt/Math.cbrt(rr)*1000;
        addCalculated('measurement-case-qtc-bazett','QTc — Bazett',['measurement-case-qt-ms','measurement-case-rr-ms'],(qtMs,rrMs)=>rrMs>0?(qtMs/1000)/Math.sqrt(rrMs/1000)*1000:NaN,(qtMs,rrMs,result)=>'QT '+fmt(qtMs)+' ms ÷ sqrt(RR '+fmt(rrMs)+' ms) = '+Math.round(result)+' ms','ms');
        addCalculated('measurement-case-qtc-fridericia','QTc — Fridericia',['measurement-case-qt-ms','measurement-case-rr-ms'],(qtMs,rrMs)=>rrMs>0?(qtMs/1000)/Math.cbrt(rrMs/1000)*1000:NaN,(qtMs,rrMs,result)=>'QT '+fmt(qtMs)+' ms ÷ cube root(RR '+fmt(rrMs)+' ms) = '+Math.round(result)+' ms','ms');
        formulas.push('QTc Bazett = '+qt.toFixed(3)+' ÷ sqrt('+rr.toFixed(3)+') = '+Math.round(bazett)+' ms. QTc Fridericia = '+qt.toFixed(3)+' ÷ cube root('+rr.toFixed(3)+') = '+Math.round(fridericia)+' ms.');
      }
    }
    if(c.stMeasurements){
      for(const [lead,mm] of Object.entries(c.stMeasurements)){
        const id=lead.toLowerCase();
        const adjustedMm=mm*g/10,stId='measurement-case-st-'+id,stMvId='measurement-case-st-mv-'+id;
        add(stId,lead+' ST displacement (mm)','Whole millimetres · + above / − below',adjustedMm,SMALL_SQUARE_MEASUREMENT_TOLERANCE,'1');
        addCalculated(stMvId,lead+' ST displacement — calculated mV',[stId],measuredMm=>measuredMm/g,(measuredMm,result)=>fmt(measuredMm)+' mm ÷ '+g+' mm/mV = '+fmt(result)+' mV','mV');
      }
      formulas.push('ST displacement from the TP baseline at the J point: '+Object.entries(c.stMeasurements).map(([lead,mm])=>lead+' '+(mm>0?'+':'')+fmt(mm*g/10)+' mm ('+fmt(mm/10)+' mV)').join(' · ')+'. Positive values are above baseline; negative values are below it.');
    }
    if(c.prMeasurements){
      for(const [lead,mm] of Object.entries(c.prMeasurements)){
        const prSegId='measurement-case-prseg-'+lead.toLowerCase(),adjustedMm=mm*g/10;
        add(prSegId,lead+' PR-segment displacement (mm)','Whole millimetres · + above / − below',adjustedMm,SMALL_SQUARE_MEASUREMENT_TOLERANCE,'1');
        addCalculated(prSegId+'-mv',lead+' PR-segment displacement — calculated mV',[prSegId],measuredMm=>measuredMm/g,(measuredMm,result)=>fmt(measuredMm)+' mm ÷ '+g+' mm/mV = '+fmt(result)+' mV','mV');
      }
      formulas.push('PR-segment displacement relative to TP baseline: '+Object.entries(c.prMeasurements).map(([lead,mm])=>lead+' '+(mm>0?'+':'')+fmt(mm*g/10)+' mm').join(' · ')+'.');
    }
    const classOptions=[{value:'normal',label:'Normal / normal variant'},{value:'abnormal',label:'Abnormal ECG'}];
    addSelect('measurement-case-classification','Overall classification',classOptions,c.category);
    addSelect('measurement-case-diagnosis','Most likely ECG diagnosis',DIAGNOSIS_OPTIONS,c.diagnosisId);
    const correctDdx=CASE_DDX_OPTIONS[c.ddxCorrect]||[c.ddxCorrect,c.ddxList[0]];
    const ddxOptions=[{value:c.ddxCorrect,label:correctDdx[1]},...c.ddxList.map((label,index)=>({value:'alternative-'+index,label})).filter(option=>option.label!==correctDdx[1])];
    addSelect('measurement-case-ddx','Choose the closest differential diagnosis',ddxOptions,c.ddxCorrect);
    config.instruction='Measure only the primary values requested. Enter the grid-square count or vertical displacement; the corresponding ms, bpm or mV value is calculated beneath it. You will interpret the ECG in the next stage.';
    const ageReference=c.ageId?PEDIATRIC_AGES.find(item=>item.id===c.ageId):null;
    const pediatricReferenceText=ageReference?['Paediatric reference ('+ageReference.label+'): HR '+ageReference.hrRange+' bpm','QRS axis '+ageReference.axis,ageReference.prUpper!=null?'PR upper reference '+ageReference.prUpper+' ms':null,ageReference.qrsUpper!=null?'QRS upper reference '+ageReference.qrsUpper+' ms':null].filter(Boolean).join(' · ')+'. Apply age- and heart-rate-appropriate ranges; these are teaching references, not stand-alone diagnostic cut-offs.':'';
    config.solution=formulas.join(' ');
    config.caseReport='CASE REVIEW\n'+
      'Clinical context: '+c.patient+'\n\n'+
      (c.ageLabel?'Patient age: '+c.ageLabel+'\n\n':'')+
      (pediatricReferenceText?'Age-specific reference: '+pediatricReferenceText+'\n\n':'')+
      'Overall classification: '+(c.category==='normal'?'Normal ECG / normal variant':'Abnormal ECG')+'\n\n'+
      'Most likely diagnosis: '+c.diagnosis+'\n\n'+
      'ECG findings: '+c.findings+(c.axisDegrees!=null?'\n\nFrontal QRS axis in this teaching tracing: approximately '+(c.axisDegrees>0?'+':'')+c.axisDegrees+'°. Compare with the age-specific reference.':'')+'\n\n'+
      'Why this fits: '+c.reason+'\n\n'+
      'Differential diagnoses (DDx) to consider:\n• '+c.ddxList.join('\n• ')+'\n\n'+
      'DDx reminder: compare the rhythm regularity, P-wave relationship, QRS morphology, ST-T distribution and clinical context before choosing between these alternatives. A similar single feature does not make two diagnoses equivalent.\n\n'+
      'Clinical reasoning reminder: The ECG pattern supports a diagnosis; it must be interpreted with history, examination, laboratory results and prior tracings where relevant. This is a synthetic teaching case, not a real patient diagnosis.';
    challenge.exercise=config;
    challenge.clinicalStage='measurements';
    $('#measurement-task-instruction').textContent=config.instruction;
    $('#measurement-calculation-instruction').textContent=config.hint;
    $('#measurement-task-stage').textContent='STAGE 1 / MEASUREMENTS & CALCULATIONS';
    $('#measurement-interpretation-instruction').textContent=trainingMode==='mixed'
      ?'First decide whether the tracing is normal or abnormal. Then select the most likely diagnosis and the closest differential diagnosis.'
      :'Select the most likely diagnosis and the closest differential diagnosis for this '+(c.ageGroup==='paediatric'?'paediatric':'adult')+' ECG.';
    $('#measurement-calculation-fields').innerHTML=config.fields.map(createField).join('');
    $('#measurement-interpretation-fields').innerHTML=config.interpretationFields.map(createField).join('');
    $('#measurement-systematic-checklist')?.querySelectorAll('input[type="checkbox"]').forEach(input=>{input.checked=false;});
    $('#measurement-interpretation-panel').hidden=true;
    $('#measurement-measurement-summary').hidden=true;
    $('#measurement-measurement-summary').textContent='';
    $('#measurement-continue-interpretation').hidden=true;
    $('#measurement-back-to-measurements').hidden=true;
    $('#measurement-submit-interpretation').hidden=true;
    $('#measurement-check').hidden=false;
    $('#measurement-next').hidden=true;
    $('#measurement-show-answer').hidden=true;
    $('#measurement-solution').hidden=true;
    [...$('#measurement-calculation-fields').querySelectorAll('input,select'),...$('#measurement-interpretation-fields').querySelectorAll('input,select')].forEach(input=>{
      input.addEventListener('input',()=>{input.classList.remove('is-correct','is-incorrect','is-pending');updateClinicalCalculationOutputs();});
      input.addEventListener('change',()=>{input.classList.remove('is-correct','is-incorrect','is-pending');updateClinicalCalculationOutputs();});
    });
    updateClinicalCalculationOutputs();
  }

  function updateClinicalCalculationOutputs(){
    const calculations=challenge?.exercise?.calculations||[];
    if(!calculations.length)return;
    const calculatedValues=new Map();
    const readSource=id=>{
      if(calculatedValues.has(id))return calculatedValues.get(id);
      const input=$('#'+id);
      if(!input||!('value' in input))return null;
      const raw=input.value.trim();
      return raw===''?null:Number(raw);
    };
    for(const calculation of calculations){
      const output=$('#'+calculation.id);
      if(!output)continue;
      const sourceValues=calculation.sourceIds.map(readSource);
      const valueNode=output.querySelector('[data-derived-value]');
      const formulaNode=output.querySelector('[data-derived-formula]');
      if(sourceValues.some(value=>value===null||!Number.isFinite(value))){
        valueNode.textContent='';
        formulaNode.textContent='';
        output.classList.remove('has-derived-value');
        continue;
      }
      const result=calculation.calculate(...sourceValues);
      if(!Number.isFinite(result)){
        valueNode.textContent='Unable to calculate';
        formulaNode.textContent='Check the entered measurement and calibration.';
        output.classList.remove('has-derived-value');
        continue;
      }
      calculatedValues.set(calculation.id,result);
      valueNode.textContent=fmt(result)+' '+calculation.unitLabel;
      formulaNode.textContent=calculation.format(...sourceValues,result);
      output.classList.add('has-derived-value');
    }
  }

  function checkClinicalMeasurements(){
    const config=challenge.exercise,states=[],messages=[];
    let correctCount=0,evaluableCount=0;
    for(const field of config.measurementFields){
      const input=$('#'+field.id),raw=input.value.trim(),value=raw===''?null:Number(raw);
      const expected=config.expected[field.id];
      const correct=value!==null&&Number.isFinite(value)&&Number.isFinite(expected)&&Math.abs(value-expected)<=config.tolerances[field.id];
      input.classList.toggle('is-correct',correct);
      input.classList.toggle('is-incorrect',!correct);
      input.classList.remove('is-pending');
      evaluableCount++;
      if(correct){correctCount++;messages.push(field.label+': correct');}
      else if(value===null)messages.push(field.label+': not entered');
      else messages.push(field.label+': re-check the grid measurement');
      states.push({field,value,expected,correct,pending:false,carryForward:false});
    }
    const complete=states.every(state=>state.value!==null);
    const message=correctCount+' of '+evaluableCount+' primary measurements correct. '+(complete?'All requested measurements were supplied.':'Some primary measurements are still missing.');
    $('#measurement-distance').textContent=correctCount+' / '+evaluableCount+' primary measurements correct';
    $('#measurement-feedback').textContent=message+' Derived ms, bpm and mV values are calculated from your entries, so a single counting error is assessed once rather than being counted again as a conversion error.';
    $('#measurement-feedback').classList.toggle('is-correct',correctCount===evaluableCount&&complete);
    $('#measurement-feedback').classList.toggle('is-incorrect',correctCount!==evaluableCount||!complete);
    $('#measurement-measurement-summary').textContent=messages.join('  •  ');
    $('#measurement-measurement-summary').hidden=false;
    $('#measurement-continue-interpretation').hidden=false;
    $('#measurement-next').hidden=true;
    $('#measurement-stats').textContent='Primary measurements checked: '+checkedCount+' · Correct: '+correctCount+'/'+evaluableCount;
    challenge.measurementStates=states;
    challenge.measurementsComplete=true;
  }

  function showClinicalInterpretation(){
    if(!challenge?.caseDef)return;
    challenge.clinicalStage='interpretation';
    $('#measurement-task-stage').textContent='STAGE 2 / ECG INTERPRETATION';
    $('#measurement-interpretation-panel').hidden=false;
    $('#measurement-calculation-fields').hidden=true;
    $('#measurement-back-to-measurements').hidden=false;
    $('#measurement-submit-interpretation').hidden=false;
    $('#measurement-continue-interpretation').hidden=true;
    $('#measurement-check').hidden=true;
    $('#measurement-feedback').textContent='Now interpret the ECG. The measurements are saved; your answers are not lost if you return to them.';
    $('#measurement-feedback').classList.remove('is-correct','is-incorrect');
  }

  function backToClinicalMeasurements(){
    if(!challenge?.caseDef)return;
    challenge.clinicalStage='measurements';
    $('#measurement-task-stage').textContent='STAGE 1 / MEASUREMENTS & CALCULATIONS';
    $('#measurement-interpretation-panel').hidden=true;
    $('#measurement-calculation-fields').hidden=false;
    $('#measurement-back-to-measurements').hidden=true;
    $('#measurement-submit-interpretation').hidden=true;
    $('#measurement-continue-interpretation').hidden=false;
    $('#measurement-check').hidden=false;
  }

  function submitClinicalInterpretation(){
    if(!challenge?.caseDef||challenge.clinicalStage!=='interpretation')return;
    const config=challenge.exercise;
    let correctCount=0;
    for(const field of config.interpretationFields){
      const input=$('#'+field.id),correct=input.value===config.expected[field.id];
      input.classList.toggle('is-correct',correct);
      input.classList.toggle('is-incorrect',!correct);
      if(correct)correctCount++;
    }
    const allCorrect=correctCount===config.interpretationFields.length;
    checkedCount++;
    if(allCorrect&&(!challenge.measurementStates||challenge.measurementStates.every(state=>state.correct||state.pending)))accurateCount++;
    $('#measurement-distance').textContent=correctCount+' / '+config.interpretationFields.length+' interpretation answers correct';
    $('#measurement-feedback').textContent=allCorrect
      ?'Correct interpretation. Your diagnosis and differential are supported by the case.'
      :'Review the highlighted interpretation answers. The case review below explains the most likely diagnosis and the important differentials.';
    $('#measurement-feedback').classList.toggle('is-correct',allCorrect);
    $('#measurement-feedback').classList.toggle('is-incorrect',!allCorrect);
    $('#measurement-solution').hidden=false;
    const selected=config.interpretationFields.map(field=>field.label+': '+($('#'+field.id).selectedOptions?.[0]?.textContent||'No answer')).join('\n');
    $('#measurement-solution').textContent='YOUR INTERPRETATION\n'+selected+'\n\n'+config.solution+'\n\n'+config.caseReport;
    $('#measurement-submit-interpretation').hidden=true;
    $('#measurement-back-to-measurements').hidden=false;
    $('#measurement-next').hidden=false;
    $('#measurement-stats').textContent='Clinical cases submitted: '+checkedCount+' · Fully correct cases: '+accurateCount;
  }

  function getLeadData(lead){
    if(challenge?.caseDef){const axisLead=challenge.caseDef.axisDegrees!=null?buildAxisLeads(challenge.caseDef.axisDegrees)[lead]:null;return {...(BASE_LEADS[lead]||BASE_LEADS.II),...(axisLead||{}),...(challenge.caseDef.leadChanges?.[lead]||{})};}
    if(challenge&&challenge.key==='axis'&&challenge.axisLeads&&challenge.axisLeads[lead])return challenge.axisLeads[lead];
    if(challenge&&challenge.key==='progression'){
      const item=challenge.values.progression.find(value=>value.lead===lead);
      if(item)return {...BASE_LEADS[lead],r:item.rmm/challenge.gain,s:-item.smm/challenge.gain};
    }
    return BASE_LEADS[lead]||BASE_LEADS.II;
  }

  function generateClinicalChallenge(){
    const ageGroup=$('#measurement-age-group').value||'adult';
    let pool=CLINICAL_CASES.filter(item=>item.ageGroup===ageGroup);
    if(trainingMode==='normal')pool=pool.filter(item=>item.category==='normal');
    else if(trainingMode==='abnormal')pool=pool.filter(item=>item.category==='abnormal');
    if(!pool.length){
      $('#measurement-challenge-status').textContent='No cases are currently available for this age group and challenge bank.';
      return;
    }
    const deckKey=ageGroup+'|'+trainingMode;
    if(clinicalDeckKey!==deckKey||clinicalDeck.length===0){
      clinicalDeck=pool.slice();
      for(let i=clinicalDeck.length-1;i>0;i--){const j=randInt(0,i);[clinicalDeck[i],clinicalDeck[j]]=[clinicalDeck[j],clinicalDeck[i]];}
      if(clinicalDeck.length>1&&clinicalDeck[clinicalDeck.length-1].id===lastClinicalCaseId){[clinicalDeck[0],clinicalDeck[clinicalDeck.length-1]]=[clinicalDeck[clinicalDeck.length-1],clinicalDeck[0]];}
      clinicalDeckKey=deckKey;
    }
    const selected=clinicalDeck.pop();
    lastClinicalCaseId=selected.id;
    challengeNumber++;
    const c=selected;
    $('#measurement-task').value='clinical-case';
    $('#measurement-task').disabled=true;
    const speed=Number($('#measurement-speed').value)||25;
    const gain=Number($('#measurement-gain').value)||10;
    const unit=smallMs(speed);
    $('#measurement-view').value='12lead';
    const rhythmLead=$('#measurement-lead').value||'II';
    $('#measurement-speed').disabled=false;
    $('#measurement-gain').disabled=false;
    $('#measurement-view').disabled=true;
    $('#measurement-lead').disabled=false;
    const v={
      ...c.values,
      pMs:c.ageGroup==='paediatric'?70:85,
      smallMs:unit,
      speed,
      gain,
      pSquares:c.values.prMs?Math.max(1,Math.round(c.values.prMs/unit)-2):2,
      prSquares:c.values.prMs?c.values.prMs/unit:0,
      qrsSquares:c.values.qrsMs/unit,
      qtSquares:c.values.qtMs?c.values.qtMs/unit:0,
      rrSquares:c.values.rrMs?c.values.rrMs/unit:0
    };
    if(c.prIndependent)v.prMs=null;
    const beats=createBeats(v,'clinical-case',c);
    challenge={key:'clinical-case',lead:rhythmLead,gain,speed,smallMs:unit,values:v,beats,axisLeads:null,view:'12lead',exercise:null,caseDef:c,trainingMode,clinicalStage:'measurements'};
    if(c.rateMethod==='count10')v.qrsCount10=beats.filter(beat=>beat.rPeak>=0&&beat.rPeak<10000).length;
    solutionShown=false;calipersVisible=false;cursor={a:0,b:0};dragging=null;
    $('#measurement-task-title').dataset.caseId=c.id;
    $('#measurement-task-title').textContent=(ageGroup==='paediatric'?'Paediatric ':'')+(trainingMode==='mixed'?'Mixed':trainingMode==='normal'?'Normal':'Abnormal')+' ECG challenge · '+String(challengeNumber).padStart(2,'0')+(c.ageLabel?' · '+c.ageLabel:'');
    $('#measurement-distance').textContent='Complete your measurements and interpretation first';
    $('#measurement-feedback').textContent='';
    $('#measurement-feedback').classList.remove('is-correct','is-incorrect');
    $('#measurement-solution').hidden=true;
    $('#measurement-solution').textContent='';
    $('#measurement-show-answer').hidden=true;
    $('#measurement-next').hidden=true;
    $('#measurement-check').disabled=false;
    $('#measurement-show-answer').textContent='Show worked solution';
    const speedNote=$('#measurement-speed-note');if(speedNote)speedNote.textContent=speed+' mm/s · 1 small square = '+fmt(unit)+' ms · 5 small squares = '+fmt(unit*5)+' ms';
    const gainNote=$('#measurement-gain-note');if(gainNote)gainNote.textContent=gain+' mm/mV · '+gain+' mm vertically = 1 mV';
    $('#measurement-stats').textContent='Cases attempted: '+checkedCount+' · Fully correct interpretations: '+accurateCount;
    $('#measurement-lead-note').textContent=(ageGroup==='paediatric'
      ?'Pediatric 12-lead ECG · use age-specific rate, interval and axis reference values.'
      :'Adult 12-lead ECG · inspect the whole tracing and the continuous rhythm strip.')+' Long rhythm strip: '+rhythmLead+'.';
    $('#measurement-view-label').textContent='12-LEAD CLINICAL CASE · DIAGNOSIS HIDDEN UNTIL SUBMISSION';
    $('#measurement-check').textContent='Check measurements';
    $('#measurement-check').hidden=false;
    $('#measurement-continue-interpretation').hidden=true;
    $('#measurement-back-to-measurements').hidden=true;
    $('#measurement-submit-interpretation').hidden=true;
    $('#measurement-calculation-fields').hidden=false;
    $('#measurement-interpretation-panel').hidden=true;
    $('#measurement-measurement-summary').hidden=true;
    const ageCases=CLINICAL_CASES.filter(item=>item.ageGroup===ageGroup);
    const ageNormal=ageCases.filter(item=>item.category==='normal').length;
    const ageAbnormal=ageCases.filter(item=>item.category==='abnormal').length;
    $('#measurement-challenge-status').textContent=
      (ageGroup==='paediatric'?'Paediatric':'Adult')+' bank · '+ageCases.length+' cases ('+ageNormal+' normal, '+ageAbnormal+' abnormal) · '+
      (trainingMode==='mixed'?'Mixed challenge':trainingMode==='normal'?'Normal ECG':'Abnormal ECG')+
      ' · '+(c.ageLabel||'Age stated in vignette')+' · case '+challengeNumber+' of '+pool.length+'. No repeats until this bank is completed.';
    $('#measurement-task-title').textContent+=(speed===25?'':' · '+speed+' mm/s')+(gain===10?'':' · '+gain+' mm/mV');
    buildClinicalCaseExercise();
    renderECG();
  }

  function refreshClinicalCalibration(){
    if(trainingMode==='skills'||!challenge?.caseDef)return;
    const speed=Number($('#measurement-speed').value)||25;
    const gain=Number($('#measurement-gain').value)||10;
    const unit=smallMs(speed);
    challenge.speed=speed;challenge.gain=gain;challenge.smallMs=unit;
    challenge.values.speed=speed;challenge.values.gain=gain;challenge.values.smallMs=unit;
    challenge.beats=createBeats(challenge.values,'clinical-case',challenge.caseDef);
    const speedNote=$('#measurement-speed-note');if(speedNote)speedNote.textContent=speed+' mm/s · 1 small square = '+fmt(unit)+' ms · 5 small squares = '+fmt(unit*5)+' ms';
    const gainNote=$('#measurement-gain-note');if(gainNote)gainNote.textContent=gain+' mm/mV · '+gain+' mm vertically = 1 mV';
    $('#measurement-task-title').textContent=(challenge.caseDef.ageGroup==='paediatric'?'Paediatric ':'')+(trainingMode==='mixed'?'Mixed':trainingMode==='normal'?'Normal':'Abnormal')+' ECG challenge · '+String(challengeNumber).padStart(2,'0')+(challenge.caseDef.ageLabel?' · '+challenge.caseDef.ageLabel:'')+(speed===25?'':' · '+speed+' mm/s')+(gain===10?'':' · '+gain+' mm/mV');
    $('#measurement-distance').textContent='Calibration changed. Recheck the measurements.';
    $('#measurement-feedback').textContent='The same ECG case is preserved. Its paper spacing and vertical scale have been redrawn using the new calibration; please re-enter the measurements.';
    $('#measurement-feedback').classList.remove('is-correct','is-incorrect');
    $('#measurement-solution').hidden=true;
    buildClinicalCaseExercise();
    renderECG();
  }

  const MODE_STATE_UI_IDS=[
    'measurement-phase-tag','measurement-challenge-status','measurement-task-stage','measurement-task-title',
    'measurement-task-instruction','measurement-calculation-instruction','measurement-calculation-fields',
    'measurement-interpretation-instruction','measurement-interpretation-panel','measurement-interpretation-fields',
    'measurement-distance','measurement-feedback','measurement-solution','measurement-stats','measurement-measurement-summary',
    'measurement-check','measurement-continue-interpretation','measurement-back-to-measurements','measurement-submit-interpretation',
    'measurement-show-answer','measurement-next','measurement-view-label','measurement-speed-note','measurement-gain-note','measurement-lead-note'
  ];

  function captureTrainingModeState(){
    if(!challenge)return null;
    const controls={};
    root.querySelectorAll('#measurement-calculation-fields input,#measurement-calculation-fields select,#measurement-interpretation-fields input,#measurement-interpretation-fields select').forEach(input=>{
      if(!input.id)return;
      controls[input.id]={value:input.value,className:input.className,disabled:input.disabled};
    });
    const ui={};
    for(const id of MODE_STATE_UI_IDS){
      const element=$('#'+id);
      if(!element)continue;
      const saved={};
      if('hidden' in element)saved.hidden=element.hidden;
      if('disabled' in element)saved.disabled=element.disabled;
      if(typeof element.className==='string')saved.className=element.className;
      if(element.childElementCount===0)saved.textContent=element.textContent;
      ui[id]=saved;
    }
    return {
      challenge,challengeNumber,lastClinicalCaseId,clinicalDeck:clinicalDeck.slice(),clinicalDeckKey,
      checkedCount,accurateCount,solutionShown,calipersVisible,cursor:{...cursor},
      stage:challenge.clinicalStage||'measurements',controls,ui,
      settings:{ageGroup:$('#measurement-age-group').value,speed:$('#measurement-speed').value,gain:$('#measurement-gain').value,lead:$('#measurement-lead').value,view:$('#measurement-view').value}
    };
  }

  function restoreTrainingModeState(mode,state){
    trainingMode=mode;selectedTrainingMode=mode;
    challenge=state.challenge;
    challengeNumber=state.challengeNumber;
    lastClinicalCaseId=state.lastClinicalCaseId;
    clinicalDeck=state.clinicalDeck.slice();
    clinicalDeckKey=state.clinicalDeckKey;
    checkedCount=state.checkedCount;
    accurateCount=state.accurateCount;
    solutionShown=state.solutionShown;
    calipersVisible=state.calipersVisible;
    cursor={...state.cursor};
    $('#measurement-age-group').value=state.settings.ageGroup;
    $('#measurement-speed').value=state.settings.speed;
    $('#measurement-gain').value=state.settings.gain;
    applyTrainingMode(mode);
    if(challenge?.caseDef){
      $('#measurement-task').value='clinical-case';
      $('#measurement-speed').value=challenge.speed;
      $('#measurement-gain').value=challenge.gain;
      $('#measurement-lead').value=challenge.lead;
      $('#measurement-view').value='12lead';
      buildClinicalCaseExercise();
      challenge.clinicalStage=state.stage;
    }else if(challenge){
      $('#measurement-task').value=challenge.key;
      $('#measurement-speed').value=challenge.speed;
      $('#measurement-gain').value=challenge.gain;
      setLeadOptions(challenge.key);
      $('#measurement-lead').value=challenge.lead;
      $('#measurement-view').value=challenge.view;
      buildExercise();
    }
    renderECG();
    for(const [id,saved] of Object.entries(state.controls)){
      const input=$('#'+id);
      if(!input)continue;
      input.value=saved.value;
      input.className=saved.className;
      input.disabled=saved.disabled;
    }
    for(const [id,saved] of Object.entries(state.ui)){
      const element=$('#'+id);
      if(!element)continue;
      if(saved.textContent!==undefined)element.textContent=saved.textContent;
      if(saved.hidden!==undefined)element.hidden=saved.hidden;
      if(saved.disabled!==undefined)element.disabled=saved.disabled;
      if(saved.className!==undefined)element.className=saved.className;
    }
    updateClinicalCalculationOutputs();
    // Derive the restored heading from the challenge model instead of shared DOM text.
    if(challenge?.caseDef){
      const prefix=(challenge.caseDef.ageGroup==='paediatric'?'Paediatric ':'')+(mode==='mixed'?'Mixed':mode==='normal'?'Normal':'Abnormal');
      const speed=challenge.speed||25,gain=challenge.gain||10;
      $('#measurement-task-title').dataset.caseId=challenge.caseDef.id;
      $('#measurement-task-title').textContent=prefix+' ECG challenge · '+String(challengeNumber).padStart(2,'0')+(challenge.caseDef.ageLabel?' · '+challenge.caseDef.ageLabel:'')+(speed===25?'':' · '+speed+' mm/s')+(gain===10?'':' · '+gain+' mm/mV');
    }else if(challenge?.key){
      $('#measurement-task-title').textContent=(TASKS[challenge.key]||TASKS['pr-interval']).title;
    }
    document.querySelectorAll('[data-challenge-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.challengeMode===mode)));
  }


  function selectTrainingMode(mode){
    if(!Object.prototype.hasOwnProperty.call(measurementModeStates,mode))return;
    if(mode===trainingMode&&challenge){
      selectedTrainingMode=mode;
      document.querySelectorAll('[data-challenge-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.challengeMode===mode)));
      return;
    }
    if(challenge)measurementModeStates[trainingMode]=captureTrainingModeState();
    const saved=measurementModeStates[mode];
    if(saved){
      restoreTrainingModeState(mode,saved);
      return;
    }
    trainingMode=mode;selectedTrainingMode=mode;challenge=null;
    challengeNumber=0;lastClinicalCaseId=null;clinicalDeck=[];clinicalDeckKey='';
    checkedCount=0;accurateCount=0;solutionShown=false;calipersVisible=false;cursor={a:0,b:0};
    applyTrainingMode(mode);
    createNewChallenge(mode);
  }

  function applyTrainingMode(mode){
    trainingMode=mode;
    selectedTrainingMode=mode;
    document.querySelectorAll('[data-challenge-mode]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.challengeMode===mode));
    });
    root.querySelector('.measurement-toolbar').classList.toggle('measurement-toolbar-clinical',mode!=='skills');
    $('#measurement-phase-tag').textContent=mode==='skills'
      ?'MANUAL CALCULATION PRACTICE'
      :mode==='normal'?'NORMAL ECG CASE BANK'
      :mode==='abnormal'?'ABNORMAL ECG CASE BANK':'MIXED ECG CASE BANK';
    if(mode==='skills'){
      $('#measurement-task').disabled=false;
      $('#measurement-task-stage').textContent='MEASUREMENT DRILL / COUNT & CALCULATE';
      $('#measurement-speed').disabled=false;
      $('#measurement-gain').disabled=false;
      $('#measurement-view').disabled=false;
      $('#measurement-lead').disabled=false;
      $('#measurement-lead-label').textContent='Lead for measurement';
      $('#measurement-speed').disabled=false;
      $('#measurement-gain').disabled=false;
      $('#measurement-calculation-fields').hidden=false;
      $('#measurement-interpretation-panel').hidden=true;
      $('#measurement-interpretation-fields').innerHTML='';
      $('#measurement-measurement-summary').hidden=true;
      $('#measurement-continue-interpretation').hidden=true;
      $('#measurement-back-to-measurements').hidden=true;
      $('#measurement-submit-interpretation').hidden=true;
      $('#measurement-check').hidden=false;
      $('#measurement-check').textContent='Check my calculation';
      if($('#measurement-task').value==='clinical-case')$('#measurement-task').value='pr-interval';
      $('#measurement-challenge-status').textContent='Individual measurement drills selected. Choose a skill from the task list.';
    }else{
      const selectedLead=$('#measurement-lead').value||'II';
      $('#measurement-lead').innerHTML=LEAD_ORDER.map(lead=>'<option value="'+lead+'">'+lead+'</option>').join('');
      $('#measurement-lead').value=LEAD_ORDER.includes(selectedLead)?selectedLead:'II';
      $('#measurement-task').value='clinical-case';
      $('#measurement-task').disabled=true;
      $('#measurement-speed').disabled=false;
      $('#measurement-gain').disabled=false;
      $('#measurement-lead').disabled=false;
      $('#measurement-lead-label').textContent='Long rhythm strip lead';
    }
  }

  function generateChallenge(){
    const key=$('#measurement-task').value,task=TASKS[key]||TASKS['pr-interval'];
    if(task.fixedSpeed)$('#measurement-speed').value=String(task.fixedSpeed);
    const speed=Number($('#measurement-speed').value),gain=Number($('#measurement-gain').value),unit=smallMs(speed);
    setLeadOptions(key);
    const lead=currentLead();
    const pSquares=speed===25?randInt(2,3):randInt(4,6);
    const prSquares=speed===25?randInt(4,5):randInt(8,10);
    const qrsSquares=speed===25?randInt(2,3):randInt(4,6);
    const rrSquares=speed===25?randInt(20,25):randInt(40,50);
    const qtSquares=speed===25?randInt(9,11):randInt(18,22);
    const values={
      pSquares,prSquares,qrsSquares,rrSquares,qtSquares,
      pMs:pSquares*unit,prMs:prSquares*unit,qrsMs:qrsSquares*unit,
      rrMs:rrSquares*unit,qtMs:Math.min(qtSquares*unit,rrSquares*unit-80),
      gain,speed,smallMs:unit
    };
    values.qtSquares=Math.round(values.qtMs/unit);
    values.stMm=[-1,-.5,0,.5,1,1.5,2][randInt(0,6)];
    if(key==='rate-300'){
      $('#measurement-speed').value='25';values.speed=25;values.smallMs=40;
      values.rrLargeSquares=randInt(3,6);values.rrSquares=values.rrLargeSquares*5;
      values.rrMs=values.rrSquares*40;
    }
    if(key==='rate-1500'){
      $('#measurement-speed').value='25';values.speed=25;values.smallMs=40;
      values.rrSquares=randInt(18,25);values.rrMs=values.rrSquares*40;
    }
    if(key==='rate-6sec'){
      $('#measurement-speed').value='25';values.speed=25;values.smallMs=40;
      values.rrMs=760;values.rrSquares=19;
    }
    const axisDegrees=[-120,-55,-40,-20,25,55,80,105,125][randInt(0,8)];
    const axisCategory=axisDegrees>=-30&&axisDegrees<=90?'normal':axisDegrees<-30&&axisDegrees>=-90?'left':axisDegrees>90&&axisDegrees<=180?'right':'extreme';
    const axisPolarity=angle=>{
      const value=Math.cos(angle*Math.PI/180);
      return Math.abs(value)<.14?'equiphasic':value>0?'positive':'negative';
    };
    const lead2Polarity=angle=>axisPolarity(angle-60);
    const rProgression=[
      {lead:'V1',rmm:3,smm:8},{lead:'V2',rmm:5,smm:7},{lead:'V3',rmm:8,smm:4},
      {lead:'V4',rmm:11,smm:2},{lead:'V5',rmm:10,smm:1},{lead:'V6',rmm:8,smm:1}
    ].map(item=>({...item}));
    let transition=rProgression.find(item=>item.rmm>=item.smm);
    values.progression=rProgression;
    values.transitionLead=transition?transition.lead:'V4';
    values.axisDegrees=axisDegrees;
    values.axisCategory=axisCategory;
    values.axisPolarities={I:axisPolarity(axisDegrees),aVF:axisPolarity(90-axisDegrees),II:lead2Polarity(axisDegrees)};
    const axisLeads=buildAxisLeads(axisDegrees);
    const beats=createBeats(values,key);
    values.sixSecondCount=beats.filter(beat=>beat.rPeak>=0&&beat.rPeak<6000).length;
    challenge={key,lead,gain,speed,smallMs:unit,values,beats,axisLeads,view:task.view,exercise:null};
    solutionShown=false;calipersVisible=false;cursor={a:0,b:0};dragging=null;
    $('#measurement-task-title').textContent=task.title;
    $('#measurement-distance').textContent='Enter your calculations first';
    $('#measurement-feedback').textContent='';
    $('#measurement-feedback').classList.remove('is-correct','is-incorrect');
    $('#measurement-solution').hidden=true;$('#measurement-solution').textContent='';
    $('#measurement-show-answer').hidden=true;$('#measurement-next').hidden=true;
    $('#measurement-check').disabled=false;
    $('#measurement-show-answer').textContent='Show worked solution';
    $('#measurement-speed').disabled=Boolean(task.fixedSpeed);
    $('#measurement-view').disabled=task.view==='12lead';
    $('#measurement-speed-note').textContent=speed+' mm/s · 1 small square = '+unit+' ms · 5 small squares = '+unit*5+' ms';
    const gainNote=$('#measurement-gain-note');if(gainNote)gainNote.textContent=gain+' mm/mV · '+gain+' mm vertically = 1 mV';
    $('#measurement-stats').textContent='Problems checked: '+checkedCount+' · Fully correct: '+accurateCount;
    const view=task.view==='12lead'?'12lead':$('#measurement-view').value;
    if(key==='axis'||key==='progression'||key==='integrated')$('#measurement-view').value='12lead';
    challenge.view=($('#measurement-view').value==='12lead'||task.view==='12lead')?'12lead':'single';
    $('#measurement-lead-note').textContent=challenge.view==='12lead'
      ?'12-lead overview · standard 3 × 4 layout plus a continuous Lead II rhythm strip'
      :'Selected lead: '+lead+' · Use the grid and the displayed paper calibration';
    $('#measurement-lead').value=lead;
    buildExercise();
    renderECG();
  }

  function gaussian(t,center,sigma){
    const z=(t-center)/sigma;
    return Math.exp(-.5*z*z);
  }
  function waveAt(t,beat,leadData,leadName){
    const p=leadData,c=challenge.caseDef;
    const qrsLength=challenge.values.qrsMs||90;
    const qCenter=beat.qrsStart+qrsLength*.12;
    const rCenter=beat.qrsStart+qrsLength*.39;
    const sCenter=beat.qrsStart+qrsLength*.68;
    const tStart=beat.qrsEnd+36;
    const tCenter=beat.qrsEnd+Math.max(65,(beat.tEnd-beat.qrsEnd)*.55);
    let mv=0;
    if(!c?.pIndependent&&c?.pPresent!==false&&beat.pStart!=null){
      const pCenter=beat.pStart+(challenge.values.pMs*.52);
      mv+=(p.p??0)*gaussian(t,pCenter,Math.max(12,challenge.values.pMs/3.1));
    }else if(!c&&beat.pStart!=null){
      const pCenter=beat.pStart+(challenge.values.pMs*.52);
      mv+=(p.p??0)*gaussian(t,pCenter,Math.max(14,challenge.values.pMs/3.1));
    }
    mv+=(p.q??0)*gaussian(t,qCenter,Math.max(6,qrsLength*.065));
    mv+=(p.r??0)*gaussian(t,rCenter,Math.max(8,qrsLength*.085));
    mv+=(p.s??0)*gaussian(t,sCenter,Math.max(8,qrsLength*.075));
    if(p.rPrime)mv+=p.rPrime*gaussian(t,beat.qrsStart+qrsLength*.86,Math.max(7,qrsLength*.065));
    if(p.sTail)mv+=p.sTail*gaussian(t,beat.qrsStart+qrsLength*.90,Math.max(8,qrsLength*.10));
    if(p.rNotch)mv+=p.rNotch*gaussian(t,beat.qrsStart+qrsLength*.62,Math.max(5,qrsLength*.04));
    if(p.delta)mv+=p.delta*gaussian(t,beat.qrsStart-5,18);
    if(p.jNotch)mv+=p.jNotch*gaussian(t,beat.qrsEnd+3,7);
    if(c?.morphology==='wpw'&&p.delta)mv+=p.delta*.32*gaussian(t,beat.qrsStart+17,19);
    if(beat.pStart!=null&&p.prDep&&t>=beat.pStart+challenge.values.pMs+4&&t<beat.qrsStart-2)mv+=p.prDep;
    if(p.st){const stStart=beat.qrsEnd+8;const stEnd=Math.max(stStart+55,tCenter-Math.max(24,(tCenter-(beat.qrsEnd+36))*.55));if(t>=stStart&&t<=stEnd){const progress=(t-stStart)/Math.max(1,stEnd-stStart);const shape=p.coved?1-.68*progress:(p.concave||c?.morphology==='pericarditis')?.82+.18*Math.sin(Math.PI*progress):1;mv+=p.st*shape;}}
    if(c?.atrialFibrillation&&['II','III','aVF','V1'].includes(leadName)){
      mv+=.06*Math.sin(t/23)+.04*Math.sin(t/11.5);
    }
    if(c?.retrogradeP&&['II','III','aVF'].includes(leadName)){
      mv-=.075*gaussian(t,beat.qrsEnd+38,12);
    }
    const tWidthScale=p.tWidth||1;
    const tLeft=Math.max(12,((tCenter-tStart)/3.4)*tWidthScale);
    const tRight=Math.max(14,((beat.tEnd-tCenter)/3.1)*tWidthScale);
    const sigma=t<tCenter?tLeft:tRight;
    mv+=(p.t??0)*gaussian(t,tCenter,sigma);
    if(p.u)mv+=p.u*gaussian(t,beat.tEnd+65,18);
    mv+=.004*Math.sin(t/260);
    return mv;
  }
  function pathForLead(lead,startMs,durationMs,baseline,xOffset=48){
    const data=getLeadData(lead),samples=Math.ceil(durationMs/2),parts=[];
    const xScale=challenge.speed/1000*SCALE;
    for(let i=0;i<=samples;i++){
      const t=startMs+durationMs*i/samples;
      let mv=0;
      for(const beat of challenge.beats){
        if(t>(beat.pStart==null?beat.qrsStart-120:beat.pStart-100)&&t<beat.tEnd+180)mv+=waveAt(t,beat,data,lead);
      }
      if(challenge.caseDef?.pIndependent){
        const pInterval=60000/challenge.caseDef.pRateBpm;
        for(let pStart=220;pStart<10000;pStart+=pInterval){mv+=(data.p??.1)*gaussian(t,pStart+36,13);}
      }
      const x=xOffset+(t-startMs)*xScale,y=baseline-mv*challenge.gain*SCALE;
      parts.push((i===0?'M ':'L ')+x.toFixed(2)+' '+y.toFixed(2));
    }
    return parts.join(' ');
  }
  function gridDefs(width,height){
    return '<defs><pattern id="measure-small-grid" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M 4 0 L 0 0 0 4" fill="none" stroke="var(--ecg-paper-grid-small,rgba(198,103,126,.18))" stroke-width=".4"/></pattern><pattern id="measure-large-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--ecg-paper-grid-major,rgba(174,76,100,.30))" stroke-width=".8"/></pattern></defs>'+
      '<rect x="0" y="0" width="'+width+'" height="'+height+'" fill="var(--ecg-paper-fill,#fffaf7)"/>'+
      '<rect x="0" y="0" width="'+width+'" height="'+height+'" fill="url(#measure-small-grid)"/>'+
      '<rect x="0" y="0" width="'+width+'" height="'+height+'" fill="url(#measure-large-grid)"/>';
  }
  function calibrationPulse(baseline){
    const height=challenge.gain*SCALE,width=5*SCALE;
    return '<path d="M 6 '+baseline+' h6 v-'+height+' h'+width+' v'+height+' h6" fill="none" class="measurement-baseline" style="stroke:#303a38;stroke-width:1.8;stroke-dasharray:none;opacity:1"/>';
  }
  function secondMarkers(left,durationMs,labelY,tickTop,tickBottom){
    let html='';
    for(let ms=1000;ms<=durationMs;ms+=1000){
      const x=left+(ms/1000)*challenge.speed*SCALE;
      html+='<line x1="'+x+'" x2="'+x+'" y1="'+tickTop+'" y2="'+tickBottom+'" stroke="#8d756b" stroke-width="1" stroke-dasharray="2 2" class="measurement-second-marker"/>';
      html+='<text x="'+x+'" y="'+labelY+'" text-anchor="middle" fill="#68757b" font-size="9" font-family="Arial,sans-serif" class="measurement-second-label">'+(ms/1000)+'s</text>';
    }
    return html;
  }
  function renderSingleLead(){
    const duration=10000,left=48,width=68+duration*challenge.speed/1000*SCALE,height=230,baseline=126;
    let html=gridDefs(width,height);
    html+='<line x1="'+left+'" x2="'+(width-20)+'" y1="'+baseline+'" y2="'+baseline+'" class="measurement-baseline"/>';
    html+='<text x="'+left+'" y="15" class="measurement-lead-label">LEAD '+challenge.lead+' · 10-SECOND RHYTHM STRIP</text>';
    html+='<text x="'+(width-20)+'" y="15" text-anchor="end" class="measurement-scale-label">'+challenge.speed+' mm/s · '+challenge.gain+' mm/mV</text>';
    let sixSecondWindow='';
    if(challenge.key==='rate-6sec'){
      const x0=left,x1=left+6000*challenge.speed/1000*SCALE;
      sixSecondWindow='<rect x="'+x0+'" y="20" width="'+(x1-x0)+'" height="190" class="measurement-six-second-window"/>';
    }
    html+=sixSecondWindow;
    html+=secondMarkers(left,duration,45,22,35);
    html+=calibrationPulse(baseline);
    if(challenge.key==='rate-6sec'){
      const x0=left,x1=left+6000*challenge.speed/1000*SCALE;
      html+='<line x1="'+x0+'" x2="'+x0+'" y1="22" y2="205" class="measurement-window-edge"/><line x1="'+x1+'" x2="'+x1+'" y1="22" y2="205" class="measurement-window-edge"/>';
      html+='<text x="'+((x0+x1)/2)+'" y="61" text-anchor="middle" class="measurement-window-label">COUNT QRS COMPLEXES IN THIS 6-SECOND WINDOW</text>';
    }
    html+='<path d="'+pathForLead(challenge.lead,0,duration,baseline,left)+'" class="measurement-wave"/>';
    if(calipersVisible){
      html+=cursorMarkup('a')+cursorMarkup('b');
    }
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    svg.style.width=width+'px';svg.style.minWidth=width+'px';svg.style.height=height+'px';
    svg.innerHTML=html;
    svg.setAttribute('aria-label','Synthetic 10-second Lead '+challenge.lead+' ECG rhythm strip for measurement practice.');
    if(calipersVisible){updateCursorPositions();bindCalipers();}
  }
  function render12Lead(){
    const segmentMs=2500,segmentWidth=segmentMs*challenge.speed/1000*SCALE,leftMargin=48;
    const width=68+segmentWidth*4,height=540;
    let html=gridDefs(width,height);
    html+='<text x="'+leftMargin+'" y="15" class="measurement-lead-label">12-LEAD ECG · STANDARD 3 × 4 DISPLAY</text>';
    html+='<text x="'+(width-20)+'" y="15" text-anchor="end" class="measurement-scale-label">'+challenge.speed+' mm/s · '+challenge.gain+' mm/mV</text>';
    html+=secondMarkers(leftMargin,10000,25,29,37);
    const rowHeight=105,firstTop=28;
    LEAD_ROWS.forEach((row,rowIndex)=>{
      const rowTop=firstTop+rowIndex*rowHeight,baseline=rowTop+58;
      html+=calibrationPulse(baseline);
      row.forEach((lead,col)=>{
        const left=leftMargin+col*segmentWidth;
        if(col>0)html+='<line x1="'+left+'" x2="'+left+'" y1="'+rowTop+'" y2="'+(rowTop+98)+'" class="measurement-column-separator"/>';
        html+='<text x="'+(left+3)+'" y="'+(rowTop+12)+'" class="measurement-lead-label">'+lead+'</text>';
        html+='<line x1="'+left+'" x2="'+(left+segmentWidth)+'" y1="'+baseline+'" y2="'+baseline+'" class="measurement-baseline"/>';
        html+='<path d="'+pathForLead(lead,col*segmentMs,segmentMs,baseline,left)+'" class="measurement-wave"/>';
      });
    });
    const rhythmTop=365,rhythmBase=425,rhythmWidth=segmentWidth*4;
    const rhythmLead=challenge.lead||'II';
    html+=calibrationPulse(rhythmBase);
    html+='<line x1="'+leftMargin+'" x2="'+(leftMargin+rhythmWidth)+'" y1="'+rhythmBase+'" y2="'+rhythmBase+'" class="measurement-baseline"/>';
    html+='<text x="'+(leftMargin+3)+'" y="'+(rhythmTop+12)+'" class="measurement-lead-label">'+rhythmLead+' · CONTINUOUS RHYTHM STRIP</text>';
    html+='<path d="'+pathForLead(rhythmLead,0,10000,rhythmBase,leftMargin)+'" class="measurement-wave"/>';
    html+='<text x="'+leftMargin+'" y="520" class="measurement-scale-label">Each column = 2.5 seconds · Lead '+rhythmLead+' rhythm strip = 10 seconds · Same teaching calibration throughout</text>';
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    svg.style.width=width+'px';svg.style.minWidth=width+'px';svg.style.height=height+'px';
    svg.innerHTML=html;
    svg.setAttribute('aria-label','Twelve-lead teaching ECG in a standard three-row by four-column layout with a continuous '+(challenge.lead||'II')+' rhythm strip.');
  }
  function renderECG(){
    root.querySelector('.measurement-workspace').classList.toggle('measurement-workspace-wide',challenge.view==='12lead');
    const rhythmLead=challenge.lead||'II';
    $('#measurement-view-label').textContent=challenge.caseDef
      ?'12-LEAD CLINICAL CASE · 3 × 4 + LONG '+rhythmLead
      :challenge.view==='12lead'?'12-LEAD OVERVIEW · 3 × 4 + LONG '+rhythmLead:'LEAD '+challenge.lead+' · COUNT THE GRID YOURSELF';
    if(challenge.caseDef)$('#measurement-lead-note').textContent=(challenge.caseDef.ageGroup==='paediatric'
      ?'Paediatric 12-lead ECG · use age-specific reference ranges; do not apply adult limits.'
      :'Adult 12-lead ECG · inspect the full distribution of rhythm, conduction and ST-T changes.')+' Long rhythm strip: '+rhythmLead+'.';
    else if(challenge.key==='axis')$('#measurement-lead-note').textContent='12-lead overview · inspect Leads I, II and aVF together for the adult axis quadrant exercise. Long rhythm strip: '+rhythmLead+'.';
    else if(challenge.key==='progression')$('#measurement-lead-note').textContent='12-lead overview · compare R-wave height across V1–V6. Long rhythm strip: '+rhythmLead+'.';
    else if(challenge.key==='integrated')$('#measurement-lead-note').textContent='12-lead overview · work through the rate and interval calculations from the tracing. Long rhythm strip: '+rhythmLead+'.';
    else $('#measurement-lead-note').textContent=challenge.view==='12lead'
      ?'12-lead overview · standard 3 × 4 display with a continuous '+rhythmLead+' rhythm strip.'
      :'Selected lead: '+challenge.lead+' · choose a lead with clear wave boundaries for the measurement.';
    if(challenge.view==='12lead')render12Lead();
    else renderSingleLead();
  }

  function cursorMarkup(which){
    const pos=cursor[which],label=which.toUpperCase();
    return '<g class="measurement-cursor" data-cursor="'+which+'" tabindex="0" role="slider" aria-label="Comparison caliper '+label+'"><line x1="'+pos+'" x2="'+pos+'" y1="20" y2="205"></line><circle cx="'+pos+'" cy="28" r="9"></circle><text x="'+pos+'" y="31" text-anchor="middle">'+label+'</text></g>';
  }
  function updateCursorPositions(){
    for(const which of ['a','b']){
      const group=svg.querySelector('[data-cursor="'+which+'"]');
      if(!group)continue;
      group.querySelector('line').setAttribute('x1',cursor[which]);
      group.querySelector('line').setAttribute('x2',cursor[which]);
      group.querySelector('circle').setAttribute('cx',cursor[which]);
      group.querySelector('text').setAttribute('x',cursor[which]);
    }
  }
  function svgPoint(event){
    const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
    return point.matrixTransform(svg.getScreenCTM().inverse());
  }
  function bindCalipers(){
    svg.querySelectorAll('[data-cursor]').forEach(group=>{
      group.addEventListener('pointerdown',event=>{
        event.preventDefault();dragging=group.dataset.cursor;svg.setPointerCapture(event.pointerId);
      });
      group.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
        event.preventDefault();cursor[group.dataset.cursor]=clamp(cursor[group.dataset.cursor]+(event.key==='ArrowLeft'?-1:1),20,svg.viewBox.baseVal.width-20);
        updateCursorPositions();
      });
    });
  }
  svg.addEventListener('pointermove',event=>{
    if(!dragging)return;
    const point=svgPoint(event);
    cursor[dragging]=clamp(point.x,20,svg.viewBox.baseVal.width-20);
    updateCursorPositions();
  });
  svg.addEventListener('pointerup',()=>{dragging=null;});
  svg.addEventListener('pointercancel',()=>{dragging=null;});

  function numericInput(id){
    const value=$(id)?.value.trim();
    return value===''||value===undefined?null:Number(value);
  }
  function checkExercise(){
    if(!challenge||!challenge.exercise)return;
    if(challenge.caseDef){
      if(challenge.clinicalStage==='measurements')checkClinicalMeasurements();
      else submitClinicalInterpretation();
      return;
    }
    const config=challenge.exercise,checks=[],failed=[];
    const dynamicExpected={...config.expected};
    const readNumber=id=>numericInput('#'+id);
    const validPositive=value=>value!==null&&Number.isFinite(value)&&value>0;

    // Grade a calculation against the measurement the learner actually entered.
    // The entered count is still checked separately against the ECG trace reference.
    challenge.submittedCalculationReview='';
    if(challenge.key==='rate-300'){
      const measuredLargeSquares=readNumber('measurement-large-count');
      dynamicExpected['measurement-rate-answer']=validPositive(measuredLargeSquares)
        ?300/measuredLargeSquares:NaN;
      if(validPositive(measuredLargeSquares)){
        challenge.submittedCalculationReview='From your entered measurement: HR = 300 ÷ '+fmt(measuredLargeSquares)+' = '+fmt(300/measuredLargeSquares)+' bpm.';
      }
    }else if(challenge.key==='rate-1500'){
      const measuredSmallSquares=readNumber('measurement-square-count');
      dynamicExpected['measurement-rate-answer']=validPositive(measuredSmallSquares)
        ?1500/measuredSmallSquares:NaN;
      if(validPositive(measuredSmallSquares)){
        challenge.submittedCalculationReview='From your entered measurement: HR = 1500 ÷ '+fmt(measuredSmallSquares)+' = '+fmt(1500/measuredSmallSquares)+' bpm.';
      }
    }else if(challenge.key==='rr-interval'){
      const measuredSmallSquares=readNumber('measurement-square-count');
      const measuredRRms=validPositive(measuredSmallSquares)
        ?measuredSmallSquares*challenge.smallMs:NaN;
      dynamicExpected['measurement-duration-answer']=measuredRRms;
      dynamicExpected['measurement-rate-answer']=Number.isFinite(measuredRRms)&&measuredRRms>0
        ?60000/measuredRRms:NaN;
      if(Number.isFinite(measuredRRms)&&measuredRRms>0){
        challenge.submittedCalculationReview='From your entered measurement: RR = '+fmt(measuredSmallSquares)+' × '+challenge.smallMs+' = '+fmt(measuredRRms)+' ms; HR = 60,000 ÷ '+fmt(measuredRRms)+' = '+fmt(60000/measuredRRms)+' bpm.';
      }
    }else if(challenge.key==='rate-6sec'){
      const measuredQRSCount=readNumber('measurement-complex-count');
      dynamicExpected['measurement-rate-answer']=measuredQRSCount!==null&&Number.isFinite(measuredQRSCount)
        ?measuredQRSCount*10:NaN;
      if(measuredQRSCount!==null&&Number.isFinite(measuredQRSCount)){
        challenge.submittedCalculationReview='From your entered measurement: HR = '+fmt(measuredQRSCount)+' QRS complexes × 10 = '+fmt(measuredQRSCount*10)+' bpm.';
      }
    }

    const failedIds=[];
    config.fields.forEach(field=>{
      const input=$('#'+field.id),expected=dynamicExpected[field.id];
      let correct=false;
      if(field.type==='select')correct=input.value===expected;
      else{
        const value=readNumber(field.id);
        const tolerance=config.tolerances[field.id]||0;
        correct=value!==null&&Number.isFinite(value)&&Number.isFinite(expected)
          &&Math.abs(value-expected)<=tolerance+1e-9;
      }
      input.classList.toggle('is-correct',correct);
      input.classList.toggle('is-incorrect',!correct);
      checks.push(correct);
      if(!correct){failed.push(field.label);failedIds.push(field.id);}
    });
    const allCorrect=checks.every(Boolean);
    checkedCount++;
    if(allCorrect)accurateCount++;
    $('#measurement-distance').textContent=allCorrect?'All '+checks.length+' entries correct':failed.length+' item(s) need correction';
    const measurementCountIds={
      'rate-300':'measurement-large-count',
      'rate-1500':'measurement-square-count',
      'rr-interval':'measurement-square-count',
      'rate-6sec':'measurement-complex-count'
    };
    const isHeartRateTask=Object.prototype.hasOwnProperty.call(measurementCountIds,challenge.key);
    const feedbackNotes=[];
    if(isHeartRateTask&&failedIds.includes(measurementCountIds[challenge.key])){
      feedbackNotes.push('The measured count is outside the accepted visual tolerance. Recheck the ECG grid and count.');
    }
    if(challenge.key==='rr-interval'&&failedIds.includes('measurement-duration-answer')){
      feedbackNotes.push('RR duration must equal your entered small-square count × '+challenge.smallMs+' ms.');
    }
    if(isHeartRateTask&&failedIds.includes('measurement-rate-answer')){
      feedbackNotes.push('Your heart-rate answer does not match the calculation from the measurement you entered. Recalculate it using that count or interval.');
    }
    $('#measurement-feedback').textContent=allCorrect
      ?(isHeartRateTask
        ?'Correct. Your count is within the accepted measurement tolerance, and the heart-rate calculation matches your own entered measurement.'
        :'All requested measurements and calculations are correct. You completed the full working, not just the final answer.')
      :(feedbackNotes.length
        ?feedbackNotes.join(' ')+' Incorrect entries: '+failed.join(', ')+'. Correct them and submit again.'
        :'Review the highlighted entries: '+failed.join(', ')+'. Correct the numbers and submit again. The worked solution stays hidden until you request it.');
    $('#measurement-feedback').classList.toggle('is-correct',allCorrect);
    $('#measurement-feedback').classList.toggle('is-incorrect',!allCorrect);
    $('#measurement-solution').dataset.formula=config.solution;
    $('#measurement-next').hidden=false;
    if(challenge.caseDef){
      $('#measurement-solution').hidden=false;
      $('#measurement-solution').textContent='CALCULATION REVIEW\n'+config.solution+'\n\n'+config.caseReport;
      $('#measurement-show-answer').hidden=true;
      $('#measurement-feedback').textContent=allCorrect
        ?'All measurements, calculations, classification, diagnosis and selected differential are correct. Review the case reasoning below.'
        :'Some entries need correction. The case review below shows the supported diagnosis and key differentials; use it to understand which ECG findings you missed.';
      $('#measurement-stats').textContent='Clinical cases attempted: '+checkedCount+' · Fully correct interpretations: '+accurateCount;
    }else{
      $('#measurement-show-answer').hidden=false;
      $('#measurement-stats').textContent='Problems checked: '+checkedCount+' · Fully correct: '+accurateCount;
    }
  }
  function showWorkedSolution(){
    if(!challenge||!challenge.exercise)return;
    solutionShown=!solutionShown;
    const intervalTasks=['p-duration','pr-interval','qrs-duration','qt-interval','rr-interval','rate-300','rate-1500'];
    calipersVisible=solutionShown&&intervalTasks.includes(challenge.key)&&challenge.view==='single';
    if(calipersVisible){
      const first=challenge.beats[0],second=challenge.beats[1];
      let start=first.pStart,end=first.qrsStart;
      if(challenge.key==='p-duration'){start=first.pStart;end=first.pStart+challenge.values.pMs;}
      else if(challenge.key==='pr-interval'){start=first.pStart;end=first.qrsStart;}
      else if(challenge.key==='qrs-duration'){start=first.qrsStart;end=first.qrsEnd;}
      else if(challenge.key==='qt-interval'){start=first.qrsStart;end=first.tEnd;}
      else if(challenge.key==='rr-interval'||challenge.key==='rate-300'||challenge.key==='rate-1500'){start=first.rPeak;end=second.rPeak;}
      const xScale=challenge.speed/1000*SCALE;
      cursor={a:48+start*xScale,b:48+end*xScale};
    }
    renderECG();
    $('#measurement-solution').hidden=!solutionShown;
    $('#measurement-solution').textContent=solutionShown
      ?challenge.exercise.solution+' '+(challenge.exercise.explanation||'')+(challenge.submittedCalculationReview?'\n\nYOUR CALCULATION FROM THE MEASUREMENT YOU ENTERED\n'+challenge.submittedCalculationReview:'')
      :'';
    $('#measurement-show-answer').textContent=solutionShown?'Hide worked solution':'Show worked solution';
    $('#measurement-feedback').textContent=solutionShown
      ?'Compare the worked calculation with your entries. Calipers are optional visual aids only; the assessed answer was entered by you.'
      :'The comparison guides are hidden. Continue practising from the ECG grid.';
  }

  function startNewChallengeForMode(mode){
    if(!Object.prototype.hasOwnProperty.call(measurementModeStates,mode))return;
    if(mode!==trainingMode){
      if(challenge)measurementModeStates[trainingMode]=captureTrainingModeState();
      const saved=measurementModeStates[mode];
      if(saved){
        restoreTrainingModeState(mode,saved);
      }else{
        trainingMode=mode;selectedTrainingMode=mode;challenge=null;
        challengeNumber=0;lastClinicalCaseId=null;clinicalDeck=[];clinicalDeckKey='';
        checkedCount=0;accurateCount=0;solutionShown=false;calipersVisible=false;cursor={a:0,b:0};
        applyTrainingMode(mode);
      }
    }
    // Explicit New Challenge replaces the current case immediately in either stage.
    createNewChallenge(mode);
  }

  function createNewChallenge(requestedMode=trainingMode){
    const mode=requestedMode||trainingMode;
    if(trainingMode!==mode){selectTrainingMode(mode);return;}
    selectedTrainingMode=mode;
    document.querySelectorAll('[data-challenge-mode]').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.challengeMode===mode));
    });
    if(mode!=='skills'){
      generateClinicalChallenge();
      return;
    }
    $('#measurement-task').disabled=false;
    const task=$('#measurement-task').value;
    if(task==='clinical-case')$('#measurement-task').value='pr-interval';
    const definition=TASKS[$('#measurement-task').value]||TASKS['pr-interval'];
    if(definition.fixedSpeed)$('#measurement-speed').value=String(definition.fixedSpeed);
    generateChallenge();
    $('#measurement-show-answer').textContent='Show worked solution';
  }

  document.querySelectorAll('[data-challenge-mode]').forEach(button=>{
    button.addEventListener('click',()=>selectTrainingMode(button.dataset.challengeMode));
  });

  const measurementPaper=root.querySelector('.measurement-strip-card');
  const paperViewport=root.querySelector('.measurement-strip-scroll');
  const paperZoomStage=root.querySelector('.measurement-paper-zoom-stage');
  const paperResetButton=$('#measurement-paper-reset');
  const paperExpandButton=$('#measurement-paper-expand');
  let paperZoom=1;
  let pinchStartDistance=0;
  let pinchStartZoom=1;
  let touchPanStart=null;
  let mousePanStart=null;
  const activeTouchPointers=new Map();
  const blockedTouchPointers=new Set();

  function paperPoint(clientX,clientY){
    const rect=paperViewport.getBoundingClientRect();
    if(measurementPaper.classList.contains('measurement-paper-rotated-landscape'))return{x:clientY-rect.top,y:rect.right-clientX};
    return{x:clientX-rect.left,y:clientY-rect.top};
  }
  function setPaperZoom(requestedZoom,clientX=null,clientY=null){
    const previousZoom=paperZoom;
    const nextZoom=Math.min(4,Math.max(measurementPaper.classList.contains('measurement-paper-immersive')?.5:1,requestedZoom));
    if(Math.abs(nextZoom-previousZoom)<0.002)return;
    let anchorX=null,anchorY=null;
    if(clientX!==null&&clientY!==null){
      const point=paperPoint(clientX,clientY);
      anchorX=(paperViewport.scrollLeft+point.x)/previousZoom;
      anchorY=(paperViewport.scrollTop+point.y)/previousZoom;
    }
    const renderedWidth=parseFloat(getComputedStyle(svg).width);
    const renderedHeight=parseFloat(getComputedStyle(svg).height);
    const basePaperWidth=(Number.isFinite(renderedWidth)?renderedWidth:paperZoomStage.getBoundingClientRect().width)/previousZoom;
    const basePaperHeight=(Number.isFinite(renderedHeight)?renderedHeight:svg.getBoundingClientRect().height)/previousZoom;
    paperZoom=nextZoom;
    if(Math.abs(paperZoom-1)>.005){
      paperZoomStage.style.width=String(Number((basePaperWidth*paperZoom).toFixed(2)))+'px';
      if(measurementPaper.classList.contains('measurement-paper-immersive')){
        svg.style.setProperty('--ecg-paper-w',String(Number((basePaperWidth*paperZoom).toFixed(2)))+'px');
        svg.style.setProperty('--ecg-paper-h',String(Number((basePaperHeight*paperZoom).toFixed(2)))+'px');
      }
    }else{
      paperZoomStage.style.removeProperty('width');
      svg.style.removeProperty('--ecg-paper-w');
      svg.style.removeProperty('--ecg-paper-h');
    }
    paperResetButton.hidden=Math.abs(paperZoom-1)<=.005;
    paperViewport.classList.toggle('measurement-strip-zoomed',paperZoom>1.005);
    if(anchorX!==null&&anchorY!==null){
      const point=paperPoint(clientX,clientY);
      paperViewport.scrollLeft=Math.max(0,anchorX*paperZoom-point.x);
      paperViewport.scrollTop=Math.max(0,anchorY*paperZoom-point.y);
    }
  }
  function canPanPaper(){return paperZoom>1.005||paperViewport.scrollWidth>paperViewport.clientWidth+1||paperViewport.scrollHeight>paperViewport.clientHeight+1;}
  function touchDistance(points){
    const dx=points[0].x-points[1].x;
    const dy=points[0].y-points[1].y;
    return Math.hypot(dx,dy);
  }
  function captureTouchPointer(pointerId){
    try{paperViewport.setPointerCapture(pointerId);}catch(error){}
  }
  function beginTouchPan(point,pointerId){
    touchPanStart={x:point.x,y:point.y,left:paperViewport.scrollLeft,top:paperViewport.scrollTop};
    paperViewport.classList.add('measurement-paper-pointer-gesture','measurement-paper-panning');
    captureTouchPointer(pointerId);
  }
  function preventGestureDefault(event){
    if(event.cancelable)event.preventDefault();
  }
  function blockTouchGesture(pointerId){
    activeTouchPointers.forEach((point,id)=>blockedTouchPointers.add(id));
    activeTouchPointers.clear();
    blockedTouchPointers.add(pointerId);
    pinchStartDistance=0;
    touchPanStart=null;
    paperViewport.classList.add('measurement-paper-pointer-gesture');
    paperViewport.classList.remove('measurement-paper-panning');
  }
  function beginTouchPointer(event){
    if(event.pointerType!=='touch')return false;
    if(blockedTouchPointers.size||event.target.closest?.('.measurement-cursor')){
      blockTouchGesture(event.pointerId);
      return true;
    }
    activeTouchPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(activeTouchPointers.size===1){
      pinchStartDistance=0;
      pinchStartZoom=paperZoom;
      if(canPanPaper()){
        beginTouchPan({x:event.clientX,y:event.clientY},event.pointerId);
        preventGestureDefault(event);
      }
    }else if(activeTouchPointers.size===2){
      const points=[...activeTouchPointers.values()];
      pinchStartDistance=Math.max(1,touchDistance(points));
      pinchStartZoom=paperZoom;
      touchPanStart=null;
      paperViewport.classList.add('measurement-paper-pointer-gesture','measurement-paper-panning');
      activeTouchPointers.forEach((point,id)=>captureTouchPointer(id));
      preventGestureDefault(event);
    }
    return true;
  }
  function moveTouchPointer(event){
    if(blockedTouchPointers.has(event.pointerId))return true;
    if(event.pointerType!=='touch'||!activeTouchPointers.has(event.pointerId))return false;
    activeTouchPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(activeTouchPointers.size===2&&pinchStartDistance){
      const points=[...activeTouchPointers.values()];
      const distance=Math.max(1,touchDistance(points));
      const clientX=(points[0].x+points[1].x)/2;
      const clientY=(points[0].y+points[1].y)/2;
      setPaperZoom(pinchStartZoom*(distance/pinchStartDistance),clientX,clientY);
      preventGestureDefault(event);
      return true;
    }
    if(activeTouchPointers.size===1&&touchPanStart){
      const dx=event.clientX-touchPanStart.x,dy=event.clientY-touchPanStart.y;
      if(measurementPaper.classList.contains('measurement-paper-rotated-landscape')){
        paperViewport.scrollLeft=touchPanStart.left-dy;
        paperViewport.scrollTop=touchPanStart.top+dx;
      }else{
        paperViewport.scrollLeft=touchPanStart.left-dx;
        paperViewport.scrollTop=touchPanStart.top-dy;
      }
      preventGestureDefault(event);
    }
    return true;
  }
  function finishTouchPointer(event){
    if(blockedTouchPointers.has(event.pointerId)){
      blockedTouchPointers.delete(event.pointerId);
      if(!blockedTouchPointers.size)paperViewport.classList.remove('measurement-paper-pointer-gesture','measurement-paper-panning');
      return true;
    }
    if(!activeTouchPointers.has(event.pointerId))return false;
    activeTouchPointers.delete(event.pointerId);
    const remaining=[...activeTouchPointers.entries()];
    if(remaining.length===1){
      pinchStartDistance=0;
      const [pointerId,point]=remaining[0];
      touchPanStart=null;
      if(canPanPaper())beginTouchPan(point,pointerId);
      else paperViewport.classList.remove('measurement-paper-panning');
    }else if(remaining.length===0){
      pinchStartDistance=0;
      touchPanStart=null;
      paperViewport.classList.remove('measurement-paper-pointer-gesture','measurement-paper-panning');
    }else{
      const points=remaining.map(([id,point])=>point);
      pinchStartDistance=Math.max(1,touchDistance(points));
      pinchStartZoom=paperZoom;
    }
    return true;
  }

  paperViewport.addEventListener('pointerdown',event=>{
    if(beginTouchPointer(event))return;
    if(event.pointerType!=='mouse'||!event.isPrimary||event.button!==0)return;
    if(event.target.closest?.('.measurement-cursor'))return;
    const canScroll=paperZoom>1.005||
      paperViewport.scrollWidth>paperViewport.clientWidth+1||
      paperViewport.scrollHeight>paperViewport.clientHeight+1;
    if(!canScroll)return;
    mousePanStart={pointerId:event.pointerId,x:event.clientX,y:event.clientY,
      left:paperViewport.scrollLeft,top:paperViewport.scrollTop};
    paperViewport.classList.add('measurement-paper-panning');
    try{paperViewport.setPointerCapture(event.pointerId);}catch(error){}
    event.preventDefault();
  });
  paperViewport.addEventListener('pointermove',event=>{
    if(moveTouchPointer(event))return;
    if(!mousePanStart||event.pointerId!==mousePanStart.pointerId)return;
    const dx=event.clientX-mousePanStart.x,dy=event.clientY-mousePanStart.y;
    if(measurementPaper.classList.contains('measurement-paper-rotated-landscape')){
      paperViewport.scrollLeft=mousePanStart.left-dy;
      paperViewport.scrollTop=mousePanStart.top+dx;
    }else{
      paperViewport.scrollLeft=mousePanStart.left-dx;
      paperViewport.scrollTop=mousePanStart.top-dy;
    }
    event.preventDefault();
  });
  const finishMousePan=event=>{
    if(!mousePanStart||(event.pointerId!=null&&event.pointerId!==mousePanStart.pointerId))return;
    mousePanStart=null;
    paperViewport.classList.remove('measurement-paper-panning');
  };
  const finishPaperPointer=event=>{
    const wasTouch=finishTouchPointer(event);
    if(!wasTouch)finishMousePan(event);
  };
  paperViewport.addEventListener('pointerup',finishPaperPointer);
  paperViewport.addEventListener('pointercancel',finishPaperPointer);
  paperViewport.addEventListener('lostpointercapture',finishPaperPointer);
  paperResetButton.addEventListener('click',()=>{
    activeTouchPointers.clear();
    blockedTouchPointers.clear();
    pinchStartDistance=0;
    touchPanStart=null;
    mousePanStart=null;
    setPaperZoom(1);
    svg.style.removeProperty('--ecg-paper-w');
    svg.style.removeProperty('--ecg-paper-h');
    paperViewport.classList.remove('measurement-paper-pointer-gesture','measurement-paper-panning');
    paperViewport.scrollLeft=0;
    paperViewport.scrollTop=0;
  });

  function syncPaperOrientation(){
    if(!paperImmersiveActive)return;
    const portrait=window.matchMedia&&window.matchMedia('(orientation: portrait)').matches;
    const orientationType=screen.orientation?.type||'';
    const browserAlreadyLandscape=orientationType.startsWith('landscape');
    measurementPaper.classList.toggle('measurement-paper-rotated-landscape',Boolean(portrait&&!browserAlreadyLandscape));
  }
  async function enterPaperOnlyMode(){
    paperImmersiveActive=true;
    setPaperZoom(1);
    paperResetButton.hidden=false;
    measurementPaper.classList.add('measurement-paper-immersive');
    document.body.classList.add('measurement-paper-immersive-body');
    paperExpandButton.setAttribute('aria-pressed','true');
    paperExpandButton.textContent='Exit ECG paper';
    let enteredFullscreen=false;
    if(measurementPaper.requestFullscreen){
      try{await measurementPaper.requestFullscreen({navigationUI:'hide'});enteredFullscreen=true;}catch(error){}
    }
    if(enteredFullscreen&&screen.orientation?.lock){
      try{await screen.orientation.lock('landscape');}catch(error){}
    }
    syncPaperOrientation();
  }
  async function exitPaperOnlyMode(){
    paperImmersiveActive=false;
    paperResetButton.hidden=true;
    setPaperZoom(1);
    paperViewport.scrollTo({left:0,top:0,behavior:'auto'});
    measurementPaper.classList.remove('measurement-paper-immersive','measurement-paper-rotated-landscape');
    document.body.classList.remove('measurement-paper-immersive-body');
    paperExpandButton.setAttribute('aria-pressed','false');
    paperExpandButton.textContent='Expand ECG paper';
    try{screen.orientation?.unlock?.();}catch(error){}
    if(document.fullscreenElement){
      try{await document.exitFullscreen();}catch(error){}
    }
  }
  paperExpandButton.addEventListener('click',()=>{
    if(paperImmersiveActive)exitPaperOnlyMode();
    else enterPaperOnlyMode();
  });
  document.addEventListener('keydown',event=>{
    if(paperImmersiveActive&&event.key==='Escape'){
      event.preventDefault();
      exitPaperOnlyMode();
    }
  });
  document.addEventListener('fullscreenchange',()=>{
    if(paperImmersiveActive&&!document.fullscreenElement){
      paperImmersiveActive=false;
      paperResetButton.hidden=true;
      setPaperZoom(1);
      paperViewport.scrollTo({left:0,top:0,behavior:'auto'});
      measurementPaper.classList.remove('measurement-paper-immersive','measurement-paper-rotated-landscape');
      document.body.classList.remove('measurement-paper-immersive-body');
      paperExpandButton.setAttribute('aria-pressed','false');
      paperExpandButton.textContent='Expand ECG paper';
      try{screen.orientation?.unlock?.();}catch(error){}
    }else if(paperImmersiveActive)syncPaperOrientation();
  });
  window.addEventListener('resize',syncPaperOrientation);
  window.addEventListener('orientationchange',syncPaperOrientation);

  $('#measurement-age-group').addEventListener('change',()=>{
    challengeNumber=0;lastClinicalCaseId=null;clinicalDeck=[];clinicalDeckKey='';
    const ageGroup=$('#measurement-age-group').value||'adult';
    window.dispatchEvent(new CustomEvent('ecg:measurement-age-change',{detail:{ageGroup}}));
    if(trainingMode!=='skills'){
      measurementModeStates[trainingMode]=null;
      createNewChallenge();
    }
  });
  $('#measurement-task').addEventListener('change',()=>createNewChallenge('skills'));
  $('#measurement-speed').addEventListener('change',()=>{
    if(trainingMode!=='skills'&&challenge?.caseDef){refreshClinicalCalibration();return;}
    const task=TASKS[$('#measurement-task').value];
    if(task&&task.fixedSpeed)$('#measurement-speed').value=String(task.fixedSpeed);
    createNewChallenge();
  });
  $('#measurement-gain').addEventListener('change',()=>{
    if(trainingMode!=='skills'&&challenge?.caseDef){refreshClinicalCalibration();return;}
    createNewChallenge();
  });
  $('#measurement-lead').addEventListener('change',()=>{
    if(trainingMode!=='skills'&&challenge?.caseDef){
      challenge.lead=$('#measurement-lead').value||'II';
      renderECG();
      return;
    }
    createNewChallenge();
  });
  $('#measurement-view').addEventListener('change',()=>{
    if(challenge){challenge.view=$('#measurement-view').value;renderECG();}
  });
  root.querySelectorAll('[data-start-challenge]').forEach(button=>{
    button.addEventListener('click',()=>startNewChallengeForMode(button.dataset.startChallenge));
  });
  $('#measurement-check').addEventListener('click',()=>{
    if(challenge?.caseDef){checkClinicalMeasurements();return;}
    checkExercise();
  });
  $('#measurement-continue-interpretation').addEventListener('click',showClinicalInterpretation);
  $('#measurement-back-to-measurements').addEventListener('click',backToClinicalMeasurements);
  $('#measurement-submit-interpretation').addEventListener('click',submitClinicalInterpretation);
  $('#measurement-show-answer').addEventListener('click',showWorkedSolution);
  $('#measurement-next').addEventListener('click',()=>createNewChallenge(trainingMode));
  applyTrainingMode('skills');
  createNewChallenge();
}
