// Source hierarchy for the integrated pediatric ECG teaching page.
// Primary: University of Tripoli Faculty of Medicine, ECG 5th Year 2026 lecture.
// Supplemental: APLS 6th edition age-point vital-sign table and RCH pediatric ECG guidance.
// No value is silently interpolated between age bands or merged across sources.

export const PEDIATRIC_COURSE_SOURCE = {
  title: "Basic Pediatric Electrocardiogram ECG — ECG 5th Year 2026",
  lecturer: "Dr. Salima Sasi Jdour",
  affiliation: "Pediatric Lecturer, University of Tripoli; Consultant Pediatric Cardiologist, TCTH",
  date: "September 2026",
  file: "ECG 5th year 2026.pdf",
  pages: 88,
  sourcePolicy: "Course lecture values take priority where explicitly stated. Supplemental guideline values remain separately labelled."
};

export const PEDIATRIC_COURSE_HR = [
  {id:"neonate",label:"Neonate",age:"App profile: Newborn",awake:[100,205],sleeping:[90,160],slide:35},
  {id:"infant",label:"Infant",age:"App profiles: 1–3 months, 6 months",awake:[100,190],sleeping:[90,160],slide:35},
  {id:"toddler",label:"Toddler",age:"App profiles: 1 year, 2 years",awake:[98,140],sleeping:[80,120],slide:35},
  {id:"preschool",label:"Preschool",age:"App profile: 4 years",awake:[80,120],sleeping:[65,100],slide:35},
  {id:"school",label:"School age",age:"App profiles: 6 years, 10 years",awake:[75,118],sleeping:[58,90],slide:35},
  {id:"adolescent",label:"Adolescent",age:"App profile: 14+ years",awake:[60,100],sleeping:[50,90],slide:35}
];

export const PEDIATRIC_PALS_TACHY_REFERENCE = {
  id: "aha-aap-pals-tachyarrhythmia-2025",
  sourceName: "American Heart Association and American Academy of Pediatrics",
  sourceEditionDate: "2025",
  sourceUrl: "https://professional.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-PALS-Tachyarrhythmia-250117.pdf",
  sourcePageOrTable: "Figure 7",
  verifiedAgainstOfficialSource: true,
  verificationDate: "2026-11-28",
  ruleType: "emergency_algorithm_threshold",
  algorithm: "Pediatric Tachyarrhythmia With a Pulse",
  ageGroups: { infant: { ageBand: "under 12 months (Medara operational mapping)", rateUsuallyAtLeast: 220 }, child: { ageBand: "12 months and older (Medara operational mapping)", rateUsuallyAtLeast: 180 } },
  qrs: { narrowUpperLimitMs: 90, wideGreaterThanMs: 90 },
  limitations: ["Rate values are described as usually applicable and are not a diagnosis by themselves.","The algorithm is explicitly for a child with a pulse; the current interpreter UI does not record pulse status, so applicability must be confirmed clinically.","The QRS threshold classifies the tachycardia algorithm branch and must remain separate from RCH age-specific population QRS reference limits.","Do not infer cardiopulmonary compromise, a definitive rhythm, or a treatment decision from this rule alone."]
};

export const PEDIATRIC_APLS_HR_REFERENCE = [
  {age:"Birth",range:[120,170]},
  {age:"3 months",range:[115,160]},
  {age:"6 months",range:[110,160]},
  {age:"18 months",range:[100,155]},
  {age:"2 years",range:[100,150]},
  {age:"3 years",range:[90,140]},
  {age:"4 years",range:[80,135]},
  {age:"6 years",range:[80,130]},
  {age:"8 years",range:[70,120]},
  {age:"12 years",range:[65,115]},
  {age:"14 years",range:[60,110]}
];

export const PEDIATRIC_APLS_SOURCE = {
  title: "Advanced Paediatric Life Support (APLS) formula",
  edition: "Advanced Paediatric Life Support: The practical approach, 6th edition (2017)",
  publisher: "John Wiley & Sons",
  reproducedAt: "NSW Health, Emergency Care Assessment and Treatment appendix",
  publishedAt: "December 2023",
  note: "Age-point 5th–95th centile heart-rate ranges. Not the same table as the awake/sleep table on slide 35."
};

export const PEDIATRIC_COURSE_ECG_RULES = [
  {id:"pDuration",label:"P-wave duration",value:"<120 ms",unit:"ms",ageBand:"General pediatric lecture rule; not age-stratified",slide:45,source:"University of Tripoli ECG lecture 2026, slide 45",note:"General lecture rule; the RCH supplement gives an infant-specific maximum <80 ms and child maximum <100 ms."},
  {id:"pAmplitude",label:"P-wave amplitude",value:"<2.5 mm",unit:"mm",ageBand:"General pediatric lecture rule; not age-stratified",slide:45,source:"University of Tripoli ECG lecture 2026, slide 45",note:"Slide 57 separately states ≤3 mm. This internal difference is recorded and not silently harmonised."},
  {id:"pr",label:"PR interval",value:"120–200 ms",unit:"ms",ageBand:"General pediatric lecture rule; not age-stratified",slide:46,source:"University of Tripoli ECG lecture 2026, slide 46",note:"The lecture gives a general interval, not a neonatal age/rate table. RCH age/rate-specific values are shown separately as a pediatric refinement."},
  {id:"qrs",label:"QRS duration",value:"60–100 ms",unit:"ms",ageBand:"General pediatric lecture rule; not age-stratified",slide:48,source:"University of Tripoli ECG lecture 2026, slide 48",note:"The lecture gives a general range. RCH provides age-specific mean and 98th-percentile limits; use that supplement for infants and children."},
  {id:"st",label:"ST-segment elevation",value:"≤1 mm limb leads; ≤2 mm chest leads",unit:"mm",ageBand:"General pediatric lecture rule; all ages in the lecture",slide:49,source:"University of Tripoli ECG lecture 2026, slide 49",note:"RCH also allows elevation or depression up to 1 mm in limb leads and 2 mm in precordial leads as a possible normal variant; morphology and context still matter."},
  {id:"tAxis",label:"T-wave polarity",value:"V1 upright in first week, then inverts; V5/V6 upright",unit:"lead polarity",ageBand:"First week to adolescence; V5/V6 all ages",slide:50,source:"University of Tripoli ECG lecture 2026, slide 50",note:"RCH refines the transition: upright right-precordial T waves are normal in the first 2–3 days; inversion commonly appears during the first week. T waves in V5/V6 should be upright."},
  {id:"tAmplitude",label:"T-wave amplitude in V5/V6",value:"5–7 mm under 1 year; 7–9 mm over 1 year",unit:"mm",ageBand:"V5/V6: under 1 year and over 1 year",slide:50,source:"University of Tripoli ECG lecture 2026, slide 50",note:"This amplitude rule is retained as written in the course lecture."},
  {id:"qt",label:"QT interval / correction",value:"Usually <450 ms; Bazett formula",unit:"ms",ageBand:"General pediatric lecture rule; not age-stratified",slide:51,source:"University of Tripoli ECG lecture 2026, slide 51",note:"RCH gives a manual QTc reference >340 ms and ≤450 ms and recommends careful measurement with Bazett correction."}
];

export const PEDIATRIC_RCH_REFERENCE_METADATA = {
  source: "Royal Children's Hospital Melbourne — Basic paediatric ECG interpretation",
  url: "https://www.rch.org.au/clinicalguide/guideline_index/Basic_paediatric_ECG_interpretation/",
  updated: "September 2023",
  tables: {
    heartRate: {ageBand:"Selected age points",unit:"bpm",fields:["mean","reference range"]},
    qrsAxis: {ageBand:"1 week–1 month; 1–3 months; 3 months–3 years; >3 years",unit:"degrees",fields:["mean axis","reference range"]},
    pr: {ageBand:"0–1 month; 1–6 months; 6–12 months; 1–3 years; 3–8 years; 8–12 years; 12–16 years; adult",unit:"ms",fields:["mean","upper limit"],stratifiedBy:"heart-rate band and age"},
    qrs: {ageBand:"0–1 month; 1–6 months; 6–12 months; 1–3 years; 3–8 years; 8–12 years; 12–16 years; adult",unit:"ms",fields:["mean","98th-percentile upper limit"]},
    voltage: {ageBand:"same age columns as QRS",unit:"mm at 10 mm/mV",fields:["mean","98th-percentile upper limit"],leads:"lead-specific R/S/Q tables"}
  },
  dataPolicy: "These tables supplement the college lecture. Do not overwrite course rules, interpolate empty PR cells, or treat population reference values as diagnostic cut-offs."
};

export const PEDIATRIC_REFERENCE_HIERARCHY = {
  primary: "University of Tripoli ECG 5th Year 2026 lecture",
  supplements: [
    "APLS 6th edition 2017 age-point heart-rate reference",
    "Royal Children's Hospital Melbourne — Basic paediatric ECG interpretation (updated September 2023)",
    "Royal Children's Hospital Melbourne — Supraventricular Tachycardia (updated January 2022)"
  ],
  hrAttributionIssue: "Lecture slide 35 labels its awake/sleep table as APLS. The exact awake/sleep values match the PALS 2015 quick-reference table; the published APLS 6th-edition age-point table is different. Keep the lecture table and APLS table separate and identify the discrepancy.",
  clinicalRule: "Never merge ranges from different sources, interpolate a missing cell, or call a model starting value a published mean."
};

// Age-band QRS duration table transcribed from University of Tripoli ECG 5th Year 2026, slide 48.
// Each upperLimitMs is the parenthesised upper limit of normal shown in the lecture image.
export const PEDIATRIC_COURSE_QRS_AGE_REFERENCE = [
  {ageBand:'0–1 month',maxMonths:1,meanMs:50,upperLimitMs:70,slide:48},
  {ageBand:'1–6 months',maxMonths:6,meanMs:50,upperLimitMs:70,slide:48},
  {ageBand:'6–12 months',maxMonths:12,meanMs:50,upperLimitMs:70,slide:48},
  {ageBand:'1–3 years',maxMonths:36,meanMs:60,upperLimitMs:70,slide:48},
  {ageBand:'3–8 years',maxMonths:96,meanMs:70,upperLimitMs:80,slide:48},
  {ageBand:'8–12 years',maxMonths:144,meanMs:70,upperLimitMs:90,slide:48},
  {ageBand:'12–16 years',maxMonths:192,meanMs:70,upperLimitMs:100,slide:48},
  {ageBand:'Adult',maxMonths:Infinity,meanMs:80,upperLimitMs:100,slide:48}
];

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]