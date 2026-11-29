import { PAEDIATRIC_ECG_PATTERN_CATALOG, PAEDIATRIC_ECG_PATTERN_BY_ID, PAEDIATRIC_ECG_PATTERN_CATALOG_VERSION } from './paediatric-ecg-pattern-catalog.js';

const severityRank = { "urgent-review": 0, review: 1, info: 2 };
const gradeRank = { "Strongly supported": 0, Possible: 1, "Insufficient information": 2, "Technical limitation": 3 };
const IMPLEMENTED_PATTERN_RULE_IDS = Object.freeze([
  "AV-01","AV-02","AV-03","AV-04","AV-05","AV-06","AV-07",
  "AX-01","AX-02","AX-03","AX-04","AX-05",
  "CTX-02","CTX-03","CTX-04","CTX-05","CTX-06",
  "ECT-01","ECT-02","ECT-03","ECT-04",
  "GEN-01","GEN-02","GEN-03","GEN-04",
  "HYP-01","HYP-02","HYP-03","HYP-04","HYP-05",
  "IVC-01","IVC-02","IVC-03","IVC-06",
  "NSR-01","NSR-02","NSR-03","NSR-05",
  "PRE-01","PRE-02",
  "QRS-01","QRS-02","QRS-03",
  "REP-01","REP-02","REP-03","REP-04","REP-05","REP-06","REP-07","REP-08","REP-09","REP-11","REP-12","REP-13","REP-14","REP-15",
  "SIN-01","SIN-02","SIN-03","SIN-04",
  "TAC-01","TAC-02","TAC-03","TAC-04","TAC-05","TAC-06","TAC-07","TAC-08","TAC-09","TAC-10","TAC-11",
  "TEC-01","TEC-02","TEC-04","TEC-05"
]);
const unique = values => [...new Set((values || []).filter(Boolean))];

function pending(ruleId, supporting, missing = [], contradicting = []) {
  const rule = PAEDIATRIC_ECG_PATTERN_BY_ID[ruleId];
  if (!rule || rule.verified || rule.thresholdStatus === "THRESHOLD_PENDING") return null;
  return {
    ruleId,
    title: rule.title,
    grade: ruleId === "GEN-03" ? "Technical limitation" :
      ["GEN-01", "GEN-02", "GEN-04"].includes(ruleId) ? "Insufficient information" : "Possible",
    supporting: unique(supporting),
    contradicting: unique(contradicting),
    missing: unique(missing),
    severity: rule.severity,
    nextQuestion: rule.nextQuestion,
    sourceId: rule.sourceId,
    sourceReferences: rule.sourceReferences,
    sourceLocation: rule.sourceLocation,
    sourceStatus: rule.sourceStatus,
    thresholdStatus: rule.thresholdStatus,
    verified: false,
    statusLabel: "Educational draft — pending clinical review",
    limitations: rule.limitations
  };
}

export function evaluatePaediatricECGPatterns(data, analysis) {
  const d = data || {};
  const r = analysis || {};
  const matches = [];
  const add = (id, evidence, missing, alternatives) => {
    const item = pending(id, evidence, missing, alternatives);
    if (item) matches.push(item);
  };
  const narrow = r.qrsTachyClassification === "narrow";
  const wide = r.qrsTachyClassification === "wide";
  const qrsNarrowForAge = d.qrsWidthVisual === "narrow" ||
    (d.qrs != null && r.upperQRS != null && d.qrs <= r.upperQRS);
  const qrsWideForAge = d.qrsWidthVisual === "wide" ||
    (d.qrs != null && r.upperQRS != null && d.qrs > r.upperQRS);
  const fastScreen = r.tachyRateCandidate === true || r.palsRateThresholdCandidate === true;
  const visibleP = ["sinus", "abnormal", "multiple", "flutter", "retrograde"].includes(d.p);
  const fullGain = d.gain === "10" && ["25", "50"].includes(d.speed);

  if (d.p === "sinus" && d.av === "one" && d.regularity === "regular" && (narrow || d.qrsWidthVisual === "narrow")) {
    add("SIN-01", ["P-wave appearance is described as sinus-compatible in Lead II", "Reported 1:1 P–QRS relationship", "Regular R–R spacing", "QRS described as narrow"], ["Confirm positive P-wave polarity in II, III and aVF, fixed PR and age/state-appropriate rate"], ["Ectopic atrial rhythm, junctional rhythm with retrograde P waves, limb-lead reversal"]);

  }
  const physiologicalStress = (d.context || []).some(x => ["fever", "dehydration", "hypoxia"].includes(x)) ||
    ["distressed", "fever", "exercise"].includes(d.activity);
  if (d.p === "sinus" && d.av === "one" &&
      (r.d?.rateStatus === "fast" || (r.d?.rateStatus === "contextual" && physiologicalStress)) &&
      d.onset === "gradual") {
    add("SIN-02", ["Sinus-compatible P-wave appearance in Lead II", "Reported 1:1 P–QRS conduction", "Gradual onset is reported", "Rate is above the selected age/state reference or is interpreted in physiological stress context"], ["Confirm P-wave polarity across II, III and aVF, beat-to-beat rate variability and the clinical cause"], ["Re-entry SVT if the rate is fixed and onset/offset is abrupt; focal atrial tachycardia or flutter"]);
  }
  if (d.p === "sinus" && d.av === "one" && (r.d?.rateStatus === "slow" || (d.hr != null && d.hr > 0 && d.hr < 60))) {
    add("SIN-03", ["Sinus-compatible P-wave appearance", "Reported 1:1 conduction", "Slow ventricular rate is recorded"], ["Confirm sleep/activity state, perfusion, pauses, medication and the complete rhythm strip"], ["Physiological sleep/high vagal tone; sinus node dysfunction; AV conduction disorder"]);
  }
  if (d.p === "sinus" && d.regularity === "irregular" && d.atrialRegularity === "regular") {
    add("SIN-04", ["Sinus-compatible P morphology", "Ventricular R–R intervals are irregular", "Atrial P–P intervals are described as regular"], ["Review respiratory phase and beat-to-beat P–P/R–R relation over a long strip"], ["Ectopy or intermittent AV conduction if the irregularity is not respiratory"]);
  }
  if (d.p === "abnormal" && d.av === "one" &&
      (d.pPolarityII === "negative" || d.pPolarityAVF === "negative" || d.pPolarityI === "negative") &&
      r.d?.rateStatus !== "fast") {
    add("NSR-01", ["P waves are reported as visible but non-sinus in appearance", "At least one of Lead I, II or aVF has negative P polarity", "A 1:1 P–QRS relationship is reported"], ["Confirm the P-wave axis in at least three limb leads, fixed PR and rate against the age/state reference"], ["Junctional rhythm with retrograde P waves, limb-lead reversal, dextrocardia"]);
  }
  if (["two", "three-plus"].includes(d.pMorphCount) && d.prBehaviour === "variable" &&
      ["within", "unknown", "contextual"].includes(r.d?.rateStatus || "unknown") &&
      d.p !== "fibrillatory") {
    add("NSR-02", ["More than one P-wave morphology is reported", "PR interval varies between conducted beats", "The ventricular rate is not documented as fast"], ["Confirm gradual changes between P morphologies and PR intervals on the original strip"], ["Frequent PACs, multifocal atrial tachycardia if the rate is fast, sinus arrhythmia"]);
  }
  if ((d.p === "retrograde" || d.p === "absent") && qrsNarrowForAge &&
      d.regularity === "regular" && !fastScreen && r.d?.rateStatus !== "slow") {
    add("NSR-03", ["A regular rhythm is reported", "P waves are absent or described as retrograde", "QRS is narrow relative to the age reference"], ["Confirm P-wave timing before/during/after QRS, PR where measurable and the rate against age"], ["SVT re-entry if fast and abrupt, ectopic atrial rhythm, junctional escape"]);
  }
  if (r.d?.rateStatus === "slow" && qrsWideForAge &&
      (d.p === "absent" || d.av === "dissociation" || d.av === "complete") &&
      !d.zeroQRSCount) {
    add("NSR-05", ["A slow ventricular rate is reported", "QRS is wide relative to the age reference", "P waves are absent or reported independent of QRS"], ["Confirm a sufficiently long strip, capture/fusion, device status, electrolyte results and clinical perfusion"], ["Complete AV block with ventricular escape, paced rhythm, severe conduction/metabolic disturbance"]);
  }
  if (fastScreen && narrow && d.regularity === "regular" && (d.p === "absent" || d.p === "retrograde") && d.onset === "sudden") {
    add("TAC-01", ["Age-group rate screen is met", "Regular rhythm", "Narrow QRS category", "No separate antegrade P waves or possible retrograde atrial activity", "Abrupt onset/offset is reported"], ["Confirm cycle-length stability, RP interval, atrial activity in II/III/aVF and baseline pre-excitation"], ["Atrial flutter, focal atrial tachycardia, JET"]);
  }
  if (d.p === "abnormal" && (r.d?.rateStatus === "fast" || (d.atrialRate != null && d.hr != null && d.atrialRate > d.hr)) &&
      ["one", "variable", "twoone", "highgrade", "atrial-more"].includes(d.av) &&
      d.pMorphCount !== "three-plus") {
    add("TAC-02", ["Discrete P waves are reported with a morphology different from sinus", "The atrial or ventricular rate is above the selected age/state reference, or atrial activity exceeds ventricular activation", "Atrial activity is reported as conducting 1:1 or with AV block"], ["Count P waves separately from QRS in a 6-second strip and review warm-up/cool-down and P morphology across multiple leads"], ["Sinus tachycardia, re-entry SVT, atrial flutter, multifocal atrial tachycardia"]);
  }
  if (fastScreen && qrsNarrowForAge && d.atrialRate != null && d.hr != null &&
      d.hr >= d.atrialRate && d.av === "dissociation") {
    add("TAC-03", ["Narrow-complex tachycardia screen is met", "Ventricular rate is at least as fast as atrial rate", "AV dissociation is reported"],
      ["Confirm independent atrial/ventricular cycle lengths, retrograde P timing and postoperative context if present"],
      ["AVNRT/AVRT, focal atrial tachycardia with block, ventricular tachycardia"]);
  }
  if (fastScreen && wide) {
    add("TAC-07", ["Age-group rate screen is met", "QRS classified as wide for the tachycardia screen"], ["Confirm global QRS width, AV dissociation, capture/fusion beats, pre-excitation, baseline ECG and clinical compromise"], ["VT, SVT with aberrancy, pre-excited tachycardia, baseline bundle-branch delay"]);
    const priorConductionClue = d.special === "wpw" || d.special === "preexcitation" ||
      d.qrsMorph === "delta" ||
      (d.previousECG === "yes" && ["rbbb", "lbbb"].includes(d.qrsMorph));
    if (priorConductionClue && d.onset === "sudden") {
      add("TAC-11", ["Wide-complex tachycardia screen is met", "A delta/pre-excitation or bundle-branch clue is recorded", "A previous ECG is available or pre-excitation is explicitly selected", "Abrupt onset is reported"],
        ["Compare the original tachycardia with the baseline ECG and confirm pre-excitation/bundle-branch morphology in multiple leads"], 
        ["Ventricular tachycardia remains an essential alternative and is not excluded"]);
    }
  }
  if (d.wideRunPattern === "same-runs" && d.qrsWidthVisual === "wide") {
    add("TAC-08", ["Runs of consecutive wide complexes with a similar reported morphology"], ["Count consecutive beats and run duration; check AV dissociation, capture/fusion and compare baseline ECG"], ["SVT with fixed aberrancy or ventricular pacing"]);
  }
  if (d.wideRunPattern === "varying-runs" && d.qrsWidthVisual === "wide") {
    add("TAC-08", ["Runs of consecutive wide complexes with varying reported morphologies"], ["Confirm morphology across simultaneous leads, beat count, run duration and capture/fusion"], ["Multifocal ectopy, artefact, SVT with aberrancy"]);
    const knownLongQTContext = (r.qtReferenceValue != null && r.qtReferenceValue > 450) ||
      ["drug", "electrolyte", "family", "multiple"].includes(d.qtRisk) ||
      ["drugqt", "hypok", "hypocal"].includes(d.metabolic) ||
      d.c20Medication === "yes" || d.c20Electrolytes === "abnormal";
    if (knownLongQTContext) {
      add("TAC-09", ["Runs of changing wide-complex morphology are reported", "A prolonged-QT value or relevant medication/electrolyte/family risk context is recorded"], ["Confirm the characteristic changing QRS axis/amplitude around the baseline, QTc on the preceding baseline rhythm, exact medication/electrolytes and clinical state"], ["Other polymorphic VT, multifocal ventricular ectopy, artefact"]);
    }
  }
  // A flutter-like rhythm with more atrial than ventricular activations is already a usable
  // provisional pattern even before the learner completes the separate atrial-rate count.
  // Do not force GEN-01 merely because C11 is awaiting measurement.
  if (d.p === "flutter" && ["variable", "twoone", "highgrade", "atrial-more"].includes(d.av)) {
    if (d.atrialRate == null || d.hr == null) {
      add("TAC-04", [
        "Organised repeated flutter-like atrial activity is selected",
        "More atrial deflections than QRS complexes are reported",
        "The selected P–QRS relationship indicates that atrial activation is not consistently 1:1 with ventricular activation"
      ], [
        "Count distinct organised atrial waves in a 6-second Lead II strip and multiply by 10; compare the atrial rate with the recorded ventricular rate.",
        "Confirm continuous saw-tooth activity, the exact atrial:ventricular ratio and the sequence on a longer rhythm strip."
      ], ["Focal atrial tachycardia with AV block, coarse atrial fibrillation, artefact"]);
    } else if (d.atrialRate > d.hr) {
      add("TAC-04", ["Organised repeated flutter-like atrial activity selected", "Atrial rate is measured separately and exceeds ventricular rate", "AV conduction is reported as blocked or variable"], ["Confirm continuous saw-tooth flutter waves, the exact atrial:ventricular ratio and the pattern on a long rhythm strip"], ["Focal atrial tachycardia with block, coarse atrial fibrillation, artefact"]);
    }
  }
  if (d.p === "fibrillatory" && d.regularity === "irregular") {
    add("TAC-05", ["Fibrillatory baseline selected", "Irregular ventricular response reported"], ["Exclude artefact and inspect a sufficiently long rhythm strip"], ["Flutter with variable AV conduction"]);
  }
  if (d.p === "fibrillatory" && d.zeroQRSCount === true && d.pulse === "absent" &&
      d.quality === "good" && d.leads === "verified") {
    add("TAC-10", ["Chaotic/fibrillatory baseline is selected", "No QRS complexes are counted in the 6-second window", "No pulse is reported", "Recording quality and lead placement are marked interpretable"],
      ["This pattern is a clinical emergency: confirm the child directly, check another lead/recording segment and exclude disconnection or artefact; do not delay emergency clinical response for this report"],
      ["Artefact, tremor, electrode disconnection, very low-amplitude signal"]);
  }
  if (d.p === "multiple" && d.pMorphCount === "three-plus" && d.regularity === "irregular" &&
      d.atrialRate != null && d.hr != null && d.atrialRate > d.hr && d.prBehaviour === "variable") {
    add("TAC-06", ["At least three P-wave morphologies are selected", "Irregular ventricular rhythm reported", "Atrial rate exceeds ventricular rate", "PR behaviour is variable"], ["Confirm at least three distinct P-wave morphologies in multiple leads and compare atrial/ventricular rates on the original tracing"], ["Atrial fibrillation if discrete P waves are absent, frequent PACs, wandering atrial pacemaker"]);
  }
  if (d.ectopy === "pac") add("ECT-01", ["An early beat with a preceding P wave is reported"], ["Confirm timing, premature P morphology and compensatory/non-compensatory pause"], ["Blocked PAC or sinus arrhythmia"]);
  if (d.c16EctopyStatus === "present" && d.ectopyP === "yes" &&
      d.ectopyPause === "yes" && ["variable", "twoone", "highgrade"].includes(d.av)) {
    add("ECT-02", ["An early atrial deflection before the expected beat is reported", "A pause follows the early atrial event", "Some P waves are reported as non-conducted"], ["Inspect the preceding T wave for a premature P, confirm that no QRS follows it and compare the pause with the baseline PP interval"], ["Sinus pause/arrest, Mobitz II AV block, sinus bradycardia"]);
  }
  if (d.ectopy === "pvc") add("ECT-03", ["An early beat without reported preceding P", "Different/wide ectopic QRS reported"], ["Confirm premature timing, QRS morphology in multiple leads, T-wave direction and compensatory pause"], ["Aberrantly conducted PAC or artefact"]);
  if (d.ectopyPattern === "couplet" || d.ectopyPattern === "repeated" || d.ectopyPattern === "run") {
    add("ECT-04", ["Ectopy pattern described as " + d.ectopyPattern], ["Confirm beat count, coupling interval, frequency, run duration and symptoms"], ["Runs of ventricular tachycardia if consecutive wide ventricular complexes are confirmed"]);
  }
  if (d.av === "variable" && d.prBehaviour === "progressive" && visibleP) {
    add("AV-02", ["PR intervals progressively lengthen before a reported non-conducted P wave", "Atrial activity is described"], ["Confirm at least two progressive PR increments followed by a dropped QRS and exclude blocked PAC"], ["Blocked PAC; other second-degree AV conduction patterns"]);
  }
  if (d.av === "variable" && d.prBehaviour === "fixed-drop" && visibleP) {
    add("AV-03", ["Conducted PR intervals are reported as fixed", "Intermittent non-conducted P waves are reported"], ["Confirm constant conducted PR before and after dropped beats, sinus P timing and exclude blocked PAC/2:1 limitation"], ["Mobitz I, blocked PAC, high-grade AV block"]);
  }
  if (d.av === "one" && d.pr != null && r.prUpper != null &&
      d.pr > r.prUpper && d.prBehaviour === "constant" &&
      (d.c14PRBehaviour === "fixed" || (d.prIntervals || []).length >= 2)) {
    add("AV-01", ["Every P wave is reported to conduct to one QRS", "PR is above the supplied age/rate reference upper limit (" + r.prUpper + " ms)", "PR behaviour is described as fixed/constant"], ["Re-measure PR from P onset to QRS onset over at least three beats and compare against the exact age/rate cell"], ["Vagal tone, medication effect, myocarditis or measurement error"]);
  }
  if (d.av === "twoone") {
    add("AV-04", ["Every second P wave is reported as non-conducted"], ["Review longer rhythm strip, atrial/ventricular rates, PR behaviour and blocked PAC possibility"], ["Mobitz I or Mobitz II cannot be assigned from a 2:1 pattern alone"]);
  }
  if (d.av === "highgrade") {
    add("AV-05", ["Several consecutive P waves are reported as non-conducted"], ["Confirm how many consecutive P waves fail to conduct, escape rhythm and clinical perfusion"], ["Complete AV block if no atrial impulse conducts"]);
  }
  if (d.av === "complete" || d.av === "dissociation") {
    add(d.av === "complete" ? "AV-06" : "AV-07", ["P waves and QRS complexes are reported as independent"], ["Confirm AV dissociation over a sufficiently long strip and determine whether any atrial impulses conduct"], ["Isorhythmic AV dissociation, junctional rhythm or ventricular rhythm"]);
  }
  if (d.qrsMorph === "delta" || d.special === "wpw" || d.special === "preexcitation") {
    add("PRE-01", ["Delta wave / pre-excitation descriptor is selected"], ["Confirm PR against age, delta wave in multiple leads, global QRS width and previous ECG"], ["Other causes of short PR or initial QRS slurring"]);
  } else if (d.pr != null && r.prLower != null && d.pr < r.prLower && qrsNarrowForAge) {
    add("PRE-02", ["PR is below the supplied age/rate reference lower limit (" + r.prLower + " ms)", "No delta-wave/pre-excitation descriptor is selected", "QRS is within the supplied age reference"], ["Review the initial QRS upstroke in multiple leads and confirm P polarity in II; ask about palpitations"], ["Low atrial rhythm, junctional rhythm, concealed accessory pathway, measurement error"]);
  }
  if (d.axis) add("AX-01", ["Frontal QRS quadrant estimated from Lead I and aVF"], ["Refine with the most isoelectric limb lead and confirm electrode placement"], ["Limb-lead reversal or age-appropriate axis variation"]);
  const leftAxisOutsideAge = !!(d.axis && r.axisReferenceRange && d.axis.max < r.axisReferenceRange[0]);
  const rightAxisOutsideAge = !!(d.axis && r.axisReferenceRange && d.axis.min > r.axisReferenceRange[1]);
  const extremeAxisQuadrant = d.axisI === "negative" && d.axisAVF === "negative";
  if (r.ageDays != null && r.ageDays < 7 && d.axis) {
    add("AX-05", ["Patient age is under 7 days", "A frontal QRS quadrant has been estimated"], ["Do not apply a later infant/child axis range; obtain an appropriate neonatal reference and refine axis on the tracing"], ["Atypical limb-lead placement or an unrefined quadrant estimate"]);
  } else if (r.axisReferenceRange && leftAxisOutsideAge && !extremeAxisQuadrant && d.leads === "verified") {
    add("AX-02", ["Estimated QRS axis lies left of the supplied age-specific range", "Lead placement is marked verified"], ["Refine the axis with the most isoelectric lead and inspect Q/R morphology, voltage and pre-excitation"], ["LAFB, pre-excitation, ventricular hypertrophy, congenital lesion-related axis, limb-lead reversal"]);
  } else if (r.axisReferenceRange && rightAxisOutsideAge && !extremeAxisQuadrant && d.leads === "verified") {
    add("AX-03", ["Estimated QRS axis lies right of the supplied age-specific range", "Lead placement is marked verified"], ["Confirm age-specific neonatal range where applicable, P polarity in Lead I and precordial R progression"], ["RVH, LPFB, arm-lead reversal, dextrocardia, age-appropriate neonatal rightward axis"]);
  }
  if (extremeAxisQuadrant) {
    add("AX-04", ["Lead I QRS polarity is negative", "aVF QRS polarity is negative"], ["Repeat and verify limb-lead placement before interpreting a northwest/extreme axis; correlate with QRS morphology and rhythm"], ["Arm-lead reversal, ventricular origin/escape rhythm, major conduction or congenital abnormality"]);
  }
  if (d.qrsMorph === "rbbb" && qrsWideForAge) add("IVC-01", ["RBBB-like/rSr′ morphology selected", "QRS duration is above the supplied age-specific upper reference"], ["Confirm rSR′ in V1 and broad terminal S in I/V6; compare the previous tracing and surgical history"], ["Incomplete RBBB, RVH, post-operative change, Brugada-like pattern"]);
  if (d.qrsMorph === "rbbb" && qrsNarrowForAge) add("IVC-02", ["rSR′/RBBB-like morphology is selected", "QRS duration is not wide relative to the supplied age reference"], ["Confirm the R′ in V1 and QRS duration in multiple leads; correlate axis and congenital history"], ["Common age-related normal variant, RVH, ASD-related right-sided loading (clinical/echo review only)"]);
  if (d.qrsMorph === "lbbb" && qrsWideForAge) add("IVC-03", ["LBBB-like morphology selected", "QRS is wide relative to the supplied age reference"], ["Confirm broad monophasic R in I/V6 and QS/rS in V1; exclude pacing and pre-excitation"], ["Ventricular pacing, pre-excitation, cardiomyopathy/myocarditis"]);
  if (d.qrsMorph === "ivcd" && qrsWideForAge) add("IVC-06", ["QRS is wide relative to the age reference", "Selected morphology does not meet the entered RBBB/LBBB pattern"], ["Confirm the global QRS onset/end and exclude RBBB, LBBB, pre-excitation and pacing across the full tracing"], ["Electrolyte disturbance, medication effect, pre-excitation, pacing, myocardial disease, postoperative change"]);
  const postNeonatalV1PositiveT = d.t === "upright-v1" && r.ageDays != null && r.ageDays > 7;
  const rvhClues = [];
  if (d.rightVoltageStatus === "high") rvhClues.push("Age-adjusted right-sided voltage is reported high at standard gain");
  if (rightAxisOutsideAge) rvhClues.push("QRS axis estimate lies outside the supplied age reference interval");
  if (d.c17PathologicalQ === "yes") rvhClues.push("A possible pathological Q-wave clue is selected");
  if (postNeonatalV1PositiveT) rvhClues.push("Upright T in V1 is reported beyond the neonatal transition period");
  if (fullGain && rvhClues.length >= 2) {
    add("HYP-03", rvhClues,
      ["Confirm numeric R in V1 / S in V6, age in days, Q-wave lead and T-wave lead against the original tracing and the documented age table"],
      ["Normal age-related right ventricular dominance, incomplete RBBB, pre-excitation, lead misplacement"]);
  }
  if (d.pAmplitudeStatus === "high" && d.pPolarityII === "positive") {
    add("HYP-01", ["P-wave amplitude is reported above the age/lead reference", "P wave is positive in Lead II"], ["Confirm the numeric P-wave amplitude in the appropriate lead and compare with the age-specific table"], ["Normal age-related P-wave variation, lead placement or right-sided pressure/volume effects"]);
  }
  if (d.pDurationStatus === "prolonged" || d.pMorph === "broad") {
    add("HYP-02", ["P-wave duration is reported prolonged for age or morphology broad/notched"], ["Confirm numeric P duration and morphology in II and V1, then compare with the age-specific source"], ["Normal atrial variation, lead placement or other atrial conduction abnormality"]);
  }
  if (d.voltage === "lvh" && fullGain) add("HYP-04", ["Left-sided voltage is reported high at standard gain"], ["Confirm numeric V5/V6 R and V1 S amplitudes and associated Q/ST–T findings"], ["Normal high precordial voltage or lead placement variation"]);
  if (d.voltage === "both" && fullGain) add("HYP-05", ["Right- and left-sided voltage clues are both reported"], ["Confirm numeric lead-specific voltage and integrate axis, Q waves and repolarisation"], ["Age-related voltage dominance or technical lead placement"]);
  if (d.voltage === "low" && fullGain) add("QRS-03", ["Low QRS voltage is reported at standard gain"], ["Verify amplitude in limb and precordial leads and exclude poor contact/artefact"], ["Technical attenuation, pericardial effusion or myocardial disease"]);
  if (!["25", "50"].includes(d.speed) || d.gain !== "10") {
    add("TEC-04", ["Paper speed or gain is non-standard or unverified for the current reference tables"], ["Read the printed calibration on the original ECG and use a matching documented conversion; do not apply standard voltage thresholds until verified"], ["Incorrect machine preset, paper-feed/calibration error, manually altered gain"]);
  }
  if (d.qwaves === "deep" || d.qwaves === "v1" || d.qwaves === "lateral-absent") add("QRS-01", ["Possible abnormal Q-wave feature selected"], ["Measure Q-wave width/depth in the specific lead and compare with age-specific reference"], ["Age-appropriate Q waves, lead placement or ventricular hypertrophy"]);
  if (d.rProgression === "poor" || d.rProgression === "reverse") {
    add("QRS-02", ["Abnormal precordial R-wave progression selected"], ["Confirm V1–V6 lead positions and compare previous ECG"], ["Precordial lead misplacement or cardiac rotation"]);
    if (d.leads === "uncertain" || d.leads === "incorrect") {
      add("TEC-05", ["Abnormal R-wave progression and uncertain/possibly incorrect precordial lead placement"], ["Repeat precordial lead placement and compare V1–V6 transition with the previous tracing"], ["Dextrocardia or true cardiac/conduction pathology"]);
    }
  }
  if (d.pPolarityI === "negative" && d.axisI === "negative" && d.tPolarityI === "negative") {
    add("TEC-01", ["P, QRS and T are all reported negative in Lead I"], ["Confirm aVR polarity, right/left arm electrode positions and repeat limb leads"], ["Dextrocardia if precordial R-wave progression is also reversed"]);
  }
  if (d.axisI === "negative" && d.rProgression === "reverse") {
    add("TEC-02", ["Negative QRS in Lead I and reversed precordial R-wave progression are reported"], ["Confirm all limb and precordial lead positions, aVR polarity and repeat the ECG"], ["Limb-lead reversal, precordial lead misplacement or technical artefact"]);
  }
  if (d.st === "diffuse" || d.st === "regional-up") add("REP-01", ["ST elevation descriptor selected", "Affected lead distribution: " + (d.stDistribution || d.stLeads || "not assessed")], ["Review J point, TP baseline, contiguous leads, reciprocal changes and clinical context"], ["Early repolarisation, pericarditis, myocarditis or myocardial injury"]);
  if (d.st === "regional-down" || d.st === "horizontal") add("REP-02", ["ST depression descriptor selected"], ["Confirm horizontal/downsloping morphology, lead distribution and baseline"], ["Rate-related change, drug effect or myocardial injury"]);
  const ageDays = d.age == null ? null : d.ageUnit === "days" ? d.age : d.ageUnit === "months" ? d.age * 30.4375 : d.age * 365.25;
  if (d.t === "juvenile" || (d.c19TPattern === "inverted" && d.tDistribution === "v1-v3") ||
      (d.t === "upright-v1" && ageDays != null && ageDays <= 7)) {
    add("REP-03", ["Age-dependent T-wave finding recorded: " + d.t, "Age in days: " + (ageDays == null ? "not assessed" : ageDays), "The course and RCH descriptions differ during neonatal transition"], ["Confirm exact age in days, affected leads and source-specific timing before interpreting"], ["Pathological T-wave inversion/elevation outside the age-appropriate distribution"]);
  }
  if (["inversion", "peaked", "flat"].includes(d.t)) add("REP-04", ["T-wave pattern recorded as " + d.t, "Distribution: " + (d.tDistribution || "not assessed")], ["Compare exact lead distribution with age-specific normal variants, age in days when neonatal, and clinical symptoms"], ["Age-appropriate juvenile pattern, electrolyte or medication effect"]);
  if (d.metabolic === "hyperk") add("REP-05", ["Known high potassium is selected from the laboratory/context field"], ["Review measured potassium and correlate P, PR, QRS and T changes"], ["Other causes of peaked T waves; ECG does not quantify potassium"]);
  if (d.metabolic === "hypok") add("REP-06", ["Known low potassium is selected"], ["Correlate ST, T, U waves and measured potassium"], ["Other causes of non-specific repolarisation change"]);
  if (d.metabolic === "hypocal" || d.metabolic === "hypercal") add("REP-07", ["Calcium abnormality is selected"], ["Correlate QT interval with measured calcium and clinical status"], ["Medication or other causes of QT change"]);
  if (d.special === "brugada1" || d.special === "brugada2" || d.st === "coved") add("REP-08", ["Brugada-like right-precordial ST descriptor selected"], ["Confirm morphology, lead placement, fever/medication context and family history"], ["Other right-precordial ST patterns; syndrome diagnosis requires clinician assessment"]);
  if (r.qtReferenceValue != null && r.qtReferenceValue > 450) add("REP-09", ["QTc value above the general course comparator is reported", "Correction method: " + r.qtMethod], ["Manually recheck T-wave end, preceding RR, formula, age and medication/electrolyte context"], ["Measurement error or rate-correction effect; one ECG does not diagnose long-QT syndrome"]);
  if (d.u === "present") add("REP-11", ["Prominent U wave is reported"], ["Confirm a separate wave after T and correlate potassium, rate and medication"], ["T-wave notching or artefact"]);
  if (d.metabolic === "digoxin" || d.metabolic === "drugqt" || d.qtRisk === "drug" || d.c20Medication === "yes") add("REP-12", ["Medication exposure / drug effect is reported"], ["Record the actual medication, dose/time and measured electrolytes; ECG alone does not confirm toxicity"], ["Underlying disease or electrolyte disturbance"]);
  if (d.st === "diffuse" && d.otherPattern === "pericarditis") add("REP-13", ["Diffuse ST change and pericarditis context are both selected"], ["Review PR segment, reciprocal changes, symptoms and biomarkers"], ["Early repolarisation or myocarditis"]);
  if (d.otherPattern === "myocarditis" || d.heartHistory === "myocarditis") add("REP-14", ["Myocarditis is selected as a clinical context"], ["ECG cannot confirm or exclude myocarditis; correlate examination, biomarkers and imaging"], ["Cardiomyopathy, pericarditis or non-specific ST–T changes"]);
  const reciprocalChangeRecorded = /reciprocal|opposite lead|معاكس|معاكسة/i.test(d.stNotes || "") ||
    /reciprocal|opposite lead|معاكس|معاكسة/i.test(d.morphNotes || "");
  if (["regional-up", "regional-down"].includes(d.st) &&
      ["deep", "v1"].includes(d.qwaves) && reciprocalChangeRecorded) {
    add("REP-15", ["Localised ST elevation/depression is selected", "An abnormal Q-wave feature is selected", "Reciprocal change is explicitly recorded in the notes"], ["Confirm contiguous lead distribution, Q-wave width/depth, reciprocal leads, symptoms, previous ECG and coronary/Kawasaki context"], ["Myocarditis, pericarditis, early repolarisation, congenital coronary anomaly"]);
  }
  if (d.special === "paced" || d.device === "paced" || d.device === "spikes" || d.device === "malfunction") add("CTX-05", ["Pacing / device observation selected"], ["Confirm spike timing, capture, sensing and compare with device history"], ["Underlying intrinsic rhythm or pacing artefact"]);
  if (d.pAmplitudeStatus === "high" && d.rightVoltageStatus === "high" &&
      rightAxisOutsideAge && fullGain) {
    add("CTX-02", ["P-wave amplitude is reported above age/lead reference (RAE clue)", "Right-sided voltage is reported high", "QRS axis lies right of the age reference"], ["Confirm P amplitude, R in V1/S in V6, frontal axis and right-precordial strain on the original tracing; ECG sensitivity is limited"], ["Normal age-related RV dominance, isolated RVH, congenital heart disease, lead misplacement"]);
  }
  if (d.heartHistory === "congenital" && (extremeAxisQuadrant || leftAxisOutsideAge || rightAxisOutsideAge ||
      ["rvh", "lvh", "both"].includes(d.voltage))) {
    add("CTX-03", ["Known congenital heart disease is recorded", "An atypical axis or ventricular voltage pattern is also recorded"], ["Identify the congenital lesion and compare the observed axis/morphology with its known expected pattern; clinician decides which associations are relevant"], ["Age-related dominance, lead placement, conduction abnormality"]);
  }
  const cardiomyopathyRisk = d.c20Family === "yes" || d.familyRiskStatus === "yes" ||
    (d.symptoms || []).includes("syncope") || (d.symptoms || []).includes("exertional-syncope");
  if (["lvh", "both"].includes(d.voltage) && d.qwaves === "deep" &&
      (["regional-up", "regional-down", "horizontal"].includes(d.st) || ["inversion", "peaked", "flat", "juvenile"].includes(d.t)) &&
      cardiomyopathyRisk) {
    add("CTX-04", ["High-voltage ventricular pattern is recorded", "Deep Q-wave morphology is selected", "ST/T repolarisation abnormality is recorded", "Syncope/exertional syncope or relevant family history is present"], ["Confirm Q-wave width/depth, voltage criteria, T/ST distribution and family history; ECG clues do not diagnose HCM/cardiomyopathy"], ["Normal paediatric voltage variants, athlete-related remodelling, other ventricular hypertrophy, myocarditis"]);
  }
  if (d.heartHistory === "surgery" || d.c20Surgery === "yes") add("CTX-06", ["Previous cardiac surgery is reported"], ["Identify operation and compare baseline postoperative ECG"], ["Congenital lesion-related or acquired conduction pattern"]);
  if (d.c20PreviousECG === "yes") {
    // A previous ECG is comparison context, not a diagnosis-producing signal.
    r.previousECGContext = "Previous ECG comparison is available; compare rate, axis, intervals and morphology directly.";
  }

  const validation = r.validation || { errors: [], warnings: [] };
  if (validation.errors?.some(x => /conflict/i.test(x))) {
    add("GEN-04", ["Conflicting inputs were detected by validation"], ["Resolve every flagged contradiction before interpreting the affected pattern"], []);
  }
  if (r.status === "warning" && validation.warnings?.some(x => /quality|lead placement|calibration/i.test(x))) {
    add("GEN-03", ["Technical adequacy is limited or uncertain"], ["Repeat or verify technical quality, speed/gain and lead placement"], []);
  }
  if (r.status === "incomplete" || (d.hr == null && !visibleP)) {
    add("GEN-02", ["Core ECG data are incomplete"], ["Enter the next essential rhythm feature or measurement"], []);
  }
  if (!matches.length) {
    const fallback = pending("GEN-01", ["No catalogue pattern met its minimum documented input prerequisites"], ["Provide one additional discriminating ECG feature from the original tracing"], []);
    if (fallback) matches.push(fallback);
  }

  matches.sort((a, b) =>
    (gradeRank[a.grade] ?? 9) - (gradeRank[b.grade] ?? 9) ||
    b.supporting.length - a.supporting.length ||
    (severityRank[a.severity] ?? 9) - (severityRank[b.severity] ?? 9) ||
    a.ruleId.localeCompare(b.ruleId)
  );

  const candidates = matches.map(match => ({
    ...match,
    title: match.title,
    statusLabel: "Educational draft — pending clinical review",
    phrase: match.severity === "urgent-review"
      ? "Pattern consistent with " + match.title + " — confirm on the original tracing."
      : "Possible pattern: " + match.title + ". Confirm on the original tracing."
  }));
  const awaitingFlutterAtrialRate = d.p === "flutter" &&
    ["variable", "twoone", "highgrade", "atrial-more"].includes(d.av) &&
    (d.atrialRate == null || d.hr == null);
  const nextQuestion = awaitingFlutterAtrialRate
    ? "In the same 6-second Lead II strip, how many distinct organised flutter waves are present? Enter the count to calculate the atrial rate and compare it with the ventricular rate."
    : (candidates.find(x => x.nextQuestion)?.nextQuestion ||
      "Which missing feature can you confirm most reliably on the original tracing?");
  const quickFlags = [
    d.age != null && !!d.ageUnit,                                      // C1
    d.hr != null || d.zeroQRSCount === true || d.sixSecondCount != null, // C2
    ["regular", "irregular", "uncertain"].includes(d.regularity),      // C3
    !!d.p && !!d.pqrsObservation,                                     // C4
    d.pr != null || ["absent", "fibrillatory"].includes(d.p),         // C5
    d.qrs != null || ["narrow", "wide"].includes(d.qrsWidthVisual),   // C6
    !!d.axisI && !!d.axisAVF,                                          // C7
    d.qt != null || d.qtc != null || d.c8Status === "not-assessed", // C8
    ["normal", "abnormal", "not-assessed"].includes(d.c9Status) &&
      (d.c9Status !== "abnormal" || !!d.c9Type),                      // C9
    !!d.activity && !!d.indication && !!d.quality && !!d.leads && !!d.state && !!d.pulse &&
      d.symptoms?.length > 0 && d.context?.length > 0 && !!d.onset    // C10
  ];
  const quickCoreReviewed = quickFlags.filter(Boolean).length;
  const checkedCorePlus = [
    d.c11PCountRaw != null && d.c11PCountRaw !== "",                                            // C11
    !!d.pMorphCount && !!d.pPolarityII && !!d.pPolarityAVF &&
      !!d.pAmplitudeStatus && !!d.pDurationStatus,                    // C12
    !!d.c13AVPattern,                                                // C13
    !!d.c14PRBehaviour && !!d.prPause,                               // C14
    !!d.qrsMorphC15,                                                 // C15
    d.c16EctopyStatus === "absent" ||
      (d.c16EctopyStatus === "present" && !!d.ectopyP && !!d.ectopyQRS &&
       !!d.ectopyPause && !!d.ectopyPattern),                         // C16
    !!d.rightVoltageStatus && !!d.leftVoltageStatus &&
      !!d.c17PathologicalQ && !!d.rProgression,                       // C17
    !!d.c18STStatus && !!d.stDistribution,                            // C18
    !!d.c19TPattern && !!d.tDistribution && !!d.c19UStatus,           // C19
    !!d.previousECG && !!d.electrolyteStatus && !!d.medicationStatus &&
      !!d.familyRiskStatus && !!d.surgeryStatus                       // C20
  ].filter(Boolean).length;
  const mappedRules = PAEDIATRIC_ECG_PATTERN_CATALOG.filter(rule => IMPLEMENTED_PATTERN_RULE_IDS.includes(rule.ruleId));
  const thresholdBlockedRuleIds = mappedRules.filter(rule => rule.thresholdStatus === "THRESHOLD_PENDING").map(rule => rule.ruleId);
  const unmappedRuleIds = PAEDIATRIC_ECG_PATTERN_CATALOG.filter(rule => !IMPLEMENTED_PATTERN_RULE_IDS.includes(rule.ruleId)).map(rule => rule.ruleId);
  return {
    catalogueVersion: PAEDIATRIC_ECG_PATTERN_CATALOG_VERSION,
    cataloguePatternCount: PAEDIATRIC_ECG_PATTERN_CATALOG.length,
    predicateRuleCount: mappedRules.length,
    candidateEligiblePredicateCount: mappedRules.length - thresholdBlockedRuleIds.length,
    thresholdBlockedRuleIds,
    unmappedRuleIds,
    candidates,
    mainPattern: candidates[0] || null,
    nextQuestion,
    reviewCoverage: { quickCore: quickCoreReviewed, quickCoreTotal: 10,
      corePlus: quickCoreReviewed + checkedCorePlus, corePlusTotal: 20,
      expandedCore: checkedCorePlus, expandedCoreTotal: 10 },
    pendingClinicianReviewCount: PAEDIATRIC_ECG_PATTERN_CATALOG.filter(x => x.verified === false).length,
    sourceReferenceCoverage: PAEDIATRIC_ECG_PATTERN_CATALOG.filter(x => !!x.sourceReferences).length,
    thresholdPendingCount: PAEDIATRIC_ECG_PATTERN_CATALOG.filter(x => x.thresholdStatus === "THRESHOLD_PENDING").length,
    activatedThresholds: PAEDIATRIC_ECG_PATTERN_CATALOG.filter(x => x.verified && x.thresholdStatus !== "THRESHOLD_PENDING").map(x => x.ruleId)
  };
}

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]