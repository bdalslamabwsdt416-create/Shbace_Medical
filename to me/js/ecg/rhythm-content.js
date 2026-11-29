// Course-led pediatric ECG rhythm interpretation content.
// Primary teaching source: University of Tripoli, ECG 5th Year 2026.
// Supplementary pediatric criteria are explicitly identified per topic.
export const RHYTHM_INTERPRETATIONS = [
  {
    id:"sinus", name:"Sinus rhythm", group:"core", category:"Sinus rhythms", mechanismId:"sinus",
    summary:"The sinus node initiates each beat; use this as the reference pattern.",
    fields:[
      ["Atrial rate","Equals the ventricular rate in ordinary 1:1 sinus conduction."],
      ["Ventricular rate","Interpret against the child's age and state; no single rate defines normality for every child."],
      ["Atrial rhythm","Regular, with possible age- and respiration-related variability."],
      ["Ventricular rhythm","Usually regular; mild respiratory variation may occur."],
      ["P waves","A consistent sinus P wave precedes each QRS; morphology and axis should fit sinus origin."],
      ["PR interval","Consistent beat-to-beat; assess against age- and rate-specific pediatric limits."],
      ["QRS","Usually narrow for age, with normal morphology and axis."],
      ["P:QRS relationship","One P wave conducts to each QRS (1:1)."]
    ],
    clues:["A sinus P before every QRS","Constant PR interval","No unexplained dropped beats"],
    differentials:["Ectopic atrial rhythm if P-wave morphology/axis differs","Sinus arrhythmia when R–R varies with respiration"],
    pediatric:"A child's normal rate varies with age, sleep, fever, crying and activity. Do not apply adult reference ranges.",
    sources:[["Course primary","ECG 5th Year 2026 · ECG reading and normal rhythm section"]]
  },
  {
    id:"sinus-tachy", name:"Sinus tachycardia", group:"core", category:"Sinus rhythms",
    summary:"A sinus response to a physiological or pathological stimulus; the rate often varies with the clinical state.",
    fields:[
      ["Atrial / ventricular rate","Both increased and usually equal with 1:1 conduction; judge by age and context, not a single cut-off."],
      ["Atrial rhythm","Sinus P waves; often varies as the stimulus changes."],
      ["Ventricular rhythm","Usually regular, but may vary with breathing, agitation, fever or treatment."],
      ["P waves","Normal sinus P waves before each QRS."],
      ["PR interval","Usually consistent and age-appropriate."],
      ["QRS","Usually narrow for age."],
      ["P:QRS relationship","1:1 sinus conduction."],
      ["Key interpretation","Look for a cause: fever, pain, crying, dehydration, hypovolaemia, hypoxia, anaemia or sepsis."]
    ],
    clues:["Normal sinus P-wave morphology","Rate commonly changes with the child's state","A plausible physiological or clinical trigger"],
    differentials:["SVT: often fixed, abrupt onset/offset, absent or abnormal P waves","Atrial tachycardia: abnormal atrial activation may precede each QRS"],
    pediatric:"2025 AHA/PALS uses infant rate usually below 220/min and child rate usually below 180/min as supportive clues for sinus tachycardia, not stand-alone diagnostic cut-offs. Assess age, P waves, R–R variability and clinical state.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF pp.53–54"],["Pediatric supplement","2025 AHA/AAP PALS tachyarrhythmia algorithm","https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/pediatric-advanced-life-support/"]]
  },
  {
    id:"svt", name:"Supraventricular tachycardia (SVT)", group:"core", category:"Tachyarrhythmias", mechanismId:"avnrt",
    summary:"A fast rhythm arising above the ventricles; AVNRT and AVRT are common re-entry mechanisms in children.",
    fields:[
      ["Atrial / ventricular rate","Usually rapid and often fixed. AHA/PALS supportive clues: usually ≥220/min in infants or ≥180/min in children."],
      ["Atrial rhythm","Often regular in re-entry SVT; atrial activity may be hidden or retrograde."],
      ["Ventricular rhythm","Typically very regular with little beat-to-beat variation."],
      ["P waves","May be absent, buried in QRS, or appear as retrograde P waves after QRS."],
      ["PR interval","Often not measurable during the tachycardia if P waves are hidden or retrograde."],
      ["QRS","Usually narrow; a wide QRS requires careful assessment and expert input."],
      ["P:QRS relationship","Depends on mechanism; often 1:1 in AVRT/AVNRT."],
      ["Key interpretation","A sudden onset/offset and fixed R–R intervals support re-entry; rate alone is not diagnostic."]
    ],
    clues:["Very regular R–R intervals","Abrupt start/termination or a history of sudden episodes","P waves absent, abnormal or retrograde"],
    differentials:["Sinus tachycardia: sinus P waves and usually more variability","Atrial flutter with fixed AV conduction","Atrial tachycardia"],
    pediatric:"In an infant, poor feeding, pallor, lethargy or irritability can be presenting features. Assess perfusion and cardiopulmonary compromise immediately.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.69"],["Pediatric supplement","2025 AHA/AAP PALS guidelines; RCH SVT guideline","https://www.rch.org.au/clinicalguide/guideline_index/Supraventricular_tachycardia_SVT/"]]
  },
  {
    id:"pac", name:"Premature atrial contraction (PAC)", group:"core", category:"Ectopic beats",
    summary:"An early atrial impulse interrupts the underlying rhythm.",
    fields:[
      ["Atrial rate","The ectopic atrial beat occurs earlier than the next expected sinus beat."],
      ["Ventricular rate","Usually a single early conducted beat; the overall average rate may be near baseline."],
      ["Atrial rhythm","Irregular because of the premature atrial beat."],
      ["Ventricular rhythm","An early QRS may be followed by a pause."],
      ["P waves","The premature P wave has a different shape or axis and may deform the preceding T wave."],
      ["PR interval","May differ from sinus PR depending on the ectopic focus and AV-node refractoriness."],
      ["QRS","Usually narrow if conducted normally; may be wide with aberrant conduction."],
      ["P:QRS relationship","Usually the premature P conducts to a QRS; a blocked PAC has no following QRS."]
    ],
    clues:["Early, differently shaped P wave","Premature beat occurs before the expected sinus beat","Usually narrow QRS if normally conducted"],
    differentials:["PVC: premature wide QRS without a preceding ectopic P","Sinus arrhythmia: gradual cycle-length variation rather than an isolated early atrial beat"],
    pediatric:"Isolated PACs can occur in otherwise well children. Frequent, complex or symptomatic ectopy requires clinical context and appropriate review.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.70"],["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"]]
  },
  {
    id:"pvc", name:"Premature ventricular contraction (PVC)", group:"core", category:"Ectopic beats",
    summary:"An early ventricular impulse activates the ventricles outside the normal His–Purkinje sequence.",
    fields:[
      ["Atrial rate","The sinus atrial rhythm may continue independently."],
      ["Ventricular rate","An isolated early ventricular beat; assess burden and pattern rather than a single rate."],
      ["Atrial rhythm","A sinus P wave may continue through the premature beat."],
      ["Ventricular rhythm","Interrupted by a premature beat; often followed by a compensatory pause."],
      ["P waves","No preceding P wave is usually responsible for the premature QRS."],
      ["PR interval","Not measurable for the ectopic ventricular beat."],
      ["QRS","Premature, broad and morphologically different from conducted sinus QRS; T wave is often discordant."],
      ["P:QRS relationship","The PVC is not normally preceded by a conducting sinus P; atrial activity may continue independently."]
    ],
    clues:["Premature broad QRS","Different QRS morphology from baseline beats","No preceding P wave linked to the ectopic beat"],
    differentials:["PAC with aberrancy: premature P wave usually precedes the wide QRS","Ventricular escape beat: late, not premature"],
    pediatric:"Assess symptoms, structural heart disease, exercise relation, frequency, morphology and family history. A single PVC is not equivalent to ventricular tachycardia.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.71"],["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"]]
  },
  {
    id:"flutter", name:"Atrial flutter", group:"core", category:"Atrial tachyarrhythmias", mechanismId:"flutter",
    summary:"Organised rapid atrial activation, commonly from a macro-re-entry circuit, with variable AV conduction.",
    fields:[
      ["Atrial rate","The college lecture gives approximately 300/min as a typical teaching value."],
      ["Ventricular rate","Variable according to AV conduction ratio; do not assume every case is 3:1."],
      ["Atrial rhythm","Regular, organised atrial activity."],
      ["Ventricular rhythm","Regular with fixed conduction; may be irregular when the AV ratio varies."],
      ["P waves","Separate sinus P waves are replaced by flutter (F) waves; a saw-tooth pattern may be visible."],
      ["PR interval","Not measured as a normal P-to-QRS interval when continuous flutter waves are present."],
      ["QRS","Often narrow unless there is aberrant conduction or a pre-existing bundle-branch pattern."],
      ["P:QRS relationship","Describe the AV conduction ratio (for example 2:1, 3:1 or variable) from the tracing."]
    ],
    clues:["Regular repetitive flutter waves","Atrial activity faster than the ventricular response","AV conduction ratio explains the ventricular rate"],
    differentials:["Atrial fibrillation: no organised repeating atrial waves; irregularly irregular ventricular response","Atrial tachycardia: discrete abnormal P waves may be present"],
    pediatric:"Post-operative atrial flutter can occur after congenital heart surgery. Assess haemodynamic status and obtain urgent pediatric cardiology input.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.73"],["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"]]
  },
  {
    id:"af", name:"Atrial fibrillation (AF)", group:"core", category:"Atrial tachyarrhythmias", mechanismId:"af",
    summary:"Disorganised atrial electrical activity produces an irregularly irregular ventricular response.",
    fields:[
      ["Atrial rate","Very rapid, disorganised atrial activity; the college lecture gives 350–600/min."],
      ["Ventricular rate","Variable; may be fast, controlled or slow depending on AV conduction and treatment."],
      ["Atrial rhythm","No organised repeating atrial rhythm."],
      ["Ventricular rhythm","Irregularly irregular."],
      ["P waves","No consistent discrete P waves; fibrillatory baseline may be present."],
      ["PR interval","Not measurable because there are no consistent P waves."],
      ["QRS","Usually narrow unless another conduction abnormality or aberrancy exists."],
      ["P:QRS relationship","No fixed P-to-QRS relationship."]
    ],
    clues:["Irregularly irregular R–R intervals","No consistent P waves","Fibrillatory baseline rather than organised flutter waves"],
    differentials:["Atrial flutter with variable block: organised repetitive F waves may be identified","Frequent PACs: discrete early P waves are present"],
    pediatric:"AF is uncommon in otherwise healthy children. Look for postoperative disease, congenital/structural disease, myocarditis or other underlying pathology; seek specialist input.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.73"],["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"]]
  },
  {
    id:"vt", name:"Ventricular tachycardia (VT)", group:"core", category:"Tachyarrhythmias",
    summary:"A rapid rhythm generated in the ventricles; wide-complex tachycardia must be assessed urgently.",
    fields:[
      ["Atrial rate","May be independent of the ventricular rhythm."],
      ["Ventricular rate","Rapid; determine from the actual tracing and clinical context."],
      ["Atrial rhythm","P waves may be present but dissociated from QRS complexes."],
      ["Ventricular rhythm","Often regular in monomorphic VT; polymorphic forms are not regular in the same way."],
      ["P waves","AV dissociation, capture beats or fusion beats support VT when present."],
      ["PR interval","Usually not meaningfully measurable if atria and ventricles are dissociated."],
      ["QRS","Wide and abnormal in morphology; describe mono- versus polymorphic pattern."],
      ["P:QRS relationship","May show AV dissociation rather than a fixed 1:1 relationship."]
    ],
    clues:["Wide-complex tachycardia","AV dissociation, capture or fusion beats","Underlying cardiac disease or clinical compromise increases concern"],
    differentials:["SVT with aberrant conduction","Antidromic AVRT / pre-excited rhythm"],
    pediatric:"Do not dismiss a wide-complex tachycardia. The 2025 AHA/AAP guideline notes SVT with aberrancy is a common pediatric cause, but expert assessment is essential; if compromise is present, follow the synchronized-cardioversion pathway.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.74"],["Pediatric supplement","2025 AHA/AAP PALS · wide-complex tachycardia recommendations","https://doi.org/10.1542/peds.2025-074351"]]
  },
  {
    id:"av1", name:"First-degree AV block", group:"core", category:"AV conduction", 
    summary:"Every atrial impulse conducts, but AV conduction is delayed.",
    fields:[
      ["Atrial / ventricular rate","Usually equal when every P wave conducts."],
      ["Atrial rhythm","Usually regular sinus rhythm."],
      ["Ventricular rhythm","Usually regular."],
      ["P waves","A P wave precedes every QRS."],
      ["PR interval","Constant and prolonged for the child's age and heart rate."],
      ["QRS","Often narrow; morphology depends on any co-existing conduction disease."],
      ["P:QRS relationship","1:1 conduction; no dropped QRS complexes."]
    ],
    clues:["Long but constant PR","Every P is followed by a QRS"],
    differentials:["Mobitz I: PR lengthens progressively before a dropped QRS","AV dissociation: atrial and ventricular activity are independent"],
    pediatric:"Do not apply a universal adult PR cut-off to all children; compare with age- and rate-specific pediatric reference values.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.76"]]
  },
  {
    id:"mobitz1", name:"Second-degree AV block · Mobitz I (Wenckebach)", group:"core", category:"AV conduction",
    summary:"Progressive AV conduction delay culminates in a non-conducted P wave.",
    fields:[
      ["Atrial rate","Usually regular."],
      ["Ventricular rate","Slower than the atrial rate because some P waves do not conduct."],
      ["Atrial rhythm","Usually regular."],
      ["Ventricular rhythm","Grouped beating; R–R intervals vary."],
      ["P waves","A regular P wave continues through the dropped beat."],
      ["PR interval","Progressively lengthens before one P wave fails to conduct; the cycle then resets."],
      ["QRS","Often narrow when the block is nodal; evaluate morphology and clinical setting."],
      ["P:QRS relationship","Intermittent non-conducted P waves."]
    ],
    clues:["PR gets longer beat by beat","A P wave is eventually not followed by QRS","Pattern repeats after the pause"],
    differentials:["Mobitz II: conducted PR intervals remain constant before a dropped beat","Blocked PAC: the early P wave is premature and has a different morphology"],
    pediatric:"The college lecture notes this may be seen after congenital heart surgery or in trained athletes; interpret symptoms, QRS width and clinical context.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.77"]]
  },
  {
    id:"mobitz2", name:"Second-degree AV block · Mobitz II", group:"core", category:"AV conduction",
    summary:"Intermittent failure of AV conduction occurs without progressive PR lengthening.",
    fields:[
      ["Atrial rate","Usually regular."],
      ["Ventricular rate","Slower than the atrial rate."],
      ["Atrial rhythm","Usually regular; P waves continue through dropped beats."],
      ["Ventricular rhythm","Irregular because QRS complexes are intermittently absent."],
      ["P waves","P waves retain their timing; some are not followed by a QRS."],
      ["PR interval","Constant for conducted beats, without progressive lengthening before the dropped QRS."],
      ["QRS","May be broad when infranodal disease is present; inspect morphology."],
      ["P:QRS relationship","Intermittent non-conducted P waves."]
    ],
    clues:["Constant PR on conducted beats","Unexpected dropped QRS","No progressive PR prolongation"],
    differentials:["Mobitz I: progressive PR lengthening","Complete AV block: no consistent relationship between P waves and QRS"],
    pediatric:"The college lecture describes Mobitz II as more concerning and potentially progressing to complete block. Obtain urgent expert/cardiology assessment.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.77"]]
  },
  {
    id:"av3", name:"Third-degree (complete) AV block", group:"core", category:"AV conduction",
    summary:"No atrial impulses conduct to the ventricles; an escape rhythm maintains ventricular activation.",
    fields:[
      ["Atrial rate","Usually faster than the ventricular escape rate."],
      ["Ventricular rate","Determined by the escape focus; often slower."],
      ["Atrial rhythm","P waves continue regularly."],
      ["Ventricular rhythm","Escape rhythm may be regular but independent of P waves."],
      ["P waves","P waves march through without a fixed relationship to QRS."],
      ["PR interval","No consistent PR interval; it varies because of AV dissociation."],
      ["QRS","May be narrow with a junctional escape or broad with a ventricular escape."],
      ["P:QRS relationship","Complete AV dissociation."]
    ],
    clues:["P waves and QRS complexes occur independently","Atrial rate exceeds ventricular escape rate in many cases","No fixed PR relationship"],
    differentials:["Mobitz II: some P waves still conduct","AV dissociation from interference may occur in other settings; interpret the full rhythm"],
    pediatric:"May be congenital or acquired. Assess symptoms, perfusion and ventricular escape rate; urgent pediatric cardiology review is required.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.78"],["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"]]
  },
  {
    id:"rbbb", name:"Right bundle branch block (RBBB)", group:"core", category:"Bundle branch block",
    summary:"Delayed right ventricular activation changes terminal QRS morphology.",
    fields:[
      ["Atrial / ventricular rate","Depends on the underlying rhythm."],
      ["Atrial rhythm","Read separately; often sinus."],
      ["Ventricular rhythm","Read separately; often regular if the underlying rhythm is sinus."],
      ["P waves / PR","Assess the underlying rhythm and age-specific PR interval."],
      ["QRS","Prolonged for age with a terminal rightward force; classic pattern may show rsR′ in V1–V2 and a broad terminal S in lateral leads."],
      ["P:QRS relationship","Usually preserved 1:1 in uncomplicated sinus rhythm."]
    ],
    clues:["RSR′ / rsR′ pattern in V1–V2","Broad terminal S in lateral leads","QRS duration assessed against pediatric age-specific limits"],
    differentials:["Normal right ventricular dominance in young infants","Ventricular hypertrophy or other causes of QRS widening"],
    pediatric:"Incomplete RBBB patterns can occur in children. Apply age-specific QRS and morphology criteria; postoperative CHD context matters.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.79"],["Pediatric supplement","RCH Basic paediatric ECG interpretation","https://www.rch.org.au/clinicalguide/guideline_index/Basic_Paediatric_ECG_interpretation/"]]
  },
  {
    id:"lbbb", name:"Left bundle branch block (LBBB)", group:"core", category:"Bundle branch block",
    summary:"Delayed left ventricular activation produces a broad, altered QRS pattern.",
    fields:[
      ["Atrial / ventricular rate","Depends on the underlying rhythm."],
      ["Atrial rhythm","Read separately; often sinus."],
      ["Ventricular rhythm","Read separately."],
      ["P waves / PR","Assess the underlying rhythm and age-specific PR interval."],
      ["QRS","Broad for age with delayed left ventricular activation; may show broad/notched R waves in I, aVL, V5–V6 and predominantly negative QRS in V1."],
      ["P:QRS relationship","Usually preserved 1:1 in uncomplicated sinus rhythm."]
    ],
    clues:["QRS duration is prolonged for age","Broad or notched lateral R waves","Predominantly negative QRS in V1"],
    differentials:["RBBB: terminal R′ in V1 with broad terminal S laterally","Ventricular rhythm or pacing"],
    pediatric:"LBBB is less common in children and warrants careful assessment of structural disease, postoperative history and the full ECG.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.79"],["Pediatric supplement","RCH Basic paediatric ECG interpretation","https://www.rch.org.au/clinicalguide/guideline_index/Basic_Paediatric_ECG_interpretation/"]]
  },
  {
    id:"vh", name:"Ventricular hypertrophy pattern", group:"core", category:"ECG patterns",
    summary:"A voltage and morphology pattern suggesting increased ventricular forces; it is not an arrhythmia.",
    fields:[
      ["Atrial / ventricular rate","Not defined by hypertrophy; interpret the underlying rhythm separately."],
      ["Atrial rhythm / P waves","Assess separately, including possible atrial enlargement clues."],
      ["PR interval","Assess separately against age- and rate-specific limits."],
      ["QRS","Assess age-specific voltage, axis, R/S pattern and precordial progression; look for associated ST–T strain changes."],
      ["P:QRS relationship","Depends on the underlying rhythm, not on hypertrophy itself."],
      ["Important limitation","A voltage criterion alone does not establish anatomical hypertrophy; integrate age, multiple leads, ECG pattern and echocardiographic/clinical context."]
    ],
    clues:["Age-adjusted increased voltage in more than one lead","Axis and R/S progression support the same chamber pattern","Possible associated repolarisation/strain changes"],
    differentials:["Normal age-related right ventricular dominance","Lead placement or calibration error","Conduction abnormality"],
    pediatric:"Normal voltages and axis change with age. Never apply adult Sokolow–Lyon thresholds indiscriminately to infants or children.",
    sources:[["Course primary","ECG 5th Year 2026 · PDF p.80"],["Pediatric supplement","RCH Basic paediatric ECG interpretation","https://www.rch.org.au/clinicalguide/guideline_index/Basic_Paediatric_ECG_interpretation/"]]
  },
  {
    id:"wpw", name:"Wolff–Parkinson–White (WPW) pattern", group:"supplement", category:"Pre-excitation",
    summary:"An accessory atrioventricular pathway pre-excites part of the ventricle during sinus rhythm.",
    fields:[
      ["Atrial / ventricular rate","Sinus rate depends on age; the pattern itself does not define tachycardia."],
      ["Atrial rhythm","Usually sinus in the resting ECG shown for pattern recognition."],
      ["Ventricular rhythm","Usually sinus and regular unless an arrhythmia occurs."],
      ["P waves","Sinus P waves precede the QRS."],
      ["PR interval","Short for age."],
      ["QRS","Delta wave (slurred initial upstroke) with a widened QRS."],
      ["P:QRS relationship","Usually 1:1 in sinus rhythm; the delta wave reflects early ventricular activation."]
    ],
    clues:["Short PR for age","Delta wave","Widened QRS"],
    differentials:["Short PR alone without delta wave is insufficient","Normal variant or technical artefact should be excluded"],
    pediatric:"The triad is required to identify a WPW pattern. A child with documented symptomatic tachyarrhythmia may have WPW syndrome and needs pediatric cardiology/electrophysiology review. Avoid AV-nodal-blocking drugs in pre-excited AF; urgent expert guidance is required.",
    sources:[["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"],["Pediatric supplement","RCH Basic paediatric ECG interpretation","https://www.rch.org.au/clinicalguide/guideline_index/Basic_Paediatric_ECG_interpretation/"]]
  },
  {
    id:"sinus-brady", name:"Sinus bradycardia", group:"supplement", category:"Sinus rhythms",
    summary:"A slow sinus rhythm; significance depends on age, state, perfusion and cause.",
    fields:[
      ["Atrial / ventricular rate","Slow for age; compare with the child's sleep/awake state and clinical condition."],
      ["Atrial rhythm","Sinus P waves at regular intervals; respiratory variability may be present."],
      ["Ventricular rhythm","Usually follows the atrial rhythm 1:1."],
      ["P waves","Normal sinus P waves before each QRS."],
      ["PR interval","Consistent and age-appropriate."],
      ["QRS","Usually narrow for age."],
      ["P:QRS relationship","1:1 unless another conduction disorder coexists."]
    ],
    clues:["Sinus P before each QRS","Rate is slow relative to age and clinical state","Assess whether the rate is appropriate during sleep or awake state"],
    differentials:["Junctional escape rhythm: absent or retrograde P waves","AV block: atrial impulses may fail to conduct"],
    pediatric:"A slow rate with poor perfusion is an emergency; correct oxygenation/ventilation and investigate reversible causes. The rhythm label alone does not determine treatment.",
    sources:[["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"],["Pediatric supplement","2025 AHA/AAP PALS guidelines","https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/pediatric-advanced-life-support/"]]
  },
  {
    id:"torsades", name:"Torsades de pointes", group:"supplement", category:"Ventricular arrhythmias",
    summary:"A polymorphic ventricular tachycardia associated with prolonged QT.",
    fields:[
      ["Atrial rate","Atrial activity may be independent and difficult to identify."],
      ["Ventricular rate","Rapid polymorphic ventricular rhythm; do not assign a single fixed rate from a schematic description."],
      ["Atrial / ventricular regularity","Ventricular morphology and axis appear to twist around the baseline."],
      ["P waves / PR","Often not consistently measurable during the episode."],
      ["QRS","Polymorphic wide-complex tachycardia with waxing/waning amplitude and axis."],
      ["P:QRS relationship","May show AV dissociation."]
    ],
    clues:["Polymorphic wide-complex tachycardia","Prolonged QT before the episode","Medication, electrolyte or congenital long-QT context"],
    differentials:["Other polymorphic VT","Ventricular fibrillation when organised QRS complexes are no longer discernible"],
    pediatric:"Treat as a potentially life-threatening ventricular rhythm. Management depends on pulse, perfusion and QT context; use pediatric resuscitation guidance and specialist support, not an adult rhythm card.",
    sources:[["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"],["Secondary review","ECG Facts Made Incredibly Quick · ventricular rhythm section"]]
  },
  {
    id:"vf", name:"Ventricular fibrillation (VF)", group:"supplement", category:"Ventricular arrhythmias",
    summary:"Chaotic ventricular electrical activity with no effective organised ventricular contraction.",
    fields:[
      ["Atrial / ventricular rate","Not meaningfully measurable as organised atrial or ventricular rates."],
      ["Atrial / ventricular regularity","Chaotic, disorganised waveform without organised QRS complexes."],
      ["P waves / PR","Not identifiable."],
      ["QRS","No consistent organised QRS complexes."],
      ["P:QRS relationship","No organised atrioventricular relationship."]
    ],
    clues:["Chaotic waveform","No organised QRS complexes","Clinical cardiac arrest / no effective pulse"],
    differentials:["Pulseless VT: organised wide complexes may remain","Asystole: no meaningful electrical activity"],
    pediatric:"VF is a cardiac-arrest rhythm: follow the pediatric cardiac-arrest/defibrillation algorithm immediately. This is not a routine rhythm-interpretation exercise.",
    sources:[["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"],["Secondary review","ECG Facts Made Incredibly Quick · ventricular rhythm section"]]
  },
  {
    id:"junctional", name:"Junctional rhythm", group:"supplement", category:"Junctional rhythms", mechanismId:"junctional",
    summary:"A subsidiary pacemaker in the AV-junctional region drives the rhythm; atrial activation may be retrograde.",
    fields:[["Rate","An adult junctional escape rhythm is commonly about 40-60/min; interpret children using age-specific references."],["Regularity","Usually regular when a single junctional focus drives the rhythm."],["P waves","May be absent, inverted before QRS, hidden within QRS, or inverted after QRS."],["PR / QRS","A measurable PR may be short when a retrograde P precedes QRS. QRS is usually narrow if His-Purkinje conduction is intact."],["P:QRS relationship","Atrial activation may be retrograde; timing and polarity depend on focus and conduction route."]],
    clues:["Regular escape rhythm","Absent or inverted retrograde P waves","Usually narrow QRS if conduction below the junction is intact"],
    differentials:["Sinus bradycardia: upright sinus P waves precede each QRS","Ventricular escape: usually broad QRS with a slower rate"],
    pediatric:"A junctional escape rate that seems slow by adult criteria needs age-specific interpretation in a child. Assess perfusion and the reason for sinus-node suppression.",
    sources:[["Supplementary rhythm reference","ECG Facts Made Incredibly Quick - junctional rhythm section"]]
  },
  {
    id:"sinus-arrest", name:"Sinus arrest", group:"supplement", category:"Sinus-node disorders", mechanismId:"sinus-arrest",
    summary:"The sinus node temporarily fails to generate an impulse, producing a pause without a sinus P wave.",
    fields:[["Atrial activity","No sinus P wave is generated during the pause."],["Ventricular response","No conducted QRS occurs during the pause unless a subsidiary escape beat appears."],["Pause timing","The pause is not necessarily an exact multiple of the preceding P-P interval; compare with sinoatrial exit block."],["Underlying rhythm","Sinus rhythm may resume after the pause."],["Clinical context","Assess symptoms, perfusion, medications, vagal triggers and reversible causes."]],
    clues:["A pause with absent P waves","No conducted QRS during the sinus pause","Sinus activity resumes or an escape beat appears"],
    differentials:["Sinoatrial exit block: pause may be an exact multiple of baseline P-P interval","Blocked PAC: an early abnormal P may be buried in the preceding T wave"],
    pediatric:"In children, assess age, sleep, vagal state, symptoms and perfusion. Pause duration alone does not establish the need for treatment.",
    sources:[["Supplementary rhythm reference","ECG Facts Made Incredibly Quick - sinus-node dysfunction section"]]
  },
  {
    id:"mat", name:"Multifocal atrial tachycardia (MAT)", group:"supplement", category:"Supraventricular arrhythmias", mechanismId:"mat",
    summary:"Three or more distinct atrial foci produce an irregular atrial tachycardia with changing P-wave morphologies.",
    fields:[["Atrial rate","Greater than 100/min by the conventional MAT definition."],["Regularity","Irregularly irregular atrial and usually ventricular rhythm."],["P waves","At least three distinct P-wave morphologies in the same lead, with an isoelectric baseline between P waves."],["PR interval","Variable because activation arises from different atrial sites."],["QRS","Usually narrow unless there is additional conduction disease or aberrancy."]],
    clues:["At least three distinct P-wave morphologies","Variable P-P and PR intervals","Irregular rhythm with an isoelectric baseline between P waves"],
    differentials:["Atrial fibrillation: no distinct organised P waves","Atrial flutter with variable block: repetitive organised flutter activity"],
    pediatric:"MAT is uncommon in children. Consider associated pulmonary or systemic illness and interpret the full tracing with clinical context.",
    sources:[["Supplementary rhythm reference","ECG Facts Made Incredibly Quick - multifocal atrial tachycardia section"]]
  }
];

export const COLLEGE_RHYTHM_CASES = [
  {
    id:"case-83", page:83, title:"Post-operative irregular tachyarrhythmia",
    patient:"13-year-old boy · one day after atrial septal defect repair · BP 90/56",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/college-case-83.jpg"),
    prompt:"Identify the rhythm and describe the atrial-to-ventricular relationship.",
    interpretation:"The strip appears to show organised repetitive flutter activity with variable ventricular conduction: an atrial flutter pattern with variable AV block. The R–R intervals vary because the AV node conducts a different proportion of atrial impulses.",
    diagnosis:"Atrial flutter with variable AV conduction (provisional visual interpretation of the supplied course figure).",
    reasoning:["Look for repeated saw-tooth atrial activity rather than discrete sinus P waves.","Compare the rapid, organised atrial activity with the slower ventricular response.","Variable R–R intervals suggest variable AV conduction rather than AF if organised flutter waves remain visible."],
    action:"Treat this as a potentially significant post-operative tachyarrhythmia. Assess airway, breathing, perfusion, mental status and blood pressure; attach continuous monitoring, obtain a 12-lead ECG and urgently involve pediatric cardiology. If cardiopulmonary compromise is present, synchronized cardioversion is the emergency pathway. If stable, rhythm conversion/antiarrhythmic strategy must be directed by the pediatric cardiology team.",
    caution:"BP 90/56 alone does not establish the child's haemodynamic status. The figure and vignette do not supply enough information to label him definitely unstable. The expected termination approach in a compromised child is synchronized cardioversion; do not treat the printed BP in isolation.",
    sources:["University of Tripoli · ECG 5th Year 2026 · PDF p.83","2025 AHA/AAP PALS · tachyarrhythmia with a pulse"]
  },
  {
    id:"case-84", page:84, title:"Recurrent SVT with a sinus-rhythm ECG",
    patient:"3-year-old boy · three SVT episodes in one month · HR 240/min during episodes · stable · terminated with IV adenosine",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/college-case-84.jpg"),
    prompt:"The ECG was recorded after the tachycardia stopped. Identify the resting ECG pattern and the likely substrate for recurrent SVT.",
    interpretation:"The resting tracing appears to show the classic pre-excitation combination: a short PR interval for age, a slurred initial QRS upstroke (delta wave), and a widened QRS.",
    diagnosis:"Wolff–Parkinson–White (WPW) pattern; with documented recurrent symptomatic SVT, this is clinically consistent with WPW syndrome.",
    reasoning:["Do not search for an ongoing SVT: the vignette states that the ECG was taken in sinus rhythm.","Measure PR against pediatric age-specific limits.","Identify the delta wave at the start of QRS and confirm QRS widening.","A short PR by itself is not enough; use the full triad."]
    ,
    action:"Document the pre-excitation pattern and arrange pediatric cardiology/electrophysiology assessment because the child has recurrent symptomatic episodes. A rhythm strip/12-lead during an episode is useful. Avoid unsupervised drug advice; treatment choices depend on the rhythm and whether pre-excited AF is present.",
    caution:"The pattern is visible on a small scanned college figure; exact PR and QRS measurements should be confirmed on the original tracing at known calibration.",
    sources:["University of Tripoli · ECG 5th Year 2026 · PDF p.84","RCH · Basic paediatric ECG interpretation"]
  },
  {
    id:"case-85", page:85, title:"An infant with poor feeding and a rapid rhythm",
    patient:"14-month-old girl · restlessness, frequent crying, lethargy and refusal to feed",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/college-case-85.jpg"),
    prompt:"Interpret the rhythm strip, then decide which bedside findings determine the immediate pathway.",
    interpretation:"The supplied strip shows a very rapid, regular tachycardia with narrow-appearing QRS complexes, compatible with SVT. The clinical symptoms are concerning and require immediate perfusion assessment.",
    diagnosis:"Probable supraventricular tachycardia (SVT), with possible cardiopulmonary compromise that must be assessed immediately.",
    reasoning:["Check regularity and QRS width across the rhythm strip.","Look for absent/abnormal P waves and a fixed rapid ventricular response.","Lethargy and feeding refusal in an infant are red flags; do not dismiss them as simple irritability.","Assess pulse quality, capillary refill, blood pressure, mental status, respiratory effort and signs of shock."]
    ,
    action:"Start with ABC assessment, cardiac monitor, oxygen/ventilatory support as needed, IV/IO access and a 12-lead ECG if it does not delay care. If cardiopulmonary compromise is present, synchronized cardioversion starts at 0.5–1 J/kg and may increase to 2 J/kg if unsuccessful under the 2025 AHA/AAP PALS algorithm. If there is no compromise, attempt an appropriate vagal manoeuvre and give IV/IO adenosine when access is ready, following local pediatric resuscitation protocol.",
    caution:"The vignette suggests possible compromise but does not provide blood pressure, pulse quality or capillary refill. Decide the unstable pathway from the child's actual clinical state, not the rate alone.",
    sources:["University of Tripoli · ECG 5th Year 2026 · PDF p.85","2025 AHA/AAP PALS tachyarrhythmia algorithm"]
  },
  {
    id:"case-86", page:86, title:"Chest pain and dyspnoea in a child with CTD",
    patient:"10-year-old boy · known CTD (abbreviation not expanded in the lecture) · acute chest pain and shortness of breath",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/college-case-86.jpg"),
    prompt:"Describe the most conspicuous ECG voltage/morphology finding before assigning a diagnosis.",
    interpretation:"The scan appears to show prominent precordial QRS voltage, with deep anterior S forces and tall left-precordial R forces. This raises a possible left-ventricular-hypertrophy pattern; the small/low-resolution image is not sufficient to confirm formal pediatric voltage criteria or a strain pattern.",
    diagnosis:"Possible left ventricular hypertrophy (LVH) voltage pattern — provisional, not a definitive diagnosis from this scan.",
    reasoning:["Check calibration and lead placement first.","Measure the relevant R and S amplitudes in the original tracing, then use pediatric age-specific criteria.","Review axis, R/S progression and ST–T changes across multiple leads.","Correlate with examination, cardiac history and echocardiography; voltage alone does not prove anatomical hypertrophy."]
    ,
    action:"Acute chest pain with dyspnoea is a clinical red flag. Perform urgent clinical assessment and senior review; verify the ECG at full resolution and evaluate the underlying cause. Do not attribute the symptoms to LVH from this ECG image alone.",
    caution:"CTD is retained as printed in the college vignette; its intended expansion is not stated. The scan quality limits certainty about the ECG pattern.",
    sources:["University of Tripoli · ECG 5th Year 2026 · PDF p.86","RCH · Basic paediatric ECG interpretation"]
  }
];


// Source-based rhythm strips from the user's faculty handouts.
// These are ECG interpretation exercises, NOT independent patient cases.
export const COLLEGE_ECG_DRILLS = [
  {
    id:"drill-pac", title:"Premature atrial contraction (PAC)", group:"Ectopic beats",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-pac.jpg"),
    source:"University of Tripoli · ECG 5th Year 2026 · PDF p.70",
    sourceSummary:"The 2026 slide says the abnormal P waves appear earlier than expected and that the narrow QRS complexes following PACs resemble the normal QRS complexes.",
    sourceType:"Printed explanation and ECG figure",
    prompt:"Identify the premature beat. Compare its P wave and following QRS with the surrounding sinus beats.",
    interpretation:"The source figure illustrates premature atrial contractions. The highlighted P waves occur earlier than expected, and the conducted QRS complexes that follow remain narrow and similar to the baseline QRS complexes.",
    diagnosis:"Premature atrial contraction (PAC) pattern.",
    reasoning:[
      "Find the P wave that appears earlier than the next expected sinus P wave.", 
      "Compare the QRS after the premature P wave with the surrounding baseline QRS complexes.", 
      "The source specifically highlights early abnormal P waves and narrow, similar QRS complexes after PACs."
    ],
    caution:"This is an isolated teaching strip, not a patient vignette. The figure does not provide symptoms, age, ectopic burden or clinical context."
  },
  {
    id:"drill-pvc", title:"Premature ventricular contraction (PVC)", group:"Ectopic beats",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-pvc.jpg"),
    source:"University of Tripoli · ECG 5th Year 2026 · PDF p.71",
    sourceSummary:"The 2026 slide says the abnormal QRS complexes appear earlier than expected and that premature QRS complexes are wide and very different from normal QRS complexes.",
    sourceType:"Printed explanation and ECG figure",
    prompt:"Identify the premature ventricular beat. Explain how its QRS differs from the conducted sinus complexes.",
    interpretation:"The source figure illustrates premature ventricular contractions. The premature complexes occur earlier than expected, are wide, and differ markedly in shape from the normal QRS complexes.",
    diagnosis:"Premature ventricular contraction (PVC) pattern.",
    reasoning:[
      "Find the QRS complex that occurs earlier than the next expected conducted beat.", 
      "Compare its width and morphology with the normal QRS complexes around it.", 
      "The course figure emphasizes early timing and a wide, markedly different QRS; it does not describe the preceding P wave or T-wave polarity."
    ],
    caution:"The source is a teaching example without patient history or information about frequency, symptoms, structural heart disease or exercise association."
  },
  {
    id:"drill-sinus-tachy", title:"Sinus tachycardia", group:"Sinus rhythms",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-sinus-tachycardia.jpg"),
    source:"Ola M Doggah · Paediatrics ECG · PDF p.6",
    sourceSummary:"The handout labels the rhythm sinus and regular, and records normal P waves, QRS complexes, ST segment and T waves. It also lists physiological, pathological and pharmacological causes.",
    sourceType:"Printed rhythm description and ECG figure",
    prompt:"Is this a sinus rhythm? Describe the P-to-QRS relationship and identify what clinical information is still needed.",
    interpretation:"The slide presents a regular sinus tachycardia pattern with normal P waves and otherwise normal QRS, ST and T-wave appearance. In a child, the measured rate still has to be judged against age and clinical state.",
    diagnosis:"Sinus tachycardia pattern.",
    reasoning:[
      "Check that the rhythm is regular and that the P waves are described as normal.", 
      "Inspect QRS width and the ST segment and T wave as shown in the handout.", 
      "Use the patient's age and clinical state before deciding whether the rate is abnormal; the slide's printed rate is not fully clear in the scan."
    ],
    caution:"The handout gives no patient age, physiological state or clinical observations. Rate alone cannot distinguish physiological variation from pathological tachycardia."
  },
  {
    id:"drill-af", title:"Atrial fibrillation (AF)", group:"Atrial tachyarrhythmias",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-af.jpg"),
    source:"Ola M Doggah · Paediatrics ECG · PDF p.7",
    sourceSummary:"The handout describes an irregular rhythm with P waves replaced by fibrillation waves; it records normal QRS, ST segment and T-wave appearance.",
    sourceType:"Printed rhythm description and ECG figure",
    prompt:"Describe the ventricular regularity and explain what has happened to the normal P waves.",
    interpretation:"The figure is labelled atrial fibrillation. It shows an irregular ventricular rhythm with no consistent sinus P waves and a fibrillatory baseline; the source describes the QRS complexes as normal.",
    diagnosis:"Atrial fibrillation (AF) pattern.",
    reasoning:[
      "Compare successive R-R intervals and note the irregular rhythm described in the handout.", 
      "Look for the absence of consistent discrete P waves and the fibrillatory baseline.", 
      "Distinguish this from atrial flutter, where organised repeating flutter waves are visible."
    ],
    caution:"Atrial fibrillation is uncommon in otherwise healthy children. This source strip has no patient history and should not be treated as evidence of a real pediatric case."
  },
  {
    id:"drill-vt", title:"Ventricular tachycardia (VT)", group:"Ventricular tachyarrhythmias",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-vt.jpg"),
    source:"Ola M Doggah · Paediatrics ECG · PDF p.8",
    sourceSummary:"The handout labels ventricular tachycardia and describes a regular rhythm at about 200/min, absent P waves and wide, bizarre QRS complexes.",
    sourceType:"Printed rhythm description and ECG figure",
    prompt:"Classify the rhythm using QRS width and regularity. What must not be assumed from this isolated strip?",
    interpretation:"The source describes a regular, rapid rhythm with absent visible P waves and broad, abnormal QRS complexes, consistent with the ventricular tachycardia pattern shown.",
    diagnosis:"Ventricular tachycardia (VT) pattern.",
    reasoning:[
      "Assess whether the ventricular rhythm is regular.", 
      "Compare QRS width and morphology with a normal conducted complex.", 
      "The handout describes a wide and bizarre QRS pattern; a broad-complex tachycardia in a real child requires urgent expert assessment."
    ],
    caution:"This is a teaching strip without patient observations, pulse status or a full 12-lead tracing. It does not establish whether a real patient has a pulse or cardiopulmonary compromise."
  },
  {
    id:"drill-sinus-brady", title:"Sinus bradycardia", group:"Sinus rhythms",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-sinus-bradycardia.jpg"),
    source:"Ola M Doggah · Paediatrics ECG · PDF p.9",
    sourceSummary:"The handout describes sinus rhythm, regular, HR 50/min, with normal P waves, QRS complexes and T waves.",
    sourceType:"Printed rhythm description and ECG figure",
    prompt:"Identify the rhythm origin and describe why the printed heart rate cannot be interpreted without age and context.",
    interpretation:"The source illustrates a slow, regular sinus rhythm with normal P waves and otherwise normal QRS and T-wave appearance. This is a sinus bradycardia pattern; whether it is abnormal depends on age, state and clinical condition.",
    diagnosis:"Sinus bradycardia pattern.",
    reasoning:[
      "Confirm sinus P-wave morphology and regular timing.", 
      "Check that the QRS complexes follow the sinus atrial activity.", 
      "Interpret the printed rate of 50/min using age, sleep or awake state, training, symptoms and perfusion."
    ],
    caution:"The source labels a rate of 50/min but gives no patient age or clinical state. That number alone does not establish pathological bradycardia in a child."
  },
  {
    id:"drill-av1", title:"First-degree AV block", group:"AV conduction",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-av-block-1st.jpg"),
    source:"Ola M Doggah · Paediatrics ECG · PDF p.9",
    sourceSummary:"The handout describes sinus rhythm, HR 75/min, normal P waves, a fixed prolonged PR interval and normal QRS complexes.",
    sourceType:"Printed rhythm description and ECG figure",
    prompt:"Measure the PR interval conceptually. Is conduction interrupted, or is every P wave followed by a QRS?",
    interpretation:"The tracing illustrates delayed AV conduction with a prolonged, fixed PR interval. In first-degree AV block, atrial impulses continue to conduct; assess the PR duration against pediatric age- and rate-specific limits.",
    diagnosis:"First-degree atrioventricular (AV) block pattern.",
    reasoning:[
      "Measure from the beginning of the P wave to the beginning of the QRS.", 
      "Check that the PR interval is prolonged but remains fixed.", 
      "Confirm that no P waves are dropped; interpret the PR duration using pediatric age- and rate-specific limits."
    ],
    caution:"The strip is a schematic teaching example. The source does not give the patient's age or measured PR duration."
  },
  {
    id:"drill-mobitz1", title:"Second-degree AV block · Mobitz I (Wenckebach)", group:"AV conduction",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-av-block-mobitz1.jpg"),
    source:"Ola M Doggah · Paediatrics ECG · PDF p.10",
    sourceSummary:"The handout describes an irregular rhythm with normal P waves, progressive PR prolongation, a skipped beat and repetition of the cycle; QRS is described as normal.",
    sourceType:"Printed rhythm description and ECG figure",
    prompt:"Follow the PR intervals from beat to beat. What happens immediately before the pause?",
    interpretation:"The source describes progressive PR prolongation before a non-conducted P wave and dropped QRS, followed by repetition of the cycle. This is the Mobitz I (Wenckebach) pattern.",
    diagnosis:"Second-degree AV block · Mobitz I (Wenckebach).",
    reasoning:[
      "Track each conducted beat's PR interval in sequence.", 
      "Look for progressive PR lengthening before the non-conducted P wave.", 
      "After the dropped QRS, check whether the PR cycle resets and repeats."
    ],
    caution:"The figure is a teaching strip. Confirm the pattern on a full rhythm strip and interpret it in the patient's clinical context."
  },
  {
    id:"drill-mobitz2", title:"Second-degree AV block · Mobitz II", group:"AV conduction",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-av-block-mobitz2.jpg"),
    source:"Ola M Doggah · Paediatrics ECG · PDF p.10",
    sourceSummary:"The handout describes an irregular rhythm with normal P waves, a constant PR interval on conducted beats and a skipped beat; QRS is described as normal.",
    sourceType:"Printed rhythm description and ECG figure",
    prompt:"Compare the PR intervals of conducted beats. How does this differ from Mobitz I?",
    interpretation:"The source describes conducted beats with a constant PR interval and intermittent non-conducted P waves that produce dropped QRS complexes. This is the Mobitz II pattern.",
    diagnosis:"Second-degree AV block · Mobitz II.",
    reasoning:[
      "Check the PR intervals on conducted beats: they remain essentially constant.", 
      "Identify a P wave that is not followed by a QRS.", 
      "Unlike Mobitz I, there is no progressive PR lengthening before the dropped beat."
    ],
    caution:"The source is an isolated teaching example. Mobitz II is a concerning conduction pattern and requires prompt specialist assessment in a real patient."
  },
  {
    id:"drill-complete-av", title:"Third-degree (complete) AV block", group:"AV conduction",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-av-block-complete.jpg"),
    source:"Ola M Doggah · Paediatrics ECG · PDF p.10",
    sourceSummary:"The handout records HR 40/min, normal P waves, variable PR intervals, no relationship between P and QRS, AV dissociation and normal QRS complexes.",
    sourceType:"Printed rhythm description and ECG figure",
    prompt:"Look for atrial activity between QRS complexes. Is there a fixed relationship between P waves and QRS complexes?",
    interpretation:"The handout explicitly describes AV dissociation: P waves continue independently of the ventricular complexes, with no consistent PR relationship. This is the complete AV block pattern.",
    diagnosis:"Third-degree (complete) AV block pattern.",
    reasoning:[
      "Identify the P waves and QRS complexes separately.", 
      "Check whether P waves march through independently of QRS timing.", 
      "Confirm the absence of a consistent P-to-QRS relationship; describe the escape rate and QRS width if measurable."
    ],
    caution:"The teaching strip does not supply patient stability, a complete 12-lead ECG or the cause. Do not treat the cropped image as an individual patient's record."
  },
  {
    id:"drill-vf", title:"Ventricular fibrillation (VF)", group:"Ventricular tachyarrhythmias",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-vf.jpg"),
    source:"Dr Abdulrahman Eljaaki · Pediatric ECG 2021 · PDF p.8",
    sourceSummary:"The source places the tracing under the heading Ventricular fibrillation; it provides no accompanying written interpretation of the strip.",
    sourceType:"Figure label only; the guided interpretation is educational commentary",
    prompt:"Is there an organised QRS rhythm? Describe the waveform pattern.",
    interpretation:"the teaching interpretation: the strip shows chaotic ventricular electrical activity without identifiable, organised repeating QRS complexes, consistent with ventricular fibrillation.",
    diagnosis:"Ventricular fibrillation (VF) pattern.",
    reasoning:[
      "Look for the absence of organised, repeating QRS complexes.", 
      "Note the continuously changing waveform amplitude and morphology.", 
      "Differentiate this from an organised wide-complex ventricular tachycardia pattern."
    ],
    caution:"This is an educational pattern image, not a patient monitor recording. In real clinical care, VF is a cardiac-arrest rhythm requiring immediate resuscitation; this drill is not a treatment protocol."
  },
  {
    id:"drill-torsades", title:"Torsades de pointes", group:"Ventricular tachyarrhythmias",
    image:window.__shbEcgAssetUrl("assets/ecg-cases/drill-torsades.jpg"),
    source:"Dr Abdulrahman Eljaaki · Pediatric ECG 2021 · PDF p.9",
    sourceSummary:"The source labels the tracing Torsades de pointes ECG; it provides no accompanying written interpretation of the strip.",
    sourceType:"Figure label only; the guided interpretation is educational commentary",
    prompt:"Describe how the amplitude and direction of the polymorphic complexes change over the tracing.",
    interpretation:"the teaching interpretation: this is a polymorphic ventricular tachycardia pattern with changing QRS amplitude and apparent twisting around the baseline, consistent with torsades de pointes.",
    diagnosis:"Torsades de pointes pattern.",
    reasoning:[
      "Recognise a polymorphic rather than fixed-morphology ventricular rhythm.", 
      "Observe the waxing and waning QRS amplitude and apparent rotation around the baseline.", 
      "In a real patient, review the QT/QTc interval and clinical context, including electrolyte disturbance and QT-prolonging medicines."
    ],
    caution:"The source strip is isolated and does not show the preceding QT interval, patient age, medication history or electrolytes. The diagnosis in a real patient requires the full ECG and clinical assessment."
  }
];

export const MECHANISM_INTERPRETATIONS = [
  {
    id:"avnrt", name:"Typical AVNRT (slow–fast)", group:"supplement", category:"Re-entry mechanisms", mechanismId:"avnrt",
    summary:"A re-entry circuit within the AV nodal region activates atria and ventricles nearly together.",
    fields:[
      ["Atrial / ventricular rate","Rapid, regular; the illustrative model is 180/min and is not a patient rate."],
      ["Atrial rhythm","Retrograde atrial activation is usually close to ventricular activation."],
      ["Ventricular rhythm","Usually very regular."],
      ["P waves","Often hidden within QRS or appear as a small terminal deflection."],
      ["PR interval","May not be measurable because retrograde P activity overlaps or follows QRS."],
      ["QRS","Usually narrow unless aberrant conduction or baseline bundle branch block exists."],
      ["P:QRS relationship","Atria and ventricles are activated nearly simultaneously in typical AVNRT."]
    ],
    clues:["Regular narrow-complex tachycardia","Very short RP interval or P wave hidden in QRS","Abrupt onset and offset"],
    differentials:["Orthodromic AVRT: retrograde P often follows QRS with a longer RP","Sinus tachycardia: visible sinus P before each QRS and a physiological cause"],
    pediatric:"AVNRT is one possible mechanism of pediatric SVT, but the model shows a typical slow–fast example rather than every SVT.",
    sources:[["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"],["Pediatric supplement","2025 AHA/AAP PALS guidelines","https://doi.org/10.1542/peds.2025-074351"]]
  },
  {
    id:"avrt", name:"Orthodromic AVRT", group:"supplement", category:"Re-entry mechanisms", mechanismId:"avrt",
    summary:"The impulse travels antegradely through the AV node and returns to the atrium through an accessory pathway.",
    fields:[
      ["Atrial / ventricular rate","Rapid and usually regular during an episode."],
      ["Atrial rhythm","Retrograde atrial activation follows ventricular activation."],
      ["Ventricular rhythm","Usually very regular."],
      ["P waves","A retrograde P wave may be visible after QRS."],
      ["PR interval","Not measured as a normal sinus PR during the tachycardia."],
      ["QRS","Usually narrow in orthodromic AVRT; antidromic AVRT may be broad."],
      ["P:QRS relationship","Usually 1:1; ventricles are activated before retrograde atrial return."]
    ],
    clues:["Regular tachycardia, usually narrow QRS","Retrograde P wave after QRS may be visible","Accessory pathway participates in the re-entry circuit"],
    differentials:["AVNRT: retrograde P often buried in or immediately at end of QRS","Atrial tachycardia: atrial focus drives the ventricles rather than an AV re-entry loop"],
    pediatric:"An accessory pathway may also produce a WPW pattern in sinus rhythm. Interpret the baseline ECG as well as the tachycardia strip.",
    sources:[["Local supplement","Pediatric ECG · Dr Abdelrahman Eljaaki (2021)"],["Pediatric supplement","RCH SVT guideline","https://www.rch.org.au/clinicalguide/guideline_index/Supraventricular_tachycardia_SVT/"]]
  }
];


// Additional course-led pediatric ECG topics. These are interpretation topics,
// not independent rhythm mechanisms unless a modelId is explicitly provided.
export const PEDIATRIC_ECG_ADDITIONS = [
  {
    id:"normal-pediatric-ecg", name:"Normal Pediatric ECG by age", group:"core", section:"Foundations",
    category:"Normal pediatric ECG",
    summary:"A child's ECG changes with age. The tracing must be read against age, state (awake or asleep), calibration and clinical context.",
    fields:[
      ["Heart rate","Use the University of Tripoli course age-group table and select the Awake or Sleeping column that matches the child."],
      ["QRS axis","Newborns and young infants may have a rightward axis as right-ventricular dominance gradually regresses after birth."],
      ["Right-precordial T waves","T-wave polarity in V1–V3 changes with age; a juvenile pattern may be normal during childhood."],
      ["QRS progression","A dominant R wave in V1 and age-related R/S progression can be normal in younger children."],
      ["Intervals and voltages","PR, QRS, QTc and voltage must be interpreted using age-appropriate pediatric references, not adult cut-offs."],
      ["Clinical context","Fever, crying, sleep, exercise, medications and congenital heart disease can alter the tracing."]
    ],
    clues:["Confirm exact age before measuring","Check paper speed and calibration before interpreting amplitudes","Compare right-precordial T waves and R/S progression with age"],
    differentials:["A normal juvenile pattern versus pathological T-wave inversion","Physiological rightward axis in infancy versus right-ventricular pathology"],
    pediatric:"The course lecture is the primary reference for its stated ranges. Ali Bel Kheir also highlights normal pediatric variants. ECG Facts is a general ECG text and is supplementary only.",
    sourceLine:"Source: ECG 5th Year 2026 \u00b7 pp.35\u201350; Ali Bel Kheir \u00b7 p.3"
  },
  {
    id:"systematic-ecg-reading", name:"Systematic Pediatric ECG Interpretation", group:"core", section:"Foundations",
    category:"ECG reading method",
    summary:"A repeatable reading sequence prevents age-related normal variants and technical errors from being mistaken for disease.",
    fields:[
      ["1. Patient and indication","Confirm the patient, exact age, symptoms, indication, medications and previous ECGs."],
      ["2. Technical quality","Check lead placement, calibration (gain), paper speed and artefact."],
      ["3. Rate and rhythm","Calculate the rate using an appropriate method; decide whether the rhythm is sinus and whether it is regular."],
      ["4. Axis","Determine the frontal QRS axis and compare it with the child's age."],
      ["5. Waves and intervals","Assess P-wave morphology, PR interval, QRS duration and morphology, ST segment, T wave and QT/QTc."],
      ["6. Chambers and synthesis","Look for atrial or ventricular enlargement patterns, then summarise the complete ECG with the clinical context."]
    ],
    clues:["State the age and paper speed before giving numeric measurements","Describe the P-to-QRS relationship, not just the rate","Finish with a structured ECG summary"],
    differentials:["Technical error versus true ECG abnormality","Age-related normal variant versus pathological pattern"],
    pediatric:"The University of Tripoli lecture lists a systematic sequence and emphasizes technical checks. The sequence should be used with pediatric age-specific values.",
    sourceLine:"Source: ECG 5th Year 2026 · pp.22–27, 36, 87; Ali Bel Kheir · pp.3–4; Ola Doggah · p.3"
  },
  {
    id:"sinus-arrhythmia", name:"Sinus Arrhythmia", group:"core", section:"Rhythm Disorders",
    category:"Sinus rhythms",
    summary:"The sinus rate varies with respiration while the atrial activation remains sinus in origin.",
    fields:[
      ["Atrial activity","Sinus P waves retain their morphology and precede conducted QRS complexes."],
      ["R–R intervals","Shorten during inspiration and lengthen during expiration in the common respiratory form."],
      ["PR interval","Usually remains consistent or varies only slightly."],
      ["QRS","Usually narrow and otherwise normal for age."],
      ["Mechanism","Respiratory changes in autonomic tone alter sinoatrial-node firing."]
    ],
    clues:["Gradual cyclical R–R variation","Normal sinus P-wave morphology","Rate variation linked to the respiratory cycle"],
    differentials:["Atrial fibrillation: no consistent P waves and irregularly irregular rhythm","Frequent ectopic beats: premature beats interrupt the underlying rhythm"],
    pediatric:"Respiratory sinus arrhythmia is common and is often a normal pediatric finding. Do not mistake it for atrial fibrillation.",
    sourceLine:"Source: ECG 5th Year 2026 · p.55; ECG Facts · PDF pp.24–25"
  },
  {
    id:"atrial-tachycardia", name:"Atrial Tachycardia", group:"supplement", section:"Rhythm Disorders",
    category:"Supraventricular tachyarrhythmias",
    summary:"An ectopic atrial focus drives a rapid rhythm; the P-wave morphology differs from sinus activation.",
    fields:[
      ["Atrial rate","Rapid; the ventricular rate depends on AV conduction."],
      ["P waves","Abnormal in morphology or axis compared with sinus P waves; they may merge with the preceding T wave."],
      ["PR interval","May be difficult to measure when P waves are close to or hidden in T waves."],
      ["QRS","Usually narrow when conducted normally; it may widen with aberrant conduction."],
      ["Onset","Some forms are gradual, while paroxysmal atrial tachycardia may start and stop abruptly."]
    ],
    clues:["Abnormal P-wave morphology before QRS","Atrial activity drives the ventricular response","Differentiate from sinus tachycardia and AV-node-dependent re-entry"],
    differentials:["Sinus tachycardia: normal sinus P waves and often greater rate variability","AVNRT/AVRT: re-entry with retrograde or hidden P waves"],
    pediatric:"Included as supplementary reading from the general ECG reference; it is not presented as a core pediatric lecture topic.",
    sourceLine:"Source: ECG Facts · PDF pp.38–39 (general supplementary reference)"
  },
  {
    id:"axis-deviation", name:"Pediatric QRS Axis & Axis Deviation", group:"core", section:"ECG Patterns & Abnormalities",
    category:"Electrical axis",
    summary:"The frontal QRS axis describes the mean direction of ventricular depolarisation and changes during normal pediatric development.",
    fields:[
      ["Normal axis","Interpret using the child's age; newborns normally have a more rightward axis than older children."],
      ["Right axis deviation","May be physiological in newborns and young infants; persistent or marked deviation needs the rest of the ECG and clinical context."],
      ["Left axis deviation","Can be associated with specific congenital or conduction abnormalities; it is not a diagnosis by itself."],
      ["Quadrant method","Begin with the net QRS direction in leads I and aVF, then refine with the hexaxial system when needed."],
      ["Interpretation","Consider age, QRS morphology, ventricular forces and associated congenital heart disease."]
    ],
    clues:["Use leads I and aVF as the initial quadrant check","Do not apply an adult normal-axis range to a newborn","Confirm the axis using more than one lead when the result is borderline"],
    differentials:["Physiological neonatal rightward axis versus RVH","True left-axis deviation versus lead-placement error"],
    pediatric:"The college lecture teaches normal, right, left and extreme axis patterns. Ali Bel Kheir explicitly notes age-related rightward axis in newborns.",
    sourceLine:"Source: ECG 5th Year 2026 · pp.39–44; Ali Bel Kheir · p.6; Jaaki · p.4; Ola Doggah · p.3"
  },
  {
    id:"atrial-enlargement", name:"Atrial Enlargement · P pulmonale & P mitrale", group:"core", section:"ECG Patterns & Abnormalities",
    category:"P-wave abnormalities",
    summary:"Changes in P-wave height or duration may suggest right- or left-atrial enlargement, but pediatric age and lead morphology matter.",
    fields:[
      ["P pulmonale","A tall or peaked P wave may suggest right-atrial enlargement."],
      ["P mitrale","A broad or notched P wave may suggest left-atrial enlargement."],
      ["Lead assessment","Inspect the appropriate limb and precordial leads; P-wave appearance varies between leads."],
      ["Interpretation","Use age-appropriate criteria and correlate with the clinical picture and echocardiography when indicated."]
    ],
    clues:["Tall/peaked P wave: consider right-atrial enlargement","Broad/notched P wave: consider left-atrial enlargement","Do not diagnose chamber enlargement from one P-wave feature alone"],
    differentials:["Normal age-related P-wave variation","Lead placement or technical artefact"],
    pediatric:"The college lecture and Ali Bel Kheir describe P pulmonale and P mitrale. Numeric P-wave limits differ within some notes; use the documented source hierarchy rather than combining conflicting cut-offs.",
    sourceLine:"Source: ECG 5th Year 2026 · pp.56–57; Ali Bel Kheir · p.6"
  },
  {
    id:"dextrocardia", name:"Dextrocardia Pattern", group:"core", section:"ECG Patterns & Abnormalities",
    category:"Anatomical / lead pattern",
    summary:"With dextrocardia, the heart is positioned on the right and standard ECG leads may show a mirror-image pattern.",
    fields:[
      ["Limb leads","Assess the limb-lead pattern and confirm correct electrode placement."],
      ["Precordial leads","Normal left-sided chest lead progression may be reversed or atypical."],
      ["Interpretation","Consider dextrocardia when the ECG has a mirror-image pattern; confirm with clinical examination and imaging."],
      ["Technical check","Exclude limb-lead reversal and incorrect precordial placement before assigning the pattern."]
    ],
    clues:["Unexpected right-sided cardiac impulse","Mirror-image limb-lead pattern with abnormal precordial progression","Check lead placement before interpreting"],
    differentials:["Right-arm/left-arm lead reversal","Incorrect precordial lead placement"],
    pediatric:"The course lecture explicitly includes dextrocardia as an ECG pattern. It is an anatomical orientation, not an independent rhythm mechanism.",
    sourceLine:"Source: ECG 5th Year 2026 · p.58"
  },
  {
    id:"q-wave-abnormalities", name:"Abnormal Q-wave Pattern", group:"core", section:"ECG Patterns & Abnormalities",
    category:"Q-wave abnormalities",
    summary:"Abnormal Q waves may reflect altered ventricular activation, myocardial injury or volume loading; normal pediatric Q waves must be distinguished first.",
    fields:[
      ["Normal Q waves","Small, narrow septal Q waves may be normal in selected inferior and left-precordial leads in children."],
      ["Abnormal morphology","Assess Q-wave width, depth, lead distribution and the associated R wave."],
      ["Potential associations","The college lecture lists ventricular hypertrophy, myocardial injury/ischemia and left-ventricular volume overload among possible causes."],
      ["Interpretation","Do not call a Q wave pathological from amplitude alone; use age, lead location and the full tracing."]
    ],
    clues:["Check whether the Q wave is expected in that lead","Look for a coherent distribution across related leads","Interpret with ST–T changes and chamber pattern"],
    differentials:["Normal pediatric septal Q wave","Lead-placement or calibration issue"],
    pediatric:"The college lecture warns that Q waves can be present in inferior and left-precordial leads in children, with age-specific depth variation.",
    sourceLine:"Source: ECG 5th Year 2026 · pp.48, 61; Ali Bel Kheir · p.3"
  },
  {
    id:"qrs-abnormalities", name:"QRS Duration, Voltage & Morphology", group:"core", section:"ECG Patterns & Abnormalities",
    category:"QRS abnormalities",
    summary:"QRS width, amplitude and morphology reflect ventricular activation and may change with conduction delay, pre-excitation, ventricular arrhythmia or myocardial disease.",
    fields:[
      ["Duration","A broad QRS may indicate bundle-branch block, pre-excitation, ventricular rhythm or other intraventricular conduction delay."],
      ["High voltage","May be seen with ventricular hypertrophy, but voltage alone does not establish anatomical hypertrophy."],
      ["Low voltage","Can occur in several cardiac or systemic conditions and may also be seen in normal newborn recordings."],
      ["Morphology","Inspect R-wave progression, Q waves, notching, terminal forces and lead distribution."]
    ],
    clues:["Measure from the onset of QRS to the end of the terminal deflection","Compare morphology across V1 and V6","Check for delta wave, bundle-branch morphology and age-adjusted voltage"],
    differentials:["Bundle-branch block versus pre-excitation","Ventricular ectopic beat versus supraventricular beat with aberrancy"],
    pediatric:"The college lecture groups QRS duration and amplitude abnormalities on page 62. Ali Bel Kheir provides additional bundle-branch pattern descriptions.",
    sourceLine:"Source: ECG 5th Year 2026 · p.62; Ali Bel Kheir · p.7; Ola Doggah · p.2"
  },
  {
    id:"st-segment-abnormalities", name:"ST-segment Abnormalities", group:"core", section:"ECG Patterns & Abnormalities",
    category:"ST-segment patterns",
    summary:"ST elevation or depression can reflect repolarisation changes, inflammation, ischemia, injury, medication effects or metabolic disease.",
    fields:[
      ["Normal reference","The course lecture describes the ST segment as near-isoelectric and gives lead-specific limits for small elevation."],
      ["ST elevation","The lecture lists pericarditis, Brugada pattern, acute myocardial injury and early post-operative changes."],
      ["ST depression","Possible associations include ischemia, cardiomyopathy, medication effects and metabolic disease."],
      ["Distribution","Assess whether changes are localised, reciprocal or widespread, and review the T wave and QRS."],
      ["Clinical correlation","Chest pain, dyspnoea, syncope or haemodynamic compromise require clinical assessment; the ECG pattern alone is not a diagnosis."]
    ],
    clues:["Confirm baseline and calibration","Compare contiguous leads and reciprocal leads","Assess associated PR and T-wave changes"],
    differentials:["Early repolarisation versus inflammatory or ischemic ST change","Lead-placement artefact versus true regional pattern"],
    pediatric:"The college lecture explicitly includes pediatric causes such as Kawasaki disease and ALCAPA among ischemic examples. ECG changes must be interpreted with the child's clinical presentation.",
    sourceLine:"Source: ECG 5th Year 2026 · pp.49, 63; Ali Bel Kheir · p.4; ECG Facts · pp.84–86"
  },
  {
    id:"brugada-pattern", name:"Brugada ECG Pattern", group:"core", section:"ECG Patterns & Abnormalities",
    category:"ST-segment patterns",
    summary:"A characteristic right-precordial ST-segment pattern associated with an inherited arrhythmia syndrome; it is not diagnosed from any isolated ST elevation.",
    fields:[
      ["Lead distribution","Focus on the right precordial leads, particularly V1–V3."],
      ["Morphology","Assess the shape and configuration of the ST segment and terminal QRS rather than ST elevation alone."],
      ["Clinical significance","A suspected Brugada pattern requires expert evaluation, especially with syncope, documented ventricular arrhythmia or family history of sudden death."],
      ["Differential","Exclude lead-placement problems, structural disease and other causes of right-precordial ST change."]
    ],
    clues:["Right-precordial ST pattern","Use correct V1/V2 placement","Clinical red flags increase urgency"],
    differentials:["Right bundle-branch block","Other causes of right-precordial ST elevation"],
    pediatric:"Brugada syndrome is uncommon in children but important to recognise. The college lecture lists Brugada syndrome among causes of ST elevation in V1.",
    sourceLine:"Source: ECG 5th Year 2026 · p.63"
  },
  {
    id:"qt-abnormalities", name:"Long QT & Short QT Patterns", group:"core", section:"ECG Patterns & Abnormalities",
    category:"QT interval abnormalities",
    summary:"QT duration reflects ventricular depolarisation and repolarisation; rate correction and pediatric context are essential.",
    fields:[
      ["QT interval","Measure from QRS onset to the end of the T wave."],
      ["Correction","State the correction formula used. The college lecture teaches Bazett correction; do not mix Bazett and Fridericia values."],
      ["Long QT","May be congenital or acquired, including electrolyte, temperature, endocrine or medication-related causes."],
      ["Short QT","May be associated with hypercalcaemia, certain medicines or a congenital short-QT syndrome."],
      ["Clinical relevance","Marked QT abnormality can predispose to ventricular arrhythmia, including Torsades de pointes in long-QT states."]
    ],
    clues:["Measure manually when the result is clinically important","Check heart rate and correction formula","Review medicines and potassium, magnesium and calcium"],
    differentials:["True prolonged QTc versus automated measurement error","T-wave end versus a separate U wave"],
    pediatric:"The course lecture gives a general QT teaching value and Bazett formula. Ali Bel Kheir's pediatric notes contain an internal QTc discrepancy; this interface avoids presenting that disputed value as a settled pediatric threshold.",
    sourceLine:"Source: ECG 5th Year 2026 · pp.51, 64; Ali Bel Kheir · p.8; ECG Facts · pp.9, 68–69"
  },
  {
    id:"t-wave-abnormalities", name:"T-wave Abnormalities & Juvenile Pattern", group:"core", section:"ECG Patterns & Abnormalities",
    category:"T-wave patterns",
    summary:"T-wave polarity and shape vary with age and lead position; abnormal repolarisation patterns must be distinguished from normal pediatric evolution.",
    fields:[
      ["Age-related polarity","Right-precordial T waves change after birth; inversion in V1–V3 may persist as a juvenile pattern during childhood."],
      ["Peaked T wave","Consider electrolyte disturbance and other causes, but assess the full ECG."],
      ["Flattened or inverted T wave","May be associated with electrolyte, inflammatory, ischemic or other repolarisation changes."],
      ["Lead comparison","T waves in V5 and V6 are normally upright in the course teaching material."],
      ["Interpretation","Describe the leads involved, symmetry, amplitude and associated ST/QRS changes."]
    ],
    clues:["State the child's age","Compare V1–V3 with V5–V6","Look for associated ST, QT and electrolyte changes"],
    differentials:["Juvenile T-wave pattern versus pathological T-wave inversion","Peaked T wave from hyperkalaemia versus normal variant"],
    pediatric:"The course lecture provides age-dependent right-precordial T-wave teaching. Ali Bel Kheir and Ola Doggah add pattern examples; use pediatric age context rather than adult assumptions.",
    sourceLine:"Source: ECG 5th Year 2026 · pp.50, 67; Ali Bel Kheir · p.8; Ola Doggah · pp.2, 4"
  },
  {
    id:"u-wave", name:"U-wave Pattern", group:"core", section:"ECG Patterns & Abnormalities",
    category:"U-wave patterns",
    summary:"The U wave is a small deflection after the T wave and before the next P wave; it can become more conspicuous in selected clinical settings.",
    fields:[
      ["Position","Appears after the T wave; confirm that it is not part of a notched T wave."],
      ["Associations","The college lecture lists hypokalaemia, sinus bradycardia and adolescence."],
      ["Interpretation","Assess the T–U relationship, heart rate and associated ST/QT changes."]
    ],
    clues:["Look after the end of T wave","Check for hypokalaemia and bradycardia","Do not mistake a U wave for prolonged T-wave termination"],
    differentials:["Bifid or notched T wave","Baseline artefact"],
    pediatric:"The college lecture explicitly includes U waves and notes that they may be more apparent in adolescents.",
    sourceLine:"Source: ECG 5th Year 2026 · p.66; Ola Doggah · p.4; ECG Facts · p.22"
  },
  {
    id:"electrolyte-ecg-changes", name:"Electrolyte-related ECG Changes", group:"core", section:"ECG Patterns & Abnormalities",
    category:"Metabolic ECG patterns",
    summary:"Electrolyte disturbances alter myocardial depolarisation and repolarisation, producing recognisable but non-specific ECG changes.",
    fields:[
      ["Hyperkalaemia","May produce peaked T waves, P-wave attenuation, PR prolongation and QRS widening as severity increases."],
      ["Hypokalaemia","May produce flattened T waves, ST depression and a visible U wave; severe disturbance can affect conduction."],
      ["Hypocalcaemia","May prolong the QT interval, predominantly through ST-segment prolongation."],
      ["Hypercalcaemia","May shorten the QT interval."],
      ["Interpretation","ECG changes do not replace serum electrolyte measurement. Consider the trend and clinical condition."]
    ],
    clues:["Peaked T waves and conduction widening: consider hyperkalaemia","Flattened T and U wave: consider hypokalaemia","QT lengthening or shortening: assess calcium and other causes"],
    differentials:["Primary repolarisation disorder","Medication effect or other metabolic disturbance"],
    pediatric:"The college lecture and Ali Bel Kheir link electrolyte abnormalities to QT and T-wave changes. ECG Facts provides a broader summary; use laboratory confirmation.",
    sourceLine:"Source: ECG 5th Year 2026 · pp.64, 66–67; Ali Bel Kheir · p.8; ECG Facts · p.22"
  },
  {
    id:"rvh", name:"Right Ventricular Hypertrophy (RVH) Pattern", group:"core", section:"ECG Patterns & Abnormalities",
    category:"Ventricular hypertrophy",
    summary:"RVH may alter right-precordial forces, QRS axis and repolarisation; use multiple age-adjusted ECG findings.",
    fields:[
      ["Axis","Rightward QRS axis may support RVH, but can be normal in newborns and young infants."],
      ["V1 / V4R","Assess R-wave height, R/S ratio and qR morphology using age-specific reference data."],
      ["V5 / V6","Look for reciprocal S-wave forces and the overall precordial progression."],
      ["T waves","Right-precordial T-wave polarity must be interpreted by age."],
      ["Clinical correlation","Consider congenital heart disease and pulmonary pressure/volume loading; voltage alone is not diagnostic."]
    ],
    clues:["Combine axis, R/S ratio, Q waves and T-wave pattern","Use V1 and V4R where appropriate","Check age before labeling right-axis deviation or upright V1 T wave as abnormal"],
    differentials:["Physiological neonatal right ventricular dominance","Right bundle-branch block"],
    pediatric:"The course lecture lists RVH and LVH together but the two patterns should be learned separately. Ali Bel Kheir adds pediatric RVH clues and congenital associations.",
    sourceLine:"Source: ECG 5th Year 2026 \u00b7 p.80; Ali Bel Kheir \u00b7 p.8"
  },
  {
    id:"lvh", name:"Left Ventricular Hypertrophy (LVH) Pattern", group:"core", section:"ECG Patterns & Abnormalities",
    category:"Ventricular hypertrophy",
    summary:"LVH may increase left-precordial voltage and alter repolarisation; pediatric voltage criteria must be age-adjusted.",
    fields:[
      ["V5 / V6","Assess R-wave amplitude and the overall left-precordial voltage pattern."],
      ["V1 / V4R","Assess corresponding S-wave forces."],
      ["Repolarisation","Review ST and T-wave changes in the context of the QRS direction."],
      ["Axis","Leftward axis may support the pattern but is not required and is not diagnostic alone."],
      ["Interpretation","Combine several ECG features and correlate with echocardiography and clinical history."]
    ],
    clues:["Use more than one voltage criterion","Compare left-precordial R with right-precordial S","Interpret voltage by age and body size"],
    differentials:["Normal high voltage in a child","Bundle-branch block or pre-excitation affecting QRS amplitude"],
    pediatric:"The college lecture gives an overview of ventricular hypertrophy. Ali Bel Kheir provides additional pediatric LVH associations; adult voltage rules should not be copied as pediatric criteria.",
    sourceLine:"Source: ECG 5th Year 2026 · p.80; Ali Bel Kheir · p.9; ECG Facts · p.96"
  }
];

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]