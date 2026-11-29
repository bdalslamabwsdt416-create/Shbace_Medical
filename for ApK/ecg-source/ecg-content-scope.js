const VALID_SCOPES = new Set(['college', 'all']);
const VALID_TIERS = new Set(['college', 'shared', 'supplementary']);

const TIER_BY_ID = Object.freeze({
  'ecg-definition': 'college',
  'conduction-sequence': 'college',
  'lead-placement': 'college',
  'paper-calibration': 'college',
  'heart-rate-methods': 'college',
  'qrs-axis': 'college',
  'wave-intervals': 'college',
  'ecg-changes': 'college',
  'rhythm-library': 'college',
  'ventricular-hypertrophy': 'college',
  'college-clinical-cases': 'college',
  'measurement-challenge-bank': 'supplementary',
  'original-12lead-cases': 'supplementary',
  'pacemaker-learning': 'supplementary',
  'advanced-rhythm-mechanisms': 'supplementary',
  'pediatric-reference-tools': 'shared',
  'axis-age-practice': 'shared',
  'hypertrophy-age-practice': 'shared',
  'Clinical foundations': 'college',
  'Conduction sequence': 'college',
  'Waveforms': 'college',
  'ST segment': 'college',
  'Intervals': 'college',
  'AV conduction': 'college',
  'QT interval': 'college',
  'Rate calculation': 'college',
  'ECG calibration': 'college',
  'Lead orientation': 'college',
  'Paediatric interpretation': 'college',
  'Irregular rhythms': 'college',
  'Electrical-mechanical correlation': 'college',
  'Clinical synthesis': 'college',
  'Pacemaker hierarchy': 'supplementary',
  'Cell-to-cell conduction': 'supplementary'
});

let activeScope = 'all';

function readSavedScope() {
  try {
    const saved = localStorage.getItem('medara.ecg.contentScope');
    return VALID_SCOPES.has(saved) ? saved : 'all';
  } catch (_) {
    return 'all';
  }
}

export function getContentScope() {
  return activeScope;
}

export function contentTierOf(item, fallback = 'supplementary') {
  if (typeof item === 'string') {
    const tier = TIER_BY_ID[item];
    return VALID_TIERS.has(tier) ? tier : fallback;
  }
  const explicit = item?.contentTier || item?.scopeTier || item?.tier;
  if (VALID_TIERS.has(explicit)) return explicit;
  const id = item?.contentId || item?.id;
  if (id && VALID_TIERS.has(TIER_BY_ID[id])) return TIER_BY_ID[id];
  const source = [
    item?.source,
    item?.sourceLine,
    item?.sources,
    item?.reference,
    item?.references
  ].flat(Infinity).filter(Boolean).join(' ');
  const hasCollegeSource = /ECG\s*5th\s*Year\s*2026|University of Tripoli.*ECG/i.test(source);
  const hasSupplementarySource = /RCH|Royal Children.?s Hospital|APLS|PALS|supplementary|extended reference/i.test(source);
  if (hasCollegeSource && hasSupplementarySource) return 'shared';
  if (hasCollegeSource) return 'college';
  if (hasSupplementarySource) return 'supplementary';
  return fallback;
}

export function isContentVisible(item, scope = activeScope, fallback = 'supplementary') {
  if (scope !== 'college') return true;
  return contentTierOf(item, fallback) !== 'supplementary';
}

export function setContentScope(scope) {
  if (!VALID_SCOPES.has(scope)) return activeScope;
  activeScope = scope;
  document.documentElement.dataset.ecgScope = scope;
  try { localStorage.setItem('medara.ecg.contentScope', scope); } catch (_) {}
  applyContentVisibility(document);
  window.dispatchEvent(new CustomEvent('medara:ecg-scope-change', { detail: { scope } }));
  return activeScope;
}

export function applyContentVisibility(root = document, scope = activeScope) {
  if (!root?.querySelectorAll) return;
  const nodes = [];
  if (root.matches?.('[data-content-tier]')) nodes.push(root);
  nodes.push(...root.querySelectorAll('[data-content-tier]'));
  nodes.forEach(node => {
    const visible = isContentVisible({ contentTier: node.dataset.contentTier }, scope);
    node.classList.toggle('ecg-scope-filtered', !visible);
  });
}

activeScope = readSavedScope();
if (typeof document !== 'undefined') {
  document.documentElement.dataset.ecgScope = activeScope;
  if (typeof window !== 'undefined' && !window.__medaraContentScopeBound) {
    window.__medaraContentScopeBound = true;
    window.addEventListener('medara:ecg-scope-change', event => {
      const scope = event.detail?.scope || document.documentElement.dataset.ecgScope || activeScope;
      if (VALID_SCOPES.has(scope)) activeScope = scope;
      applyContentVisibility(document, activeScope);
    });
  }
}

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]