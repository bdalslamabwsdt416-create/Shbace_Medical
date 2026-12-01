// ECG design layer: shares light/dark tokens across every panel, preserves ECG figures, and fits phone layouts.
const ROOT = '#shbEcgOriginalRoot';
// Clinical trace paper and drawings keep their own colours.
const KEEP = /svg|canvas|\bpath\b|\brect\b|circle|polyline|\bline\b|\btext\b|trace(?!-note)|tracing|waveform|strip(?!-note)|paper(?!-(heading|expand|reset|guide))|ecg-ruler|stage|marker|electrode(?!-detail)|legend|swatch|-dot\b|#ecg-heart|#rhythm-heart|#ecg-thorax-view|rhythm-visual|figure|sheet|pedi-guide/i;
const rgb = value => {
  const v = String(value || '').trim();
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i.exec(v);
  if (m) return {r:+m[1],g:+m[2],b:+m[3],a:m[4]===undefined?1:+m[4]};
  const h = /^#([\da-f]{3,8})$/i.exec(v);
  if (!h) return null;
  let hex = h[1];
  if (hex.length===3||hex.length===4) hex = hex.split('').map(x=>x+x).join('');
  if (hex.length!==6&&hex.length!==8) return null;
  return {r:parseInt(hex.slice(0,2),16),g:parseInt(hex.slice(2,4),16),b:parseInt(hex.slice(4,6),16),a:hex.length===8?parseInt(hex.slice(6,8),16)/255:1};
};
const lum = c => (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
const reddish = c => c.r > c.g * 1.35 && c.r > c.b * 1.1;

function remap(rule) {
  const s = rule.style, out = [];
  const semantic = /\.(?:correct|wrong|success|error|danger|warning|good)(?:\b|[.:])/i.test(rule.selectorText || '');
  const fg = rgb(s.color);
  if (!semantic && fg && lum(fg) < 0.6) {
    const textColor = reddish(fg) ? 'var(--shb-accent-text,#8fd3ff)' : lum(fg) < 0.22 ? 'var(--shb-text-strong,#eef6ff)' : 'var(--shb-muted,#c3d8ec)';
    out.push('color:' + textColor);
  }
  const bg = s.backgroundColor + ' ' + s.backgroundImage + ' ' + s.background;
  const colours = (bg.match(/rgba?\([^)]*\)|#[\da-f]{3,8}\b/gi) || []).map(rgb).filter(c => c && c.a > 0.4);
  if (!semantic) {
    if (colours.some(c => reddish(c) && lum(c) < 0.55)) out.push('background:var(--shb-accent-fill,#1668b8)');
    else if (colours.some(c => lum(c) > 0.7 || lum(c) < 0.38)) out.push('background:var(--shb-surface,#12233a)');
  }
  const edge = rgb(s.borderTopColor || s.borderBottomColor || s.borderLeftColor);
  if (!semantic && edge && edge.a > 0.4 && (lum(edge) > 0.55 || reddish(edge))) out.push('border-color:var(--shb-line,rgba(95,165,214,.34))');
  const size = /^([\d.]+)px$/.exec(s.fontSize);
  if (size && +size[1] < 13) out.push('font-size:13px');
  return out.map(d => d + '!important').join(';');
}
function walk(rules) {
  let css = '';
  for (const rule of rules) {
    if (rule.media) { const inner = walk(rule.cssRules); if (inner) css += '@media ' + rule.media.mediaText + '{' + inner + '}'; continue; }
    if (!rule.selectorText) continue;
    const body = remap(rule);
    if (!body) continue;
    // Split on top-level commas only, so :is(a,b) stays whole.
    const parts = rule.selectorText.split(/,(?![^(]*\))/).map(p => p.trim()).filter(p => !KEEP.test(p));
    if (!parts.length) continue;
    css += parts.map(p => p.startsWith('.shb-ecg-root') ? ROOT + p.slice('.shb-ecg-root'.length) : ROOT + ' ' + p).join(',') + '{' + body + '}';
  }
  return css;
}

const FIXED = `
${ROOT}{font-size:1em;line-height:1.55;background:transparent!important}
${ROOT} .ecg-main{padding-left:0!important;padding-right:0!important;max-width:none!important;width:100%!important}
${ROOT} :is(p,li,dd,dt,td,th,label,figcaption){line-height:1.55}
${ROOT} :is(p,li){font-size:max(14px,1em)}
${ROOT} small{font-size:12.5px!important}
${ROOT} :is(p,li,small,label,dd,summary){opacity:1!important}
${ROOT} summary{color:#8fd3ff!important}
${ROOT} :is(button,[role=tab])[aria-pressed=true],${ROOT} :is(button,[role=tab])[aria-selected=true],${ROOT} button.active{background:linear-gradient(135deg,#1673cf,#12809f)!important;color:#fff!important;border-color:#4cc4f0!important}
${ROOT} :is(button,[role=tab])[aria-pressed=true] *,${ROOT} :is(button,[role=tab])[aria-selected=true] *,${ROOT} button.active *{color:#fff!important}
.shb-ecg-route,.shb-ecg-route>.shb-ecg-host{padding-left:0!important;padding-right:0!important}
/* One column on phones. */
@media (max-width:700px){${ROOT} :is(.ped-study-columns,.ped-case-columns,.cell-ap-ecg-map,.pediatric-reference-grid,.ecg-lead-detail){display:grid!important;grid-template-columns:minmax(0,1fr)!important}}
${ROOT} .ecg-lead-detail{background:#102a44!important;color:#d6e8fa!important}
${ROOT} .ecg-lead-detail :is(div,p,section,article,details){background:transparent!important;color:#d6e8fa!important}
${ROOT} .ecg-lead-detail :is(p,strong,h3,h4,b,summary){color:#d6e8fa!important}
${ROOT} :is(.ecg-lead-detail summary,.pedi-reference-link){color:#8fd3ff!important}
${ROOT} .pedi-reference-link,${ROOT} :has(>.pedi-reference-link){background:#102a44!important}
${ROOT} :is(strong,b){color:inherit}
${ROOT} :is(.pedi-card,.ped-case-item,.pedi-report-details) strong{color:#eef6ff!important}
${ROOT} .text-control:not([aria-pressed=true]):not(.active){background:transparent!important;color:#8fd3ff!important}
${ROOT} .ecx-source-line,${ROOT} small{color:#a9c4dd!important}
${ROOT} .pedi-overline{color:#d9f3ff!important}
${ROOT} .measurement-strip-note,${ROOT} .measurement-strip-note *{background:#0c2035!important;color:#c3d8ec!important}
${ROOT} .measurement-card-head :is(span,strong){font-size:13px!important}
${ROOT} :is(.pedi-card,.pedi-card-featured,.pedi-diagnosis-card,.pedi-report-details,.pedi-field,.pedi-check) :is(b,span:not(.pedi-overline):not([class*=badge])){color:#d6e8fa!important}
${ROOT} .pedi-card-featured{background:#102a44!important}
${ROOT} .ecg-paper-meta p{background:#102a44!important;color:#c3d8ec!important}
${ROOT} .pedi-reference-strip :is(b,span){color:#d6e8fa!important}
/* Expanded ECG paper: fill the screen sideways. */
${ROOT} .measurement-strip-card.measurement-paper-immersive{margin:0!important;border:0!important;max-width:none!important;max-height:none!important;color:#27333a!important;background:#fffaf8!important;padding:8px 10px!important}
${ROOT} .measurement-paper-immersive .measurement-card-head :is(span,strong){color:#e6f0fa!important;background:transparent!important}
${ROOT} .measurement-paper-immersive :is(.measurement-strip-note,.measurement-strip-note *){color:#405366!important;background:transparent!important}
${ROOT} .measurement-strip-card.measurement-paper-immersive.measurement-paper-rotated-landscape{inset:0 auto auto 100vw!important;width:100dvh!important;height:100vw!important;transform-origin:left top!important;transform:rotate(90deg)!important}
${ROOT} .measurement-paper-immersive .measurement-strip-scroll{flex:1 1 0!important;min-height:0!important;overflow:auto!important;background:#fffaf8!important;display:block!important;touch-action:pan-y!important}
${ROOT} .measurement-paper-immersive .measurement-strip-scroll.measurement-paper-pointer-gesture,${ROOT} .measurement-paper-immersive .measurement-strip-scroll.measurement-strip-zoomed{touch-action:none!important}
 ${ROOT} .measurement-paper-immersive .measurement-paper-zoom-stage{width:max-content!important;height:max-content!important;min-width:100%!important;margin:0!important;transform:none!important;left:0!important}
${ROOT} .measurement-paper-immersive #measurement-svg{width:var(--ecg-paper-w)!important;min-width:var(--ecg-paper-w)!important;height:var(--ecg-paper-h)!important;max-width:none!important;max-height:none!important;transform:none!important}
${ROOT} .measurement-paper-immersive .measurement-strip-note{flex:none;margin:4px 0 0!important;padding:2px!important}
${ROOT} .measurement-paper-rotated-landscape .measurement-strip-note{display:none!important}
body:has(.measurement-paper-immersive) :is(.phone-content,.phone-content *){z-index:auto}
body:has(.measurement-paper-immersive) .phone-content :is(div,section,main):has(.measurement-paper-immersive){transform:none!important;filter:none!important;backdrop-filter:none!important;contain:none!important;overflow:visible!important;z-index:2147483000!important;animation:none!important}
/* Phone polish. */
${ROOT} :is(.ecg-foundation-card,.ecg-explanation,.ecg-controls,.sequence-panel,.cell-ap-lab,.glossary-hero,.ecg-main>section>section){padding-left:14px!important;padding-right:14px!important;box-sizing:border-box}
${ROOT} :is(.cell-ap-sources,.cell-ap-header,.interpretation-heading,.knowledge-core-heading h2,.knowledge-core-heading .ecg-kicker,.measurement-heading h2,.measurement-heading .ecg-kicker),.ecg-footer,${ROOT} .ecg-footer,.shb-ecg-view-heading .shb-ecg-back{display:none!important}
${ROOT} #ecg-heart canvas,${ROOT} #rhythm-heart canvas{touch-action:pan-y!important}
${ROOT} .shb-intro>summary{cursor:pointer;padding:16px;margin:0 0 14px;border-radius:12px;border:1px solid #3b9fe0;background:#1673cf;color:#fff!important;font-weight:700;font-size:16px}
${ROOT} .shb-credit{display:block;font-size:11px;opacity:.6;padding:4px 12px}
/* Mini heart that stays visible while reading the 8 stages. */
${ROOT} #ecg-heart.shb-mini{position:fixed!important;z-index:60;right:8px;bottom:96px;width:150px!important;height:170px!important;min-height:0!important;background:#0d2035!important;border:2px solid #3b9fe0;border-radius:14px;overflow:hidden}
${ROOT} #ecg-heart.shb-mini>:not(canvas){display:none!important}
/* Light theme: calm neutral surfaces; buttons are solid so they differ from text. The 3D heart panel stays dark. */
.phone.light ${ROOT}{color:#1d2b3a!important}
.phone.light ${ROOT} :is(div,section,article,aside,details,header,footer,fieldset,label,ul,ol,table,tr,td,th):not(.heart-stage,.heart-stage *,.rhythm-heart-wrap,.rhythm-heart-wrap *,.rhythm-visual,.rhythm-visual *,#ecg-thorax-view,#ecg-thorax-view *,#ecg-thorax-points,#ecg-thorax-points *,.ecg-thorax-viewport,.ecg-thorax-viewport *,#rhythm-heart,#rhythm-heart *, .measurement-strip-scroll,.measurement-strip-scroll *){background:transparent!important;border-color:#dbe3ec!important;box-shadow:none!important}
.phone.light ${ROOT} :is(.ecg-foundation-card,.ecg-explanation,.ecg-controls,.sequence-panel,.cell-ap-module,.cell-ap-primer,.cell-ap-card,.pedi-card,.glossary-section,.ecg-course-map,.measurement-task-card,.measurement-challenge-selector,.rhythm-library-detail,.ecx-case-display,.hv-study-card,.ped-case-item,.ecg-lead-detail){background:#fff!important;border:1px solid #dbe3ec!important}
.phone.light ${ROOT} :is(h1,h2,h3,h4,h5,p,li,span,small,strong,b,label,summary,td,th,dt,dd,em):not(.heart-stage *,.rhythm-visual *,.rhythm-heart-wrap *,#ecg-thorax-view *,#ecg-thorax-points *, .ecg-thorax-viewport *,#rhythm-heart *,.measurement-strip-scroll *,button *,.shb-intro>summary){color:#1d2b3a!important}
.phone.light ${ROOT} a{color:#0b5cad!important}
.phone.light ${ROOT} :is(button,[role=tab],.shb-intro>summary):not(.heart-stage *,.rhythm-visual *,.rhythm-heart-wrap *,#rhythm-heart *,#ecg-thorax-view *,#ecg-thorax-points *, .ecg-thorax-viewport *){background:#1565c0!important;color:#fff!important;border:1px solid #1565c0!important}
.phone.light ${ROOT} :is(button,[role=tab]):not(.heart-stage *,.rhythm-visual *,.rhythm-heart-wrap *,#rhythm-heart *,#ecg-thorax-view *,#ecg-thorax-points *, .ecg-thorax-viewport *) *{color:#fff!important}
.phone.light ${ROOT} :is(button[aria-pressed=true],button[aria-selected=true],button.active):not(.heart-stage *,.rhythm-visual *,.rhythm-heart-wrap *,#rhythm-heart *,#ecg-thorax-view *,#ecg-thorax-points *, .ecg-thorax-viewport *){background:#0a3d73!important;box-shadow:0 0 0 3px #8cc4f5!important}
.phone.light ${ROOT} :is(input,select,textarea){background:#fff!important;color:#1d2b3a!important;border:1px solid #9fb3c8!important}
.phone.light ${ROOT} .heart-stage{background:#0d2035!important}
.phone.light ${ROOT} .heart-stage :is(span,p,b,small,label){color:#e7f2ff!important}
.phone.light .shb-ecg-library :is(.shb-ecg-category,.shb-ecg-subcategory){background:#fff!important;border:1px solid #cfdbe8!important;box-shadow:0 3px 10px rgba(20,50,90,.08)!important}
.phone.light .shb-ecg-library :is(.shb-ecg-category b,.shb-ecg-subcategory b,h1,h2){color:#14273c!important}
.phone.light .shb-ecg-library :is(small,.shb-ecg-home-intro,.shb-ecg-view-heading p){color:#4a5d72!important}
.phone.light .shb-ecg-library :is(.shb-ecg-number,.shb-ecg-package-chip){color:#0b5cad!important}

/* Keep ECG route wrappers flat; scope these resets to the ECG route only. */
#phoneContent .shb-ecg-route{
  padding:0!important;background:transparent!important;border:0!important;
  border-radius:0!important;box-shadow:none!important;
}
#phoneContent .shb-ecg-route>.shb-ecg-host{
  padding:0!important;background:transparent!important;border:0!important;
  border-radius:0!important;box-shadow:none!important;
}
#phoneContent .shb-ecg-route>.shb-ecg-host>#shbEcgPersistentRoot{
  margin:0!important;padding:0!important;background:transparent!important;
  border:0!important;border-radius:0!important;box-shadow:none!important;
}

/* Regular / Irregular primer choices stay compact and readable in both themes. */
#shbEcgPersistentRoot ${ROOT} .ecg-main .ecg-hr-primer-grid article{
  background:var(--shb-surface-raised)!important;
  border:1px solid var(--shb-line)!important;
  border-radius:10px!important;
  box-shadow:none!important;
}

/* Mobile ECG content: use one full-width page surface, not nested cards. */
@media (max-width:700px){
  #shbEcgPersistentRoot ${ROOT} .ecg-main{
    padding-left:12px!important;padding-right:12px!important;
  }
  #shbEcgPersistentRoot ${ROOT} .ecg-main :is(
    .ecg-foundation-lab,.ecg-foundation-card,.ecg-hr-primer,.ecg-recording-section,
    .ecg-explanation,.ecg-controls,.sequence-panel,.cell-ap-lab,.ecg-axis-learning,
    .knowledge-core-wrap
  ){
    border:0!important;background:transparent!important;box-shadow:none!important;
    border-radius:0!important;padding:0 0 16px!important;margin:0 0 18px!important;
    border-bottom:1px solid var(--shb-line,rgba(129,165,200,.22))!important;
    box-sizing:border-box!important;
  }
  #shbEcgPersistentRoot ${ROOT} .ecg-main :is(.ecg-foundation-card,.ecg-hr-primer) .ecg-foundation-card-head{
    background:transparent!important;border:0!important;box-shadow:none!important;
    border-radius:0!important;padding:0 0 10px!important;
  }

  /* Flatten only nested learning cards; keep navigation tiles and ECG drawing surfaces intact. */
  #shbEcgPersistentRoot ${ROOT} .ecg-main :is(
    .ecg-axis-method,.ecg-axis-practice,.ecg-pediatric-axis-profile,
    .ecg-electrode-detail,.ecg-lead-detail,
    .cell-ap-primer,.cell-ap-primer-journey,.cell-ap-primer-journey article,.cell-ap-cell-types,.cell-ap-cell-types article,
    .cell-ap-primer-contraction,.cell-ap-foundation-note,.cell-ap-module,
    .cell-ap-action,.cell-ap-card,.cell-ap-phase-detail,.cell-ap-reading,
    .cell-ap-key-takeaway,.cell-ap-coupling-detail,
    .pediatric-inline,
    .measurement-workspace,.measurement-task-card,.measurement-calculation-panel,
    .measurement-interpretation-panel,.measurement-systematic-checklist,.measurement-derived-output,
    .knowledge-core-assessment,.knowledge-core-assessment-body,.ecg-course-map,
    .ecg-question,.glossary-section,.glossary-term,.glossary-term-body,
    .pediatric-study-panel,.ped-study-card,.ped-calculation-card,.ped-case-item,.clinical-pattern-detail,
    .ecg-change-axis-panel,
    .hv-study-card,.hv-reference-control,.hv-case-workspace,
    .rhythm-info,.rhythm-library-detail,.rhythm-mechanism-card,
    .rhythm-interpretation-block,.rhythm-case-card,
    .ecg-advanced-mini-card,.ecg-advanced-result,.ecg-adaptive-card,
    .ecx-atlas-detail,.ecx-atlas-fact,.ecx-atlas-quiz,
    .ecx-case-task,.ecx-pacer-detail,.ecx-pacer-facts,.ecx-pacer-facts>section,.ecx-pacer-action,.ecx-pacer-question,.ecx-case-answer>section,
    .pedi-diagnosis-card,.pedi-differential,.pedi-report-section,
    .pedi-report-details,.pedi-metric,.pedi-coreplus-step,.pedi-inline-details
  ){
    background:transparent!important;border:0!important;border-radius:0!important;
    box-shadow:none!important;padding:0 0 14px!important;margin:0 0 14px!important;
    border-bottom:1px solid var(--shb-line,rgba(129,165,200,.22))!important;
    box-sizing:border-box!important;
  }
  #shbEcgPersistentRoot ${ROOT} .ecg-main :is(
    .cell-ap-module,.glossary-section,.glossary-term,.pedi-report-details,
    .pedi-inline-details,.measurement-systematic-checklist
  )>summary{
    background:transparent!important;border:0!important;border-radius:0!important;
    box-shadow:none!important;padding:0 0 10px!important;
  }
  /* Keep the Regular / Irregular inner choices as light, compact elements. */
  :is(.phone.light,body.light) #shbEcgPersistentRoot ${ROOT} .ecg-main .ecg-hr-primer-grid article{
    background:#F8FAFC!important;border:1px solid #D6E0E9!important;
    border-radius:10px!important;box-shadow:none!important;
  }
}
`;

// Size the expanded trace: long strips fill the height and scroll sideways; 12-lead pages fill the width.
const POLISH = `
/* Shared ECG design tokens. ECG paper and all SVG/canvas drawing colours stay source-owned. */
#shbEcgOriginalRoot{--shb-page:#0a1626;--shb-surface:#12233a;--shb-surface-raised:#172c46;--shb-text:#e6f0fa;--shb-text-strong:#eef6ff;--shb-muted:#c3d8ec;--shb-line:rgba(129,165,200,.22);--shb-accent:#3186d5;--shb-accent-fill:#1668b8;--shb-accent-text:#8fd3ff;--shb-success:#27845f;--shb-danger:#bd4550;--medara-wine:var(--shb-accent);--glossary-wine:var(--shb-accent);background:var(--shb-page)!important;width:100%;max-width:none;min-width:0;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif!important;color:var(--shb-text)!important}
#shbEcgOriginalRoot .ecg-main{width:100%!important;max-width:none!important;min-width:0!important;font-family:inherit!important;font-size:1em!important;color:var(--shb-text)!important}
#shbEcgOriginalRoot .pedi-interpreter{--pedi-wine:var(--shb-accent);--pedi-wine-dark:#1b4f7c;--pedi-teal:var(--shb-accent);--pedi-gold:#72b9e8}
#shbEcgOriginalRoot .ecg-main :is(h1,.page-title){font-size:1.4667em!important;line-height:1.2!important;font-weight:750!important;letter-spacing:-.025em!important}
#shbEcgOriginalRoot .ecg-main h2{font-size:1.2em!important;line-height:1.3!important;font-weight:720!important;letter-spacing:-.015em!important}
#shbEcgOriginalRoot .ecg-main :is(h3,h4,.card-title){font-size:1.0667em!important;line-height:1.35!important;font-weight:650!important;letter-spacing:normal!important}
#shbEcgOriginalRoot .ecg-main :is(p,li,dd,dt,td,th,label,figcaption){font-size:1em!important;line-height:1.58!important}
#shbEcgOriginalRoot .ecg-main :is(small,.ecg-note,.control-note,.age-profile-help){font-size:max(13px,.8667em)!important;line-height:1.5!important}
#shbEcgOriginalRoot .ecg-main :is(.ecg-kicker,.learning-overline,.cell-ap-overline,.ecg-advanced-kicker,.glossary-kicker,.pedi-overline,.rhythm-eyebrow){font-family:inherit!important;font-size:max(13px,.8667em)!important;letter-spacing:.04em!important}
#shbEcgOriginalRoot .ecg-main :is(section,article,aside,details,div){min-width:0}
#shbEcgOriginalRoot .ecg-main :is(.ecg-foundation-grid,.ecg-explain-grid,.cell-ap-two-column,.cell-ap-graph-layout,.measurement-workspace,.ecg-changes-teaching-grid,.ped-study-columns,.hv-study-grid,.ecg-axis-learning,.rhythm-layout,.practice-layout,.explanation-columns,.cell-ap-ecg-map,.cell-ap-trigger-grid){gap:16px}
#shbEcgOriginalRoot .ecg-main :is(.ecg-foundation-card,.ecg-foundation-lab,.cell-ap-lab,.cell-ap-card,.cell-ap-action,.ecg-explanation,.ecg-controls,.sequence-panel,.measurement-workspace,.measurement-task-card,.measurement-strip-card,.ecg-changes-lab,.rhythm-info,.knowledge-core-wrap,.ecg-course-map,.ecg-axis-learning,.ecg-axis-method,.ecg-axis-practice,.hypertrophy-assessment-lab,.ped-study-card,.pediatric-study-panel,.ecg-change-explanation,.ecg-change-quiz){max-width:100%;min-width:0;border-radius:16px}
#shbEcgOriginalRoot .ecg-main :is(button,.button,[role=button]){min-height:42px;border-radius:12px;font-family:inherit;font-size:max(13px,.933em);font-weight:650}
#shbEcgOriginalRoot .ecg-main button:not(.text-control):not([aria-pressed=true]):not(.active):not([aria-selected=true]){border:1px solid rgba(91,157,207,.5)}
#shbEcgOriginalRoot .ecg-main :is(button[aria-pressed=true],button.active,button.selected,[role=tab][aria-selected=true]){background:#267dc6!important;border-color:#267dc6!important;color:#fff!important}
#shbEcgOriginalRoot .ecg-main :is(button[aria-pressed=true],button.active,button.selected,[role=tab][aria-selected=true]) *{color:inherit!important}
#shbEcgOriginalRoot .ecg-main .text-control:not([aria-pressed=true]):not(.active){background:transparent!important;border-color:var(--shb-line)!important;color:var(--shb-muted)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot{--shb-page:#f5f7fa;--shb-surface:#fff;--shb-surface-raised:#edf3f8;--shb-text:#1d2b3a;--shb-text-strong:#1d2b3a;--shb-muted:#52677d;--shb-line:#d6e0e9;--shb-accent:#176cb4;--shb-accent-fill:#176cb4;--shb-accent-text:#176cb4;--shb-success:#247654;--shb-danger:#ad3f4a;--paper:#fff;--sheet:#f5f7fa;--ink:#1d2b3a;--muted:#52677d;--line:#d6e0e9;--accent:#176cb4;--stage:#0a1626;--medara-ink:#1d2b3a;--medara-wine:#176cb4;--medara-rule:#d6e0e9;--medara-muted:#52677d;--ecg-shb-bg:#f5f7fa;--ecg-shb-surface:#fff;--ecg-shb-raised:#edf3f8;--ecg-shb-border:#d6e0e9;--ecg-shb-text:#1d2b3a;--ecg-shb-muted:#52677d;--ecg-shb-blue:#176cb4;--ecg-shb-cyan:#287c98;--glossary-wine:#176cb4;--glossary-ink:#1d2b3a;--glossary-muted:#52677d;--glossary-line:#d6e0e9;--glossary-paper:#f5f7fa;--glossary-card:#fff;color:var(--shb-text)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main{background:transparent!important;color:#1d2b3a!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(h1,h2,h3,h4,h5,strong,b){color:#1d2b3a!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(p,li,dd,dt,td,th,label,figcaption,span,small,em,cite,caption,output,abbr,code){color:#354b61!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(.ecg-kicker,.learning-overline,.cell-ap-overline,.ecg-advanced-kicker,.glossary-kicker,.pedi-overline,.rhythm-eyebrow){color:#356a87!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(.ecg-foundation-card,.cell-ap-card,.cell-ap-action,.ecg-explanation,.ecg-controls,.sequence-panel,.measurement-task-card,.ecg-change-explanation,.ecg-change-quiz,.ped-study-card,.ecg-axis-method,.ecg-axis-practice,.knowledge-core-assessment,.cell-ap-module){background:linear-gradient(145deg,#fff 0%,#f0f5f9 100%)!important;border:1px solid #d7e1ea!important;color:#1d2b3a!important;box-shadow:0 8px 22px rgba(29,54,78,.07)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(.ecg-foundation-card,.cell-ap-card,.cell-ap-action,.ecg-explanation,.ecg-controls,.sequence-panel,.measurement-task-card,.ecg-change-explanation,.ecg-change-quiz,.ped-study-card,.ecg-axis-method,.ecg-axis-practice,.knowledge-core-assessment,.cell-ap-module) :is(p,li,span,small,label){color:#354b61!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main details>summary{color:#1d2b3a!important;background:#e9f0f6!important;border-color:#d4e0eb!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(button,.button,[role=button]){color:#1d2b3a!important;background:#f5f8fb!important;border-color:#b8c9d9!important;box-shadow:0 2px 5px rgba(28,55,79,.08)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(button[aria-pressed=true],button.active,button.selected,[role=tab][aria-selected=true]){background:#176cb4!important;border-color:#176cb4!important;color:#fff!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .text-control:not([aria-pressed=true]):not(.active){background:transparent!important;color:#356a87!important}
/* Remove repeated numbering and boilerplate; keep source lists folded by the study helper. */
#shbEcgOriginalRoot .shb-ecg-number{display:none!important}
.shb-ecg-library .shb-ecg-view-heading .shb-ecg-back{display:none!important}
body.shb-ecg-kbd-open .app-nav,body.shb-ecg-kbd-open [class*="bottom-nav"]{display:none!important}
#shbEcgOriginalRoot details.cell-ap-module>summary>span{display:none!important}
#shbEcgOriginalRoot .shb-intro .cell-ap-primer-heading :is(.cell-ap-overline,h3){display:none!important}
#shbEcgOriginalRoot .ecg-main :is(.cell-ap-sources,.model-tag,.ecg-foundation-badge,.ecg-foundation-disclaimer,.measurement-disclaimer,.glossary-disclaimer,.knowledge-core-count,.anatomy-note,.ecg-changes-status,.ecg-changes-trace-note,.rhythm-source-line,.rhythm-case-source,.rhythm-source-pill,.pedi-source-line,.ecg-advanced-source,.ecg-course-map-footnote,.ecg-hr-primer-note){display:none!important}
/* The heart scene keeps its intended dark stage and anatomy colours in both themes. */
#shbEcgOriginalRoot .heart-stage{background:#0a1626!important;color:#e6f0fa!important;border-color:rgba(129,165,200,.22)!important}
#shbEcgOriginalRoot .heart-stage :is(span,label,small,p,strong,h2,h3,h4){color:#e6f0fa!important}
#shbEcgOriginalRoot .heart-stage .heart-node{background:#14263b!important;color:#e6f0fa!important;border-color:#55718e!important;font:600 13px/1.25 Inter,system-ui,sans-serif!important}
#shbEcgOriginalRoot .heart-stage .heart-node.active{background:#24527a!important;color:#fff!important;border-color:#6db8ee!important}
#shbEcgOriginalRoot .heart-stage .phase-light{color:inherit!important}
#shbEcgOriginalRoot :is(.ecg-thorax-viewport,.rhythm-visual){background:#0a1626!important;color:#e6f0fa!important;border-radius:16px}
#shbEcgOriginalRoot :is(.ecg-thorax-viewport,.rhythm-visual) :is(span,label,small,p,strong,button){color:#e6f0fa!important}
#shbEcgOriginalRoot .ecg-thorax-viewport .body-marker:not(.active):not([aria-pressed=true]){background:#14263b!important;color:#e6f0fa!important;border-color:#718ba1!important}
#shbEcgOriginalRoot .ecg-thorax-viewport .body-marker.active,#shbEcgOriginalRoot .ecg-thorax-viewport .body-marker[aria-pressed=true]{background:#267dc6!important;color:#fff!important;border-color:#6db8ee!important}
#shbEcgOriginalRoot .rhythm-visual .rhythm-labels button{background:#14263b!important;color:#e6f0fa!important;border-color:#718ba1!important}
#shbEcgOriginalRoot .shb-study-progress{display:flex;align-items:center;gap:10px;padding:12px 14px;margin:0 0 12px;border:1px solid var(--shb-line);border-radius:14px;background:var(--shb-surface)}
#shbEcgOriginalRoot .shb-study-progress progress{width:min(34%,150px);height:8px;accent-color:var(--shb-accent)}
#shbEcgOriginalRoot .shb-study-progress span{font-size:max(13px,.8667em);color:var(--shb-muted)}
#shbEcgOriginalRoot .shb-study-jumps{display:flex;gap:8px;overflow:auto;padding:0 0 8px;margin:0 0 12px;scrollbar-width:thin}
#shbEcgOriginalRoot .shb-study-jumps button{flex:0 0 auto;min-height:38px;padding:8px 12px;background:transparent;border:1px solid var(--shb-line);border-radius:999px;color:var(--shb-muted)}
#shbEcgOriginalRoot .shb-study-jumps button[aria-current=true]{background:var(--shb-accent)!important;color:#fff!important}
#shbEcgOriginalRoot .shb-study-read-row{display:flex;justify-content:flex-end;padding:12px 0 0;margin-top:14px;border-top:1px solid var(--shb-line)}
#shbEcgOriginalRoot .shb-study-read{min-height:40px;padding:9px 14px}
#shbEcgOriginalRoot .shb-study-read[aria-pressed=true]{background:var(--shb-success)!important;border-color:var(--shb-success)!important;color:#fff!important}
#shbEcgOriginalRoot .shb-electrode-game{margin:14px 0}
#shbEcgOriginalRoot .shb-electrode-game>summary{cursor:pointer}
#shbEcgOriginalRoot .shb-electrode-game-body{padding:14px}
#shbEcgOriginalRoot .shb-electrode-board{position:relative;min-height:330px;margin:12px auto;max-width:480px;overflow:hidden;border-radius:16px;background:linear-gradient(180deg,#eef4f8,#dae5ed);border:1px solid #bfceda;color:#1d2b3a}
#shbEcgOriginalRoot .shb-electrode-torso{position:absolute;inset:12% 8% 8%;border:2px solid #9ab0c0;border-radius:42% 42% 18% 18%;background:linear-gradient(120deg,#f8fbfc,#e1ebf1)}
#shbEcgOriginalRoot .shb-electrode-sternum{position:absolute;left:47%;top:13%;height:68%;border-left:2px dashed #97adbd}
#shbEcgOriginalRoot .shb-electrode-target{position:absolute;z-index:2;width:42px;height:42px;border:2px dashed #4a718e;border-radius:50%;background:rgba(255,255,255,.8);color:#1d2b3a;transform:translate(-50%,-50%);font:700 13px/1 Inter,system-ui,sans-serif}
#shbEcgOriginalRoot .shb-electrode-target[data-target=v1]{left:42%;top:39%}
#shbEcgOriginalRoot .shb-electrode-target[data-target=v2]{left:52%;top:39%}
#shbEcgOriginalRoot .shb-electrode-target[data-target=v3]{left:61%;top:48%}
#shbEcgOriginalRoot .shb-electrode-target[data-target=v4]{left:69%;top:58%}
#shbEcgOriginalRoot .shb-electrode-target[data-target=v5]{left:78%;top:58%}
#shbEcgOriginalRoot .shb-electrode-target[data-target=v6]{left:87%;top:58%}
#shbEcgOriginalRoot .shb-electrode-target.is-correct{border-style:solid;border-color:#27845f;background:#e5f4ed;color:#1d5c41}
#shbEcgOriginalRoot .shb-electrode-lines{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:8px 0 12px}
#shbEcgOriginalRoot .shb-electrode-lines span{min-width:0;padding:8px;border:1px solid #bacbd8;border-radius:10px;background:#f8fbfc;text-align:center;color:#1d2b3a;font-size:13px;line-height:1.3}
#shbEcgOriginalRoot .shb-electrode-lines b{display:block;margin-top:3px;letter-spacing:.02em}
#shbEcgOriginalRoot .shb-electrode-reference{margin-top:12px;border:1px solid var(--shb-line);border-radius:12px;padding:10px}
#shbEcgOriginalRoot .shb-electrode-reference ol{margin:8px 0 0;padding-inline-start:22px}
#shbEcgOriginalRoot .shb-electrode-reference li{padding:3px 0;font-size:13px!important}
#shbEcgOriginalRoot .shb-electrode-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#shbEcgOriginalRoot .shb-electrode-chip{min-width:54px;min-height:42px;border:1px solid #9cb2c4;border-radius:12px;background:#fff;color:#1d2b3a;font-weight:700;touch-action:manipulation}
#shbEcgOriginalRoot .shb-electrode-chip[aria-pressed=true]{background:#176cb4!important;color:#fff!important}
#shbEcgOriginalRoot .shb-electrode-status{min-height:24px;text-align:center;color:var(--shb-muted)}
#shbEcgOriginalRoot .shb-compare-traces{margin:14px 0}
#shbEcgOriginalRoot .shb-compare-traces>summary{cursor:pointer}
#shbEcgOriginalRoot .shb-compare-row{display:grid;grid-template-columns:110px minmax(0,1fr);gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--shb-line)}
#shbEcgOriginalRoot .shb-compare-row svg{display:block;width:100%;height:auto;background:#fffaf7;border-radius:8px}
#shbEcgOriginalRoot .shb-compare-label{font-weight:650}
#shbEcgOriginalRoot .shb-compare-note{font-size:13px;color:var(--shb-muted)}
@media(max-width:620px){#shbEcgOriginalRoot .shb-compare-row{grid-template-columns:1fr;gap:6px}#shbEcgOriginalRoot .shb-electrode-board{min-height:300px}}
:is(.phone.light,body.light) #shbEcgOriginalRoot .pedi-interpreter{--pedi-wine:#176cb4;--pedi-wine-dark:#124d7c;--pedi-teal:#176cb4;--pedi-gold:#4793c7;--pedi-ink:#1d2b3a;--pedi-muted:#52677d;--pedi-line:#d6e0e9;--pedi-paper:#f5f7fa;color:#1d2b3a!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(.correct,.good,.success,.pedi-badge-good,.pedi-result-status.good){color:#1c6749!important;background:#e6f4ec!important;border-color:#8bbda3!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(.wrong,.error,.danger,.warning,.pedi-badge-danger,.pedi-result-status.warning){color:#8b333c!important;background:#fae9eb!important;border-color:#d5a2a7!important}
#shbEcgOriginalRoot #ecg-thorax-view{background:#0a1626!important;color:#e6f0fa!important}
#shbEcgOriginalRoot .rhythm-visual :is(button,.rhythm-labels button,.rhythm-detail-note){background:#14263b!important;color:#e6f0fa!important}
#shbEcgOriginalRoot .rhythm-case-figure .rhythm-detail-note{background:#14263b!important;color:#e6f0fa!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main a{color:#176cb4!important;text-decoration-thickness:1px;text-underline-offset:3px}
:is(.phone.light,body.light) #shbEcgOriginalRoot .pedi-hero{background:linear-gradient(145deg,#e8f0f6,#dce8f0)!important;border:1px solid #d1dde7!important;color:#1d2b3a!important;box-shadow:0 10px 24px rgba(29,54,78,.08)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .pedi-hero :is(h1,h2,h3,p,span,strong){color:#1d2b3a!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .pedi-hero-tags span{background:#f5f8fb!important;border-color:#cbd9e4!important;color:#354b61!important}
#shbEcgOriginalRoot .ecg-main :is([class*="-card"],[class*="-panel"],[class*="-lab"],[class*="-workspace"],[class*="-wrap"],[class*="-detail"],[class*="-callout"],[class*="-assessment"]){box-sizing:border-box;min-width:0;max-width:100%}
#shbEcgOriginalRoot .ecg-main :is(svg,canvas,img){max-width:100%}
#shbEcgOriginalRoot .ecg-main table{max-width:100%;border-collapse:collapse}
#shbEcgOriginalRoot .ecg-main :is(pre,code){max-width:100%;overflow-wrap:anywhere}
@media(max-width:760px){
 #shbEcgOriginalRoot .ecg-main :is([class*="-columns"],[class*="-layout"],[class*="-workspace"],[class*="-grid"]):not(.ecg-lead-grid):not(.pediatric-reference-grid):not([class*="table"]):not([class*="trace"]){display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important;width:100%!important;max-width:100%!important}
 #shbEcgOriginalRoot .ecg-main :is([class*="-card"],[class*="-panel"],[class*="-lab"],[class*="-workspace"],[class*="-wrap"],[class*="-detail"]){width:100%;max-width:100%;min-width:0}
 #shbEcgOriginalRoot .ecg-main table{display:block;overflow-x:auto;-webkit-overflow-scrolling:touch}
 #shbEcgOriginalRoot .ecg-main :is(input,select,textarea){max-width:100%;min-width:0}
}

/* SHBACE ECG design system: readable type, flat teaching sections, consistent controls. */
#shbEcgOriginalRoot{--shb-page:#0a1626;--shb-surface:#12233a;--shb-surface-raised:#172c46;--shb-text:#e6f0fa;--shb-text-strong:#f4f8fc;--shb-muted:#b8ccdf;--shb-line:rgba(139,170,198,.28);--shb-accent:#62b7e8;--shb-accent-fill:#176cb4;--shb-accent-contrast:#fff;--shb-soft:rgba(71,137,186,.12)}
#shbEcgOriginalRoot .ecg-main{box-sizing:border-box;width:100%;max-width:100%;min-width:0;padding:24px 16px 36px!important;color:var(--shb-text)!important;font:16px/1.6 Inter,system-ui,-apple-system,"Segoe UI",sans-serif!important}
#shbEcgOriginalRoot .ecg-main :not(svg):not(svg *){font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif!important}
#shbEcgOriginalRoot .ecg-main :is(h1,h2,h3,h4,h5){color:var(--shb-text-strong)!important;line-height:1.25!important;letter-spacing:normal!important}
#shbEcgOriginalRoot .ecg-main h1{font-size:clamp(26px,6vw,34px)!important}
#shbEcgOriginalRoot .ecg-main h2{font-size:clamp(22px,5vw,27px)!important}
#shbEcgOriginalRoot .ecg-main h3{font-size:19px!important}
#shbEcgOriginalRoot .ecg-main :is(p,li){font-size:16px;line-height:1.6!important;overflow-wrap:anywhere}
#shbEcgOriginalRoot .ecg-main :is(.ecg-kicker,.ecg-changes-kicker,.rhythm-eyebrow,.learning-overline,.pedi-overline,.ecg-advanced-kicker){font-size:12px!important;line-height:1.35!important;letter-spacing:.08em!important;color:var(--shb-accent)!important}
#shbEcgOriginalRoot .ecg-main :is(p,li,label,summary,button,select,input,textarea,td,th){min-width:0}
#shbEcgOriginalRoot .ecg-main :is(.ecg-heading,.interpretation-heading,.knowledge-core-heading,.knowledge-pediatric-heading,.measurement-heading,.ecg-changes-heading,.rhythm-learning-heading,.ecg-course-map-head,.ped-study-heading){background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding-inline:0!important;margin-bottom:20px}
#shbEcgOriginalRoot .ecg-main :is(.knowledge-core-heading,.knowledge-pediatric-heading,.measurement-heading,.interpretation-heading){padding-block:0!important}
#shbEcgOriginalRoot .ecg-main :is(.ecg-course-map,.rhythm-info,.rhythm-library-detail,.ecg-explanation,.ecg-change-explanation,.ecg-change-quiz,.measurement-calibration-note,.measurement-clinical-note,.ecg-source-note,.hv-source-note,.clinical-pattern-detail,.pedi-reference-strip,.pedi-study-heading,.cell-ap-phase-detail){background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;color:var(--shb-text)!important}
#shbEcgOriginalRoot .ecg-main :is(.ecg-explanation,.ecg-change-explanation,.cell-ap-phase-detail,.clinical-pattern-detail){padding:16px 0!important;margin-top:12px!important;border-top:1px solid var(--shb-line)!important}
#shbEcgOriginalRoot .ecg-main :is(.measurement-calibration-note>p,.measurement-clinical-note,.ecg-source-note,.hv-source-note,.pedi-source-note,.ecg-example-note){border:0!important;border-left:2px solid var(--shb-accent)!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;padding:8px 0 8px 12px!important;color:var(--shb-muted)!important}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-module{background:transparent!important;border:0!important;border-bottom:1px solid var(--shb-line)!important;border-radius:0!important;box-shadow:none!important;overflow:visible}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-summary{display:grid!important;grid-template-columns:36px minmax(0,1fr) 22px!important;gap:12px!important;align-items:center!important;padding:16px 0!important;color:var(--shb-text-strong)!important;list-style:none}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-summary::-webkit-details-marker{display:none}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-icon{display:grid;place-items:center;width:36px;height:36px;border-radius:12px;background:var(--shb-soft);color:var(--shb-accent)}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-icon svg{width:21px;height:21px}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-summary-copy{display:grid;gap:3px;min-width:0}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-summary-copy strong{font-size:16px;line-height:1.35}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-summary-description{display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:2;color:var(--shb-muted);font-size:14px;line-height:1.45}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-kicker,#shbEcgOriginalRoot .ecg-main .ecg-advanced-open{display:none!important}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-chevron{color:var(--shb-accent);font-size:27px;line-height:1;text-align:center}
#shbEcgOriginalRoot .ecg-main .ecg-advanced-body{padding:10px 0 18px!important;background:transparent!important;border:0!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main :is(button,[role=tab]){box-sizing:border-box;min-height:42px;padding:9px 15px;border:1px solid var(--shb-line)!important;border-radius:12px;background:var(--shb-surface)!important;color:var(--shb-text-strong)!important;font-size:15px!important;font-weight:600;line-height:1.3;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main :is(button.primary,[type=submit],.primary){background:linear-gradient(135deg,#237fbd,#145c9a)!important;border-color:#328ac5!important;color:#fff!important}
#shbEcgOriginalRoot .ecg-main :is(button,[role=tab]):is([aria-pressed=true],[aria-selected=true],.active,.selected){background:var(--shb-accent-fill)!important;border-color:var(--shb-accent-fill)!important;color:var(--shb-accent-contrast)!important}
#shbEcgOriginalRoot .ecg-main :is(.ecg-change-part-list,.interpretation-tabs,.pedi-mode-switch,.pedi-guide-methods,.cell-ap-phase-tabs,.measurement-mode-cards,[role=group]){display:flex;flex-wrap:wrap;gap:8px;min-width:0}
#shbEcgOriginalRoot .ecg-main :is(.ecg-change-part-list,.pedi-mode-switch,.pedi-guide-methods,.cell-ap-phase-tabs) button{flex:1 1 auto;min-width:max-content;border-radius:999px!important}
#shbEcgOriginalRoot .ecg-main .ecg-change-part-list{margin-block:8px 16px}
#shbEcgOriginalRoot .ecg-main .measurement-mode-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#shbEcgOriginalRoot .ecg-main .measurement-mode-card{display:grid;gap:8px;min-width:0;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main .measurement-mode-select{display:grid;width:100%;height:100%;min-height:84px;align-content:center;justify-items:start;gap:5px;padding:14px 16px!important;text-align:left;border-radius:14px!important;background:var(--shb-surface)!important}
#shbEcgOriginalRoot .ecg-main .measurement-mode-select span{color:var(--shb-muted);font-size:14px;line-height:1.45}
#shbEcgOriginalRoot .ecg-main :is(select,input,textarea){box-sizing:border-box;min-height:44px;max-width:100%;padding:10px 13px;border:1px solid var(--shb-line)!important;border-radius:12px!important;background-color:var(--shb-surface)!important;color:var(--shb-text-strong)!important;font-size:15px!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main select{appearance:none!important;-webkit-appearance:none!important;padding-right:40px!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24'%3E%3Cpath d='m7 10 5 5 5-5' fill='none' stroke='%237da8c7' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 12px center!important}
#shbEcgOriginalRoot .ecg-main select option{background:#12233a;color:#e6f0fa}
#shbEcgOriginalRoot .ecg-main :is(.rhythm-rate,.measurement-result,.measurement-derived-output){display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 0!important;border-top:1px solid var(--shb-line)!important;border-bottom:1px solid var(--shb-line)!important;background:transparent!important;border-radius:0!important;box-shadow:none!important;color:var(--shb-muted)!important}
#shbEcgOriginalRoot .ecg-main .rhythm-rate strong{color:var(--shb-text-strong)!important;font-size:26px!important;font-variant-numeric:tabular-nums}
#shbEcgOriginalRoot .ecg-main .pediatric-reference-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:0!important}
#shbEcgOriginalRoot .ecg-main .pediatric-reference-item{display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:3px 14px;align-items:baseline;padding:14px 0!important;background:transparent!important;border:0!important;border-bottom:1px solid var(--shb-line)!important;border-radius:0!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main .pediatric-reference-item>span{color:var(--shb-accent)!important;font-size:12px!important;font-weight:700;letter-spacing:.06em}
#shbEcgOriginalRoot .ecg-main .pediatric-reference-item>strong{grid-column:2;grid-row:1/3;color:var(--shb-text-strong)!important;font-size:22px!important;font-variant-numeric:tabular-nums;text-align:right}
#shbEcgOriginalRoot .ecg-main .pediatric-reference-item>small{grid-column:1;color:var(--shb-muted)!important;font-size:13px!important;line-height:1.45}
#shbEcgOriginalRoot .ecg-main .measurement-time-help{display:inline-flex;align-items:center;justify-content:center;margin:0;padding:0}
#shbEcgOriginalRoot .ecg-main .measurement-time-tooltip{display:inline-grid;place-items:center;width:30px;height:30px;border:1px solid var(--shb-line);border-radius:50%;color:var(--shb-accent);font-size:18px;font-weight:700;cursor:help}
#shbEcgOriginalRoot .ecg-main :is(.pedi-field,.pedi-reference-strip,.ecg-course-map,.measurement-calibration-note,.measurement-clinical-note){padding-inline:0!important}
#shbEcgOriginalRoot .ecg-main .pedi-field{background:transparent!important;border:0!important;border-bottom:1px solid var(--shb-line)!important;border-radius:0!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main .pedi-hero{padding:0!important;margin:0 0 18px!important;background:transparent!important;border:0!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main .pedi-hero-hint{margin-top:4px;color:var(--shb-muted)!important;font-size:14px!important}
#shbEcgOriginalRoot .ecg-main :is(.ecg-course-map-details,.ped-study-tables,.pediatric-reference-details){background:transparent!important;border:0!important;border-top:1px solid var(--shb-line)!important;border-radius:0!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main :is(.ecg-course-map-details>summary,.ped-study-tables>summary,.pediatric-reference-details>summary){display:flex;align-items:center;justify-content:space-between;min-height:48px;padding:12px 0!important;background:transparent!important;border:0!important;color:var(--shb-accent)!important;font-size:15px!important;font-weight:650}
#shbEcgOriginalRoot .ecg-main :is(.ecg-course-map-table-wrap,.ped-table-scroll){max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
:is(.phone.light,body.light) #shbEcgOriginalRoot{--shb-page:#f1f4f7;--shb-surface:#f9fbfc;--shb-surface-raised:#edf2f5;--shb-text:#26384a;--shb-text-strong:#172d42;--shb-muted:#52677b;--shb-line:#d6e0e8;--shb-accent:#236d9f;--shb-accent-fill:#1768a4;--shb-accent-contrast:#fff;--shb-soft:#e4eef5;color:var(--shb-text)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(p,li,label,summary,td,th,small,.measurement-mode-select span,.pediatric-reference-item small){color:var(--shb-text)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(h1,h2,h3,h4,h5,strong,.rhythm-rate strong,.pediatric-reference-item>strong){color:var(--shb-text-strong)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(.pedi-card,.ecg-foundation-card,.ecg-lead-detail,.measurement-task-card,.measurement-challenge-selector,.rhythm-library-detail,.ecx-case-display,.hv-study-card,.ped-case-item,.measurement-mode-select){background:#f8fafb!important;color:var(--shb-text)!important;border-color:#d6e0e8!important;box-shadow:0 4px 14px rgba(26,52,74,.045)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main select option{background:#f9fbfc;color:#26384a}
#shbEcgOriginalRoot :is(.heart-stage,.rhythm-heart-wrap,#ecg-thorax-view,.measurement-strip-card,.measurement-strip-scroll,.ecg-paper,.ecg-waveform){color:initial}
@media(max-width:700px){
 #shbEcgOriginalRoot .ecg-main{padding:18px 16px 28px!important}
 #shbEcgOriginalRoot .ecg-main .measurement-mode-cards{grid-template-columns:minmax(0,1fr)}
 #shbEcgOriginalRoot .ecg-main :is(.ecg-course-map-head,.measurement-challenge-heading,.ecg-axis-practice-head){display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px}
 #shbEcgOriginalRoot .ecg-main .ecg-changes-controls{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important}
 #shbEcgOriginalRoot .ecg-main .ecg-changes-controls>label{grid-column:1/-1;display:grid;gap:6px}
 #shbEcgOriginalRoot .ecg-main .ecg-changes-controls>button{width:100%}
 #shbEcgOriginalRoot .ecg-main :is(.interpretation-tabs,.ecg-change-part-list){width:100%;gap:8px}
 #shbEcgOriginalRoot .ecg-main .interpretation-tabs>[role=tab]{flex:1 1 calc(50% - 8px);min-width:0}
 #shbEcgOriginalRoot .ecg-main .ecg-change-part-list>button{flex:1 1 calc(50% - 8px);min-width:0;white-space:normal}
 #shbEcgOriginalRoot .ecg-main :is(table,.ped-table-scroll,.ecg-course-map-table-wrap){max-width:100%}
 #shbEcgOriginalRoot .ecg-main :is(input,select,textarea){width:100%;max-width:100%}
 #shbEcgOriginalRoot .ecg-main .ecg-changes-traces{grid-template-columns:minmax(0,1fr)!important;gap:10px!important;padding:0!important;margin-inline:-16px!important;width:calc(100% + 32px)!important;max-width:none!important}
 #shbEcgOriginalRoot .ecg-main .ecg-change-trace-card{width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0!important;overflow:hidden!important}
 #shbEcgOriginalRoot .ecg-main .ecg-change-trace-head{min-height:36px!important;padding:6px 10px!important;gap:6px!important}
 #shbEcgOriginalRoot .ecg-main .ecg-change-trace-card svg{display:block!important;width:100%!important;height:240px!important;min-height:240px!important;max-width:none!important;margin:0!important;padding:0!important;overflow:hidden!important}
 #shbEcgOriginalRoot .ecg-main .pediatric-reference-item{grid-template-columns:minmax(0,1fr)!important}
 #shbEcgOriginalRoot .ecg-main .pediatric-reference-item>strong{grid-column:1!important;grid-row:auto!important;text-align:left!important;font-size:19px!important;overflow-wrap:normal}
 #shbEcgOriginalRoot .ecg-main .pediatric-reference-item>small{grid-column:1!important}
}


/* Keep 3D teaching stages dark in light mode; keep their labels readable. */
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(.rhythm-visual,.heart-stage,.ecg-thorax-viewport,#ecg-thorax-view){color:#e6f0fa!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main :is(.rhythm-visual,.heart-stage,.ecg-thorax-viewport,#ecg-thorax-view) :is(p,li,label,summary,td,th,small,span,strong,b,button){color:#e6f0fa!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .heart-node.active{color:#1e2a2b!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .rhythm-labels button{color:#f4dfbf!important;background:#1b2b31!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .rhythm-detail-note{color:#edf4fa!important;background:#17252be8!important}


/* Keep removed presentation-only labels hidden even when an old saved mode restores visibility. */
#shbEcgOriginalRoot .ecg-main :is(.measurement-stats,.measurement-phase-tag,#ecg-course-scope-note,#ecg-change-active-lead){display:none!important}

`;


const OVERRIDES = `
#shbEcgOriginalRoot .ecg-main .rhythm-layout{border:0!important;grid-template-columns:minmax(0,1.6fr) minmax(270px,1fr)!important}
#shbEcgOriginalRoot .ecg-main .rhythm-visual{min-width:0;border:0!important;border-radius:0!important}
#shbEcgOriginalRoot .ecg-main .rhythm-view{display:block!important;padding:8px 12px 12px!important}
#shbEcgOriginalRoot .ecg-main .rhythm-drag-hint{display:block;margin:0 0 7px;font-size:12px!important;opacity:.78}
#shbEcgOriginalRoot .ecg-main .rhythm-view-buttons{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
#shbEcgOriginalRoot .ecg-main .rhythm-view-buttons button{box-sizing:border-box;width:100%;min-width:0;min-height:42px!important;height:42px;padding:5px 3px!important;border-radius:10px!important;font-size:12px!important;line-height:1.1!important;white-space:normal}
#shbEcgOriginalRoot .ecg-main .rhythm-transport{display:grid!important;grid-template-columns:minmax(110px,.8fr) minmax(0,2fr)!important;align-items:center;gap:10px!important;overflow:visible!important;padding:10px 12px!important;border:0!important}
#shbEcgOriginalRoot .ecg-main .rhythm-transport>label{min-width:0}
#shbEcgOriginalRoot .ecg-main .rhythm-transport .rhythm-scrub{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px}
#shbEcgOriginalRoot .ecg-main .rhythm-transport .rhythm-scrub input{min-width:0;width:100%}
#shbEcgOriginalRoot .rhythm-labels{position:absolute;inset:0;z-index:4;pointer-events:none;overflow:hidden}
#shbEcgOriginalRoot .rhythm-labels button{position:absolute;z-index:3;box-sizing:border-box;min-height:26px;height:26px;padding:4px 8px!important;border:1px solid rgba(163,190,212,.56)!important;border-radius:999px!important;background:rgba(10,22,38,.72)!important;color:#f2f7fb!important;font:600 12px/1.1 Inter,system-ui,sans-serif!important;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.16)}
#shbEcgOriginalRoot .rhythm-leaders{position:absolute;inset:0;z-index:2;display:block;width:100%;height:100%;overflow:visible;pointer-events:none}
#shbEcgOriginalRoot .rhythm-leader-line{stroke:rgba(207,222,235,.72);stroke-width:1}
#shbEcgOriginalRoot .rhythm-leader-dot{r:2.2;fill:#d9edff;stroke:#163149;stroke-width:1}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .rhythm-visual{background:linear-gradient(135deg,#dce4ee 0%,#c9d5e4 100%)!important;color:#26384a!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .rhythm-visual :is(span,label,small,p,strong,h2,h3,button){color:#26384a!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .rhythm-view-buttons :is(button[aria-pressed=true],button.active){background:#176cb4!important;color:#fff!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .rhythm-labels button{background:rgba(248,251,254,.8)!important;color:#20344a!important;border-color:rgba(68,96,126,.45)!important;box-shadow:0 2px 8px rgba(32,52,74,.14)}
:is(.phone.light,body.light) #shbEcgOriginalRoot .rhythm-leader-line{stroke:rgba(37,60,82,.68)}
:is(.phone.light,body.light) #shbEcgOriginalRoot .rhythm-leader-dot{fill:#263f59;stroke:#edf3f8}
#shbEcgOriginalRoot .ecg-main .rhythm-info .rhythm-tag{display:inline-flex;align-items:center;width:max-content;max-width:100%;min-height:30px;padding:5px 11px;border:1px solid var(--shb-line);border-radius:999px;background:var(--shb-surface-raised);font:600 13px/1.25 Inter,system-ui,sans-serif!important;letter-spacing:normal}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .rhythm-info .rhythm-tag{background:#eaf2f8!important;color:#28516f!important;border-color:#cbd9e6!important}
#shbEcgOriginalRoot .ecg-main .rhythm-trace{min-width:0;overflow:hidden}
#shbEcgOriginalRoot #rhythm-strip{display:block;width:100%!important;height:150px!important;max-width:100%;background:transparent;touch-action:pan-y}
#shbEcgOriginalRoot .rhythm-trace{--ecg-paper-grid-small:rgba(103,153,190,.22);--ecg-paper-grid-major:rgba(84,134,171,.34)}
:is(.phone.light,body.light) #shbEcgOriginalRoot .rhythm-trace{--ecg-paper-grid-small:rgba(198,103,126,.18);--ecg-paper-grid-major:rgba(174,76,100,.30)}
#shbEcgOriginalRoot .ecg-main .ecg-foundation-card:has(.ecg-thorax-viewport){padding:0!important;overflow:hidden;border:0!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main .ecg-foundation-card:has(.ecg-thorax-viewport)>:not(.ecg-thorax-viewport){margin-inline:16px}
#shbEcgOriginalRoot .ecg-main .ecg-thorax-viewport{width:100%;height:clamp(330px,60vw,470px);border:0!important;border-radius:0!important;background:radial-gradient(ellipse at 50% 44%,#35464e,#14262e 76%)}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .ecg-thorax-viewport{background:linear-gradient(135deg,#dce4ee 0%,#c9d5e4 100%)!important;color:#26384a!important}
#shbEcgOriginalRoot .ecg-main #ecg-thorax-points .body-marker{box-sizing:border-box;min-width:0;width:auto;height:26px;padding:3px 7px;border-radius:999px;background:rgba(19,42,60,.68);font:600 12px/1 Inter,system-ui,sans-serif;backdrop-filter:blur(5px)}
#shbEcgOriginalRoot .ecg-main #ecg-thorax-points .body-marker::before{content:"";display:inline-block;flex:none;width:5px;height:5px;margin-inline-end:5px;border-radius:50%;background:currentColor}
#shbEcgOriginalRoot .ecg-main #ecg-thorax-points .body-marker{z-index:3;font-size:12px!important}
#shbEcgOriginalRoot .ecg-main .thorax-leaders{position:absolute;inset:0;z-index:2;display:block;width:100%;height:100%;overflow:visible;pointer-events:none}
#shbEcgOriginalRoot .ecg-main .thorax-leader-line{stroke:rgba(217,232,241,.76);stroke-width:1}
#shbEcgOriginalRoot .ecg-main .thorax-leader-dot{r:2.2;fill:#d9edff;stroke:#173149;stroke-width:1}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .thorax-leader-line{stroke:rgba(37,60,82,.66)}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .thorax-leader-dot{fill:#263f59;stroke:#edf3f8}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main #ecg-thorax-points .body-marker{background:rgba(248,251,254,.78)!important;color:#263d55!important;border-color:rgba(52,78,105,.5)!important}

#shbEcgOriginalRoot .ecg-main .ecg-thorax-view-label{top:12px;left:auto;right:12px;padding:5px 10px;border:1px solid rgba(220,234,244,.44);border-radius:999px;background:rgba(15,32,48,.48);color:#f1f7fc;font:600 11px/1.2 Inter,system-ui,sans-serif;letter-spacing:.06em;backdrop-filter:blur(8px)}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .ecg-thorax-view-label{background:rgba(255,255,255,.58)!important;color:#26384a!important;border-color:rgba(54,77,101,.2)!important}
#shbEcgOriginalRoot .ecg-main .ecg-lead-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important;padding:0 16px 16px!important}
#shbEcgOriginalRoot .ecg-main .ecg-lead-choice{display:grid!important;place-items:center;min-width:0;min-height:48px!important;padding:7px!important;border-radius:12px!important;background:var(--shb-surface)!important;color:var(--shb-text)!important;font:650 15px/1.1 Inter,system-ui,sans-serif!important}
#shbEcgOriginalRoot .ecg-main .ecg-lead-detail{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important;margin:0 16px 16px!important;padding:16px!important;border:1px solid var(--shb-line)!important;border-radius:16px!important;background:var(--shb-surface)!important;color:var(--shb-text)!important}
#shbEcgOriginalRoot .ecg-main #ecg-territory-map{display:flex;justify-content:center;align-items:center;min-height:210px}
#shbEcgOriginalRoot .ecg-main #ecg-territory-map svg{display:block;width:min(100%,280px)!important;height:auto;max-height:none!important}
#shbEcgOriginalRoot .ecg-main .ecg-territory-heart .ecg-territory-base{fill:#1b3148;stroke:#9cb6cc}
#shbEcgOriginalRoot .ecg-main .ecg-territory-heart .territory-orientation{fill:#c3d8ec;font:600 10px Inter,system-ui,sans-serif}
#shbEcgOriginalRoot .ecg-main .ecg-territory-heart .territory-selection{fill:#e6f0fa;font:600 10px Inter,system-ui,sans-serif}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .ecg-territory-heart .ecg-territory-base{fill:#eff3f7;stroke:#71869b}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .ecg-territory-heart .territory-orientation{fill:#49627a}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .ecg-territory-heart .territory-selection{fill:#26384a}
#shbEcgOriginalRoot .ecg-main .ecg-lead-detail>div:last-child{min-width:0}
#shbEcgOriginalRoot .ecg-main .ecg-lead-detail .lead-detail-type{display:inline-flex;margin-bottom:5px;padding:4px 9px;border-radius:999px;background:rgba(57,145,201,.15);color:var(--shb-accent-text);font:600 12px/1.3 Inter,system-ui,sans-serif}
#shbEcgOriginalRoot .ecg-main .ecg-lead-detail p{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin:0!important;padding:10px 0;border-bottom:1px solid var(--shb-line);color:var(--shb-text)!important;font-size:15px!important;line-height:1.4}
#shbEcgOriginalRoot .ecg-main .ecg-lead-detail p strong{flex:0 0 35%;color:var(--shb-muted)!important;font-weight:550}
#shbEcgOriginalRoot .ecg-main .ecg-lead-detail p span{min-width:0;text-align:right;color:var(--shb-text)!important}
#shbEcgOriginalRoot .ecg-main .ecg-lead-detail #ecg-lead-explanation{display:block;border:0;padding-top:12px}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .ecg-lead-detail{background:#f1f5f9!important;color:#1d2b3a!important}
#shbEcgOriginalRoot .ecg-main .ecg-paper-frame{overflow:hidden!important;padding:0!important;background:transparent!important}
#shbEcgOriginalRoot .ecg-main #ecg-paper-lab{display:block;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;max-height:none!important}
#shbEcgOriginalRoot{--ecg-paper-grid-small:rgba(198,103,126,.18);--ecg-paper-grid-major:rgba(174,76,100,.30);--ecg-paper-fill:#fffaf7;--ecg-paper-wave:#147e92;--ecg-paper-label:#263d48}
:is(.phone.light,body.light) #shbEcgOriginalRoot{--ecg-paper-grid-small:rgba(198,103,126,.18);--ecg-paper-grid-major:rgba(174,76,100,.30);--ecg-paper-fill:#fffaf7;--ecg-paper-wave:#147e92;--ecg-paper-label:#263d48}
#shbEcgOriginalRoot .ecg-main .ecg-changes-traces{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:18px!important;width:100%;max-width:none;padding:14px 0!important;border:0!important;background:transparent!important}
#shbEcgOriginalRoot .ecg-main .ecg-change-trace-card{min-width:0;border:0!important;border-radius:0!important;background:transparent!important;overflow:visible}
#shbEcgOriginalRoot .ecg-main .ecg-change-trace-head{min-height:38px;padding:8px 12px;border:0!important;border-bottom:1px solid var(--shb-line)!important;border-radius:0!important;background:var(--shb-surface)!important;color:var(--shb-text)!important}
#shbEcgOriginalRoot .ecg-main .ecg-change-trace-card svg{display:block;width:100%!important;height:230px!important;min-height:210px;max-width:100%}
#shbEcgOriginalRoot .ecg-main .ecg-change-delta{fill:none;stroke:#e47a43;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
#shbEcgOriginalRoot .ecg-main .ecg-change-marker{stroke:#b45c2c;stroke-width:1.5;fill:none}
#shbEcgOriginalRoot .ecg-main .ecg-change-marker-label{fill:#934b27;font:700 12px Inter,system-ui,sans-serif}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .ecg-change-marker-label{fill:#7c3a1b}
#shbEcgOriginalRoot .ecg-main .hr-practice-head-actions{display:flex;align-items:center;gap:8px}
#shbEcgOriginalRoot .ecg-main .hr-new-button{display:inline-flex;align-items:center;justify-content:center;min-height:32px!important;padding:5px 12px!important;border-radius:999px!important;font-size:13px!important}
#shbEcgOriginalRoot .ecg-main .hr-new-button::before{content:"↻";margin-inline-end:6px;font-size:17px;line-height:1}
#shbEcgOriginalRoot .ecg-main .hr-method-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
#shbEcgOriginalRoot .ecg-main .measurement-calculation-fields{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important}
#shbEcgOriginalRoot .ecg-main .measurement-entry-row{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(92px,38%);align-items:center;gap:8px;padding:10px;border:1px solid var(--shb-line);border-radius:12px;background:var(--shb-surface);font-size:13px!important}
#shbEcgOriginalRoot .ecg-main .measurement-entry-label{min-width:0;color:var(--shb-muted);font-weight:600}
#shbEcgOriginalRoot .ecg-main .measurement-entry-control{display:flex;align-items:center;gap:5px;min-width:0}
#shbEcgOriginalRoot .ecg-main .measurement-entry-control input{box-sizing:border-box;width:100%;min-width:0;min-height:40px;padding:7px 9px;text-align:right}
#shbEcgOriginalRoot .ecg-main .measurement-entry-control small{flex:none;color:var(--shb-muted);font-size:11px!important}
#shbEcgOriginalRoot .ecg-main .measurement-derived-output:not(.has-derived-value){display:none!important}
#shbEcgOriginalRoot .ecg-main #measurement-check{width:100%!important}
#shbEcgOriginalRoot .ecg-main #hypertrophy-reference-age{display:block;width:100%!important;max-width:none!important}
#shbEcgOriginalRoot .ecg-main #hypertrophy-reference-table{width:100%;max-width:100%;overflow:visible}
#shbEcgOriginalRoot .ecg-main #hypertrophy-reference-table table{width:100%;border-collapse:collapse}
#shbEcgOriginalRoot .ecg-main #hypertrophy-reference-table th,#shbEcgOriginalRoot .ecg-main #hypertrophy-reference-table td{height:48px;padding:8px 12px;border:0!important;border-bottom:1px solid var(--shb-line)!important;text-align:left;background:transparent!important}
#shbEcgOriginalRoot .ecg-main #hypertrophy-reference-table td{text-align:right;font-size:17px!important;font-weight:700;color:var(--shb-text)!important}
#shbEcgOriginalRoot .ecg-main #hypertrophy-reference-table .hv-reference-group th{height:34px;padding-top:12px;color:var(--shb-accent-text)!important;font-size:12px!important;letter-spacing:.06em}
#shbEcgOriginalRoot .ecg-main .ecx-case-display{display:block;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main .ecx-case-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:0 16px 8px}
#shbEcgOriginalRoot .ecg-main .ecx-case-vignette{margin:0;padding:4px 16px 16px}
#shbEcgOriginalRoot .ecg-main .ecx-case-figure{width:100%;margin:0;padding:0}
#shbEcgOriginalRoot .ecg-main .ecx-case-figure svg{display:block;width:100%!important;max-width:100%;height:auto;border-radius:14px}
#shbEcgOriginalRoot .ecg-main .ecx-case-task{margin-top:18px;padding:0 16px;border:0!important;border-radius:0!important;background:transparent!important}
#shbEcgOriginalRoot .ecg-main .pedi-card-heading{display:grid!important;grid-template-columns:28px minmax(0,1fr)!important;align-items:start;gap:8px 10px!important}
#shbEcgOriginalRoot .ecg-main .pedi-card-number{width:28px!important;height:28px!important;min-width:28px!important;border-radius:50%!important;display:grid!important;place-items:center;font:700 12px/1 Inter,system-ui,sans-serif!important}
#shbEcgOriginalRoot .ecg-main .pedi-card-heading>div{min-width:0!important;width:100%;grid-column:2;grid-row:1}
#shbEcgOriginalRoot .ecg-main .pedi-card-heading h3{font-size:17px!important;line-height:1.3!important;overflow-wrap:normal;word-break:normal}
#shbEcgOriginalRoot .ecg-main .pedi-card-heading p{font-size:14px!important;line-height:1.5!important;overflow-wrap:anywhere}
#shbEcgOriginalRoot .ecg-main .pedi-card-status{grid-column:2;justify-self:start;max-width:100%;margin-top:2px}
#shbEcgOriginalRoot .ecg-main .pedi-field-grid{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}
#shbEcgOriginalRoot .ecg-main .pedi-field{min-width:0;width:100%;font-size:15px!important}
#shbEcgOriginalRoot .ecg-main .pedi-field input,#shbEcgOriginalRoot .ecg-main .pedi-field select,#shbEcgOriginalRoot .ecg-main .pedi-field textarea{width:100%;min-width:0}
#shbEcgOriginalRoot .ecg-main .pedi-more-findings{margin:16px 0;border:1px solid var(--shb-line);border-radius:14px;background:var(--shb-surface)}
#shbEcgOriginalRoot .ecg-main .pedi-more-findings>summary{display:flex;justify-content:space-between;gap:12px;padding:13px 16px;border-radius:14px;cursor:pointer;font-weight:700}
#shbEcgOriginalRoot .ecg-main .pedi-more-findings-count{color:var(--shb-muted);font-size:12px;font-weight:550}
#shbEcgOriginalRoot .ecg-main .pedi-more-findings-body{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:0 14px 14px}
#shbEcgOriginalRoot .ecg-main .pedi-more-findings-body>.pedi-card{margin:0}
#shbEcgOriginalRoot .ecg-main .ecg-lead-detail #ecg-lead-pole{display:flex}
@media(max-width:700px){
 #shbEcgOriginalRoot .ecg-main .rhythm-layout{grid-template-columns:minmax(0,1fr)!important}
 #shbEcgOriginalRoot .ecg-main .rhythm-view-buttons{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
 #shbEcgOriginalRoot .ecg-main .rhythm-view-buttons button{font-size:11px!important;padding:4px 2px!important}
 #shbEcgOriginalRoot .ecg-main .rhythm-transport{grid-template-columns:minmax(100px,1fr)!important}
 #shbEcgOriginalRoot .ecg-main .rhythm-transport .rhythm-scrub{grid-column:1}
 #shbEcgOriginalRoot .ecg-main .measurement-calculation-fields{grid-template-columns:minmax(0,1fr)!important}
 #shbEcgOriginalRoot .ecg-main .measurement-entry-row{grid-template-columns:minmax(0,1fr) minmax(130px,38%)!important}
 #shbEcgOriginalRoot .ecg-main .measurement-entry-control input{text-align:left}
 #shbEcgOriginalRoot .ecg-main .ecg-changes-traces{grid-template-columns:minmax(0,1fr)!important}
 #shbEcgOriginalRoot .ecg-main .ecg-change-trace-card svg{height:230px!important;min-height:210px!important}
 #shbEcgOriginalRoot .ecg-main .ecg-thorax-viewport{height:clamp(330px,90vw,430px)}
}
@media(max-width:430px){
 #shbEcgOriginalRoot .ecg-main .rhythm-view-buttons{grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}
 #shbEcgOriginalRoot .ecg-main .rhythm-view-buttons button{font-size:10px!important}
 #shbEcgOriginalRoot .ecg-main .ecg-lead-grid{gap:6px!important}
 #shbEcgOriginalRoot .ecg-main .ecg-lead-choice{min-height:44px!important}
 #shbEcgOriginalRoot .ecg-main .pedi-card{padding:16px!important}
}
#shbEcgOriginalRoot #rhythm-strip .rhythm-wave{fill:none;stroke:var(--rhythm-trace-line,#73f2d2);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#shbEcgOriginalRoot #rhythm-strip .rhythm-time-label{fill:var(--rhythm-trace-label,#b9d0dd);font:11px Inter,system-ui,sans-serif}
#shbEcgOriginalRoot #rhythm-strip .rhythm-wave-label{fill:var(--rhythm-trace-label,#e7f5fb);font:700 13px Inter,system-ui,sans-serif;paint-order:stroke;stroke:rgba(10,22,38,.8);stroke-width:3px;stroke-linejoin:round}
#shbEcgOriginalRoot #rhythm-strip .rhythm-cursor{stroke:#efc98d;stroke-width:1.2;stroke-dasharray:3 3;opacity:.9}
#shbEcgOriginalRoot #rhythm-strip .rhythm-cursor-dot{fill:#ffe0a9;stroke:#14314c;stroke-width:1}
:is(.phone.light,body.light) #shbEcgOriginalRoot #rhythm-strip{--rhythm-trace-line:#087c75;--rhythm-trace-label:#29465d}
:is(.phone.light,body.light) #shbEcgOriginalRoot #rhythm-strip .rhythm-wave-label{stroke:rgba(255,255,255,.9)}
:is(.phone.light,body.light) #shbEcgOriginalRoot #rhythm-strip .rhythm-cursor{stroke:#a96a24}
:is(.phone.light,body.light) #shbEcgOriginalRoot #rhythm-strip .rhythm-cursor-dot{fill:#b06a20;stroke:#fff}
#shbEcgOriginalRoot .ecg-main .measurement-wave{stroke:var(--ecg-paper-wave,#73e4d3)!important;stroke-width:2.2!important}
#shbEcgOriginalRoot .ecg-main .measurement-baseline,#shbEcgOriginalRoot .ecg-main .measurement-column-separator{stroke:var(--ecg-paper-grid-major,rgba(88,147,192,.32))!important}
#shbEcgOriginalRoot .ecg-main .measurement-lead-label,#shbEcgOriginalRoot .ecg-main .measurement-scale-label{fill:var(--ecg-paper-label,#e2edf5)!important}
#shbEcgOriginalRoot .ecg-main .pedi-guide-lead-trace{stroke:var(--ecg-paper-wave,#73e4d3)!important;stroke-width:2.2!important}
#shbEcgOriginalRoot .ecg-main :is(.pedi-guide-lead-name,.pedi-guide-measure-label,.pedi-guide-polarity-tag){fill:var(--ecg-paper-label,#e2edf5)!important}
#shbEcgOriginalRoot .ecg-main .ecg-change-wave{stroke:var(--ecg-paper-wave,#73e4d3)!important;stroke-width:2.2!important}
#shbEcgOriginalRoot .ecg-main .ecg-change-trace-head{color:var(--ecg-paper-label,#e2edf5)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .measurement-scale-label{fill:#5d6a70!important}
#shbEcgOriginalRoot #ecg-paper-lab .ecg-wave-label{fill:var(--ecg-paper-label,#e2edf5);font:700 13px Inter,system-ui,sans-serif;paint-order:stroke;stroke:var(--ecg-paper-fill,#12233a);stroke-width:3px;stroke-linejoin:round}
:is(.phone.light,body.light) #shbEcgOriginalRoot #ecg-paper-lab .ecg-wave-label{stroke:#fffaf7}
#shbEcgOriginalRoot .ecg-main .pedi-more-findings-body>.pedi-card{padding:10px 0!important;border:0!important;border-bottom:1px solid var(--shb-line)!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}
#shbEcgOriginalRoot .ecg-main .pedi-field-grid:empty{display:none!important}

/* ECG paper is a clinical sheet in both app themes; only the surrounding UI changes theme. */
#shbEcgOriginalRoot #ecg-trace,
#shbEcgOriginalRoot #ecg-paper-lab,
#shbEcgOriginalRoot #measurement-svg,
#shbEcgOriginalRoot #rhythm-strip{
  background:#fffaf7!important;
  border:1px solid #e8cfd5!important;
  border-radius:8px;
}
#shbEcgOriginalRoot #rhythm-strip{
  --ecg-paper-grid-small:rgba(198,103,126,.18);
  --ecg-paper-grid-major:rgba(174,76,100,.30);
  --rhythm-trace-line:#147e92;
  --rhythm-trace-label:#263d48;
  display:block;
}
#shbEcgOriginalRoot #rhythm-strip .rhythm-wave-label{stroke:rgba(255,250,247,.96)!important}
#shbEcgOriginalRoot #rhythm-strip .rhythm-cursor{stroke:#b45309!important}
#shbEcgOriginalRoot #rhythm-strip .rhythm-cursor-dot{fill:#e0661a!important;stroke:#fffaf7!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot #rhythm-strip{
  --rhythm-trace-line:#147e92;
  --rhythm-trace-label:#263d48;
}
/* Keep checkbox and radio controls at native control size; they are not text fields. */
#shbEcgOriginalRoot .ecg-main input[type="checkbox"],
#shbEcgOriginalRoot .ecg-main input[type="radio"]{
  box-sizing:border-box!important;
  display:inline-block!important;
  width:20px!important;height:20px!important;
  min-width:20px!important;max-width:20px!important;
  min-height:20px!important;max-height:20px!important;
  padding:0!important;margin:1px 0 0!important;
  flex:0 0 20px!important;
  accent-color:var(--shb-accent)!important;
  vertical-align:middle;
}
#shbEcgOriginalRoot .ecg-main input[type="checkbox"]{border-radius:4px!important}
#shbEcgOriginalRoot .ecg-main input[type="radio"]{border-radius:50%!important}
#shbEcgOriginalRoot .ecg-main .pedi-check{display:flex;align-items:flex-start;gap:8px;min-width:0}
#shbEcgOriginalRoot .ecg-main .pedi-check>span{flex:1;min-width:0;overflow-wrap:anywhere}

/* The 3D anatomy sits on a calm blue-grey surface in light mode, with a readable legend. */
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .heart-stage{
  background:linear-gradient(135deg,#dce4ee 0%,#c9d5e4 100%)!important;
  color:#26384a!important;border-color:#b8c7d8!important;
}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .heart-stage :is(span,label,small,p,strong,h2,h3,h4){color:#26384a!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .heart-stage .heart-node{
  background:rgba(248,251,254,.82)!important;color:#26384a!important;
  border-color:rgba(68,96,126,.46)!important;box-shadow:0 2px 8px rgba(32,52,74,.14)!important;
}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main .heart-stage .heart-node.active{background:#176cb4!important;color:#fff!important;border-color:#176cb4!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .ecg-main #ecg-heart.shb-mini{background:linear-gradient(135deg,#dce4ee 0%,#c9d5e4 100%)!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot #ecg-thorax-view{background:transparent!important;color:#26384a!important}
:is(.phone.light,body.light) #shbEcgOriginalRoot .rhythm-detail-note{background:rgba(248,251,254,.92)!important;color:#30465b!important;border:1px solid rgba(68,96,126,.24)!important}

/* Keep the four measurement-method choices as a balanced 2×2 control on phones. */
@media(max-width:700px){#shbEcgOriginalRoot .ecg-main .measurement-mode-cards{grid-template-columns:repeat(2,minmax(0,1fr))!important}}


/* Light-mode reference and drill surfaces. The 3D heart/thorax/rhythm viewports are intentionally excluded. */
.phone.light ${ROOT} .ecg-main :is(.rhythm-layout,.rhythm-info,.rhythm-top,.rhythm-transport,.rhythm-trace,.rhythm-live,.rhythm-tag,.rhythm-rate,.rhythm-watch,.rhythm-node-note,.measurement-mode-card,.measurement-mode-select,.measurement-mode-new,.measurement-card-head,.measurement-task-card,.measurement-calculation-panel,.measurement-calculation-instruction,.measurement-calculation-fields,.measurement-interpretation-panel,.measurement-systematic-checklist,.measurement-measurement-summary,.measurement-result,.measurement-stats,.measurement-clinical-note,.measurement-calibration-note,.measurement-time-help,.measurement-disclaimer,.hr-method-grid,.hr-learning-body,.hr-ruler-control,.hr-answer-row,.hr-feedback,.hr-practice-strip-wrap,.ped-study-tables,.ped-table-scroll,.ped-source-note,.knowledge-pediatric-heading,.clinical-pattern-detail,.glossary-field,.ecg-course-map-table){
 background:#F7F9FC!important;color:#1D2B3A!important;border-color:#CBD6E3!important;box-shadow:0 2px 8px rgba(20,45,75,.06)!important;
}
.phone.light ${ROOT} .ecg-main :is(.measurement-mode-card,.measurement-mode-select,.measurement-mode-new){background:#EDF3F9!important;color:#1D2B3A!important;border:1px solid #CBD6E3!important;box-shadow:none!important}
.phone.light ${ROOT} .ecg-main .measurement-strip-note,.phone.light ${ROOT} .ecg-main .measurement-strip-note *{background:#EEF3F9!important;color:#465B70!important;border-color:#CBD6E3!important}
.phone.light ${ROOT} .ecg-main :is(.ped-table-scroll table,.ped-study-tables table,.ecg-course-map-table,#hypertrophy-reference-table table,.hv-table-wrap table){background:#F8FAFC!important;color:#1D2B3A!important;border-color:#CBD6E3!important}
.phone.light ${ROOT} .ecg-main :is(.ped-table-scroll th,.ped-study-tables th,.ecg-course-map-table th,#hypertrophy-reference-table th,.hv-table-wrap th){background:#E8EEF4!important;color:#20384F!important;border-color:#CBD6E3!important}
.phone.light ${ROOT} .ecg-main :is(.ped-table-scroll td,.ped-study-tables td,.ecg-course-map-table td,#hypertrophy-reference-table td,.hv-table-wrap td){background:#F8FAFC!important;color:#253B50!important;border-color:#D6E0E8!important}
.phone.light ${ROOT} .ecg-main :is(.ped-source-note,.ped-study-tables .ped-source-note,.ecg-course-map-table caption){color:#52677D!important}
.phone.light ${ROOT} .ecg-main :is(.rhythm-info,.rhythm-tag,.rhythm-rate,.rhythm-watch,.rhythm-node-note){color:#20384F!important}
.phone.light ${ROOT} .ecg-main .rhythm-visual,
.phone.light ${ROOT} .ecg-main .rhythm-visual :is(#rhythm-heart,.rhythm-labels,.rhythm-labels button),
.phone.light ${ROOT} .ecg-main :is(.heart-stage,#ecg-thorax-view,#rhythm-heart){color:#E6F0FA!important}
.phone.light ${ROOT} .ecg-main :is(.ecg-foundation-card-head,.hr-learning-body,.measurement-card-head,.measurement-task-card,.measurement-calculation-panel,.measurement-result,.rhythm-info,.rhythm-transport){color:#1D2B3A!important}
.phone.light ${ROOT} .ecg-main :is(.ped-table-scroll,.ped-study-tables,.hv-table-wrap,#hypertrophy-reference-table){max-width:100%;min-width:0}
.phone.light ${ROOT} .ecg-main :is(.ecg-course-map-table,.ped-study-tables table,.ped-table-scroll table,#hypertrophy-reference-table table,.hv-table-wrap table) :is(th,td){word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important}

/* Final phone overrides: prevent later base/compact rules from shrinking the ECG traces or reintroducing vertical gutters. */
@media(max-width:700px){
 #shbEcgOriginalRoot .ecg-main .ecg-changes-traces{grid-template-columns:minmax(0,1fr)!important;gap:10px!important;padding:0!important;margin:0 -16px!important;width:calc(100% + 32px)!important;max-width:none!important}
 #shbEcgOriginalRoot .ecg-main .ecg-change-trace-card{width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0!important;overflow:hidden!important}
 #shbEcgOriginalRoot .ecg-main .ecg-change-trace-head{min-height:36px!important;padding:6px 10px!important;gap:6px!important}
 #shbEcgOriginalRoot .ecg-main .ecg-change-trace-card svg{display:block!important;width:100%!important;height:240px!important;min-height:240px!important;max-width:none!important;margin:0!important;padding:0!important;overflow:hidden!important}
 #shbEcgOriginalRoot .ecg-main .pediatric-reference-item{grid-template-columns:minmax(0,1fr)!important}
 #shbEcgOriginalRoot .ecg-main .pediatric-reference-item>strong{grid-column:1!important;grid-row:auto!important;text-align:left!important;font-size:19px!important;overflow-wrap:normal}
 #shbEcgOriginalRoot .ecg-main .pediatric-reference-item>small{grid-column:1!important}
}

`;
function fitPaper(card) {
  const svg = card.querySelector('#measurement-svg'), box = card.querySelector('.measurement-strip-scroll');
  const vb = svg && svg.viewBox.baseVal;
  if (!vb || !vb.height || !box.clientHeight) return;
  const ratio = vb.width / vb.height;
  // Rotation is controlled by the viewport orientation, not the ECG aspect ratio.
  const width = ratio > 2 ? Math.max(box.clientWidth, (box.clientHeight - 4) * ratio * 0.9) : box.clientWidth;
  card.style.setProperty('--ecg-paper-w', Math.round(width) + 'px');
  card.style.setProperty('--ecg-paper-h', Math.round(width / ratio) + 'px');
}
function watchPaper() {
  const card = document.querySelector(ROOT + ' .measurement-strip-card');
  if (!card || card.dataset.shbPaper) return;
  card.dataset.shbPaper = '1';
  // Native fullscreen forbids rotating the element, so use the fixed overlay instead.
  card.requestFullscreen = null;
  let queued = false;
  const refit = () => { if (queued || !card.classList.contains('measurement-paper-immersive')) return; queued = true; requestAnimationFrame(() => { fitPaper(card); setTimeout(() => { queued = false; }, 50); }); };
  // The browser's top layer keeps the paper above the app header and bottom bar.
  const layer = () => {
    if (!card.showPopover) return;
    const on = card.classList.contains('measurement-paper-immersive');
    if (on && !card.matches(':popover-open')) { card.popover = 'manual'; card.showPopover(); }
    else if (!on && card.hasAttribute('popover')) card.removeAttribute('popover');
  };
  new MutationObserver(() => { layer(); refit(); }).observe(card, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', refit);
}
document.addEventListener('click', event => { if (event.target.closest?.('#measurement-paper-expand')) watchPaper(); }, true);

const NOFRAME = `
/* Side margin comes from ONE place only (ecg-main) */
@media (max-width:700px){
  #shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main{padding-left:16px!important;padding-right:16px!important}
}

/* Text cards: no frame, no background, no side line, full width */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(
  .glossary-hero,.glossary-guide,.glossary-section,.glossary-term,.glossary-term-body,
  .glossary-field,.glossary-field-definition,.glossary-field-physiology,.glossary-field-interpretation,
  .glossary-field-practical,.glossary-field-pediatric,.glossary-field-note,.glossary-source-details,
  .ecg-lead-detail,.ecg-electrode-detail,
  .ecg-explanation,.explanation-card,.lesson-card,.learn-panel,.pathway-lesson,
  .knowledge-pediatric-heading,.clinical-pattern-detail,
  .cell-ap-card,.cell-ap-phase-detail,.cell-ap-reading,.cell-ap-key-takeaway,.cell-ap-caution,
  .cell-ap-coupling-detail,.cell-ap-foundation-note,.cell-ap-homeostasis,.cell-ap-properties,
  .cell-ap-functional-effects,.cell-ap-primer,.cell-ap-primer-contraction,
  .ecg-change-explanation,.ecg-change-detail,.ecg-change-context-note,.ecg-change-explain,
  .ecg-advanced-body,.ecg-advanced-result,.ecg-advanced-vignette,.ecg-advanced-mini-card,
  .ecg-adaptive-card,.ecg-adaptive-findings,
  .ecx-atlas-detail,.ecx-atlas-fact,.ecx-case-vignette,.ecx-case-warning,.ecx-case-content,.ecx-pacer-facts,
  .rhythm-info,.rhythm-library-detail,.rhythm-detail-summary,.rhythm-mechanism-card,.rhythm-case-card,
  .rhythm-study-panel,.rhythm-study-integrated,.rhythm-interpretation-block,
  .measurement-clinical-note,.measurement-interpretation-panel,.measurement-calculation-instruction,
  .hv-study-card,.ped-study-card,.ped-case-item,.ped-pattern-card,.ped-calculation-card,
  .pedi-card,.pedi-card-featured,.pedi-diagnosis-card,.pedi-differential,.pedi-report-section,
  .pedi-report-details,.pedi-alert-list,.pedi-ecg-redflags,
  .pediatric-study-panel,.pediatric-reference-item,.pediatric-lesson-callout,
  .ecg-course-map-details
){
  background:none!important;background-image:none!important;
  border:0!important;border-left:0!important;border-bottom:0!important;border-top:0!important;
  border-radius:0!important;box-shadow:none!important;
  padding-left:0!important;padding-right:0!important;
  margin-left:0!important;margin-right:0!important;
  width:100%!important;max-width:100%!important;box-sizing:border-box!important;
}

/* Spacing between sections instead of lines */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.glossary-field,.glossary-term-body .glossary-field-note){margin-bottom:16px!important;padding-top:0!important;padding-bottom:0!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.glossary-terms,.glossary-sections){padding-left:0!important;padding-right:0!important;gap:0}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.glossary-section,.glossary-term)>summary{padding-left:0!important;padding-right:0!important;border:0!important;background:none!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .glossary-term-body{display:block!important;padding-top:4px!important;padding-bottom:12px!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .glossary-field p{line-height:1.8!important}

/* Lead card: Lead II / Positive / Lead view / territory note */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-lead-detail{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:10px!important;padding-top:6px!important;padding-bottom:6px!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-lead-detail :is(div,p,span,section){border:0!important;background:none!important;box-shadow:none!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-territory-note{margin:12px 0 0!important;padding:0!important}

/* Extra text/note/explanation boxes found by the full class audit */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(
  .cell-ap-model-note,.cell-ap-absent-phases,.cell-ap-sources,
  .ecg-advanced-quote,.ecg-axis-case-feedback,.ecg-change-part,.ecg-example-note,
  .ecg-rhythm-note,.ecg-rhythm-smallprint,.hv-axis-reading,.hv-case-feedback,.hv-source-note,
  .measurement-calibration-note,.ped-reading-list,.ped-source-footer,.ped-study-source,
  .pedi-guide-content,.pedi-guide-explanation,.pedi-guide-methods,.pedi-guide-polarities,
  .pedi-guide-rate-methods,.pedi-hero,.pedi-inline-note,.pedi-interval-note,
  .pedi-validation-feedback,.pediatric-reference-note,.pediatric-rhythm-context,
  .ecg-change-source-details,.ecg-lead-source-details,.ecg-lesson-source-details,
  .glossary-disclaimer,.rhythm-node-note,.rhythm-watch
){
  background:none!important;background-image:none!important;
  border:0!important;border-radius:0!important;box-shadow:none!important;
  padding-left:0!important;padding-right:0!important;
  margin-left:0!important;margin-right:0!important;
  width:100%!important;max-width:100%!important;box-sizing:border-box!important;
}

/* ALL remaining window containers (frames only; buttons/inputs/tables/graphs untouched) */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(
  .cell-ap-action,.cell-ap-cell-types,.cell-ap-choice-list,.cell-ap-coupling-track,.cell-ap-effective-band,
  .cell-ap-flow,.cell-ap-lab,.cell-ap-level,.cell-ap-module,.cell-ap-pathway,.cell-ap-primer-journey,
  .cell-ap-primer-map,.cell-ap-trigger-grid,
  .ecg-axis-learning,.ecg-axis-practice,.ecg-change-axis-panel,.ecg-change-axis-readouts,.ecg-change-quiz,
  .ecg-changes-controls,.ecg-changes-status,.ecg-controls,.ecg-course-map,.ecg-explain-grid,
  .ecg-foundation-card,.ecg-foundation-grid,.ecg-foundation-lab,.ecg-hr-primer,.ecg-hr-primer-grid,
  .ecg-lab,.ecg-lab-controls,.ecg-advanced-controls,.ecg-pediatric-axis-profile,.ecg-question,
  .ecg-report-block,.ecg-report-fields,.ecg-rhythm-form,.ecg-footer,
  .hr-method-grid,.hr-rate-category-question,.hr-answer-row,
  .hv-case-age,.hv-case-workspace,.hv-next-case,.hypertrophy-assessment-lab,
  .interpretation-case-group,.interval-readout,
  .knowledge-core-assessment,.knowledge-core-assessment-body,.knowledge-core-heading,.knowledge-core-wrap,
  .measurement-baseline,.measurement-calculation-fields,.measurement-calculation-panel,.measurement-card-head,
  .measurement-challenge-selector,.measurement-challenge-status,.measurement-derived-output,
  .measurement-measurement-summary,.measurement-mode-card,.measurement-mode-cards,
  .measurement-optional-extension,.measurement-result,.measurement-stats,.measurement-strip-note,
  .measurement-systematic-checklist,.measurement-task-card,.measurement-toolbar,.measurement-workspace,
  .measurement-actions,.measurement-heading,.measurement-challenge-heading,
  .ped-study-heading,.pedi-actions,.pedi-calculation,.pedi-check,.pedi-coreplus-card,.pedi-coreplus-progress,
  .pedi-coreplus-step,.pedi-custom-calibration,.pedi-evidence-grade,.pedi-field,.pedi-inline-details,
  .pedi-metric,.pedi-optional-card,.pedi-paper-guide,.pedi-progress,.pedi-result,.pedi-result-footer,
  .pedi-result-header,.pedi-rhythm-extra,.pedi-subheading,.pedi-guide-axis-lead,.pedi-guide-axis-practice,
  .pedi-guide-sheet-label,.pediatric-inline,
  .phase-row,.question-review-item,.question-review-list,
  .rhythm-layout,.rhythm-transport,.sequence-panel
){
  background:none!important;background-image:none!important;
  border:0!important;border-radius:0!important;box-shadow:none!important;
  padding-left:0!important;padding-right:0!important;
  margin-left:0!important;margin-right:0!important;
  box-sizing:border-box!important;
}

/* Soft hierarchy: hairlines between sections, gentle tint only on key notes (no frames) */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .glossary-section+.glossary-section{border-top:1px solid var(--shb-line,rgba(129,165,200,.22))!important;margin-top:14px!important;padding-top:14px!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .glossary-term+.glossary-term{border-top:1px solid var(--shb-line,rgba(129,165,200,.22))!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .glossary-field-definition{padding-bottom:14px!important;margin-bottom:16px!important;border-bottom:1px solid var(--shb-line,rgba(129,165,200,.22))!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .glossary-field h4{color:var(--shb-accent-text,#8fd3ff)!important;font-size:12px!important;letter-spacing:.04em!important;margin:0 0 6px!important}

/* Key notes: very soft tinted strip, rounded, no border, no side line */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(
  .glossary-field-practical,.glossary-field-pediatric,.glossary-field-note,
  .cell-ap-key-takeaway,.measurement-clinical-note,.pediatric-lesson-callout,
  .ecg-example-note,.ecg-rhythm-note,.pedi-inline-note,.rhythm-node-note,.ecg-change-explain,
  .measurement-result,.pedi-result,.ecg-axis-case-feedback,.hv-case-feedback,.pedi-validation-feedback
){
  background:rgba(49,134,213,.08)!important;
  background:color-mix(in srgb,var(--shb-accent,#3186d5) 9%,transparent)!important;
  border-radius:10px!important;padding:12px 14px!important;margin-top:8px!important;margin-bottom:12px!important;
}
/* Warnings: same idea, warmer tint */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.ecx-case-warning,.pedi-ecg-redflags,.pedi-alert-list,.cell-ap-caution){
  background:rgba(189,69,80,.10)!important;
  background:color-mix(in srgb,var(--shb-danger,#bd4550) 11%,transparent)!important;
  border-radius:10px!important;padding:12px 14px!important;margin-top:8px!important;margin-bottom:12px!important;
}

/* Work cards (questions, cases, measurement tasks): thin top divider + breathing room */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(
  .ecg-question,.measurement-task-card,.measurement-mode-card,.hv-case-workspace,.ped-case-item,
  .rhythm-case-card,.pedi-coreplus-card,.pedi-report-section,.cell-ap-module,.ecg-foundation-card
){
  border-top:1px solid var(--shb-line,rgba(129,165,200,.22))!important;
  padding-top:16px!important;margin-top:18px!important;
}

/* Lead card rows: faint hairline between label/value rows */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-lead-detail>div:last-child p{padding:8px 0!important;margin:0!important;border-bottom:1px solid var(--shb-line,rgba(129,165,200,.22))!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-lead-detail>div:last-child p:last-child{border-bottom:0!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-territory-note{border-top:1px solid var(--shb-line,rgba(129,165,200,.22))!important;padding-top:10px!important;margin-top:14px!important}

/* ===== Pass 2: missing text containers + calmer hierarchy ===== */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(
  .ecg-axis-method,.ecg-source-note,.ped-source-note,.pedi-source-note,.pedi-study-heading,
  .pedi-reference-strip,.hr-learning-body,.measurement-disclaimer,.pedi-more-findings,.pedi-more-findings-body,
  .ecg-foundation-card-head,.ecg-course-map-head
){
  background:none!important;background-image:none!important;
  border:0!important;border-radius:0!important;box-shadow:none!important;
  padding-left:0!important;padding-right:0!important;
  margin-left:0!important;margin-right:0!important;
  width:100%!important;max-width:100%!important;box-sizing:border-box!important;
}
/* Source notes: small muted text under a hairline (no side line) */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.ecg-source-note,.ped-source-note,.pedi-source-note,.hv-source-note){
  color:var(--shb-muted)!important;font-size:13px!important;line-height:1.6!important;
  border-top:1px solid var(--shb-line,rgba(129,165,200,.22))!important;padding-top:10px!important;margin-top:14px!important;
}
/* "More findings" accordion: a list row, not a box */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .pedi-more-findings{border-top:1px solid var(--shb-line,rgba(129,165,200,.22))!important;border-bottom:1px solid var(--shb-line,rgba(129,165,200,.22))!important;margin:16px 0!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .pedi-more-findings>summary{padding:13px 0!important;border-radius:0!important;background:none!important}
/* Secondary notes: no tint (tint is kept for key notes + feedback only) */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.ecg-example-note,.ecg-rhythm-note,.pedi-inline-note,.rhythm-node-note,.ecg-change-explain){
  background:none!important;padding:6px 0!important;margin:6px 0 10px!important;
  color:var(--shb-muted)!important;font-size:.94em!important;
}
/* Results: hairlines top/bottom instead of a tinted box */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.measurement-result,.pedi-result){
  background:none!important;border-radius:0!important;padding:12px 0!important;margin:10px 0!important;
  border-top:1px solid var(--shb-line,rgba(129,165,200,.22))!important;border-bottom:1px solid var(--shb-line,rgba(129,165,200,.22))!important;
}
/* Wide screens: keep text lines readable */
@media (min-width:820px){
  #shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(p,li){max-width:72ch}
  #shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(table,svg,figure) :is(p,li){max-width:none}
}

/* ===== Pass 3: feedback round 1 ===== */
/* Page surface: no dark slab; the app background shows through (removes the hard edge) */
#shbEcgOriginalRoot#shbEcgOriginalRoot{background:transparent!important}
/* One side inset only: a nested section padding made some pages narrower than others */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main>section>section{padding-left:0!important;padding-right:0!important}
/* Step numbers sit inside the text column, not in the page gutter */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main ol{padding-inline-start:30px!important;margin-inline-start:0!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main ol>li::marker{color:var(--shb-accent,#3186d5);font-weight:700}

/* Lesson list: compact rows, hairline between, "Open lesson" reads as an action */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.cell-ap-module,.ecg-advanced-module){padding:0!important;margin:0!important;border-top:0!important;border-bottom:1px solid var(--shb-line,rgba(129,165,200,.22))!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.cell-ap-module,.ecg-advanced-module)>summary{display:flex!important;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:14px 0!important;cursor:pointer}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .cell-ap-module>summary>*:last-child:not(:first-child){flex:none;padding:4px 11px;border:1px solid var(--shb-line,rgba(129,165,200,.22));border-radius:999px;color:var(--shb-accent-text,#8fd3ff)!important;font-size:12px!important;font-weight:650;white-space:nowrap}

/* Question labels inside lessons: clear sentence-case headings with a hairline above */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.cell-ap-phase-detail,.ecg-change-explanation,.cell-ap-reading) :is(h4,h5,dt){
  font-size:17px!important;font-weight:650!important;letter-spacing:normal!important;line-height:1.35!important;
  text-transform:lowercase!important;color:var(--shb-text-strong,#f4f8fc)!important;
  margin:20px 0 6px!important;padding:16px 0 0!important;border-top:1px solid var(--shb-line,rgba(129,165,200,.22))!important;
}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.cell-ap-phase-detail,.ecg-change-explanation,.cell-ap-reading) :is(h4,h5,dt)::first-letter{text-transform:uppercase}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.cell-ap-phase-detail,.ecg-change-explanation,.cell-ap-reading) :is(h4,h5,dt):first-child{margin-top:0!important;padding-top:0!important;border-top:0!important}

/* ECG Changes part picker: these are buttons, restore their look (noframe stripped them) */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-change-part-list :is(button,.ecg-change-part){
  display:grid!important;gap:3px;text-align:left;flex:1 1 calc(50% - 8px)!important;width:auto!important;min-width:0!important;
  padding:12px 14px!important;margin:0!important;border:1px solid var(--shb-line,rgba(129,165,200,.28))!important;border-radius:14px!important;
  background:var(--shb-surface,#12233a)!important;color:var(--shb-text,#e6f0fa)!important;box-shadow:none!important;
}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-change-part-list :is(button,.ecg-change-part)[aria-pressed=true],
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-change-part-list :is(button,.ecg-change-part).active{background:var(--shb-accent-fill,#1668b8)!important;border-color:var(--shb-accent-fill,#1668b8)!important;color:#fff!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-change-part-list :is(button,.ecg-change-part) *{color:inherit!important}
/* Same stripping risk for the 8 stage rows if they are buttons */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main button:is(.phase-row,.cell-ap-action){padding:11px 14px!important;border:1px solid var(--shb-line,rgba(129,165,200,.28))!important;border-radius:12px!important;background:var(--shb-surface,#12233a)!important;margin:0 0 8px!important}

/* ECG paper card (not expanded): readable header, note on paper, sideways scroll instead of clipping */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-strip-card:not(.measurement-paper-immersive) .measurement-card-head{display:flex!important;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 12px!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-strip-card:not(.measurement-paper-immersive) .measurement-card-head .measurement-paper-heading > :is(span,strong){background:transparent!important;flex:0 0 auto!important;min-width:0!important;align-self:flex-start!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-strip-card:not(.measurement-paper-immersive) .measurement-paper-heading>strong{color:#f3f8ff!important;font-size:13px!important;line-height:1.2!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-strip-card:not(.measurement-paper-immersive) .measurement-paper-heading>span{color:#b8cce0!important;font-size:11px!important;line-height:1.35!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-strip-card:not(.measurement-paper-immersive) .measurement-strip-scroll{overflow-x:auto!important;-webkit-overflow-scrolling:touch}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-strip-card:not(.measurement-paper-immersive) :is(.measurement-strip-note,.measurement-strip-note *){background:transparent!important;color:#465b70!important;padding-left:12px!important;padding-right:12px!important}
/* Expanded paper: panning and pinch are handled in JS (ecg-measurement.js), so the browser must not claim the gesture */
#shbEcgOriginalRoot#shbEcgOriginalRoot .measurement-paper-immersive .measurement-strip-scroll{touch-action:none!important}

/* Measurement entry: compact rows, one hairline each, a line telling what to do */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.measurement-calculation-panel,.measurement-calculation-fields){height:auto!important;min-height:0!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-calculation-fields{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-auto-rows:min-content!important;align-content:start!important;gap:0!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-calculation-fields::before{content:"Enter the small squares you counted. The duration is calculated for you below.";grid-column:1/-1;padding:0 0 12px;color:var(--shb-muted,#b8ccdf);font-size:14px;line-height:1.5}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-entry-row{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(120px,40%)!important;align-items:center!important;align-content:center!important;gap:10px!important;height:auto!important;min-height:0!important;padding:12px 0!important;margin:0!important;border:0!important;border-bottom:1px solid var(--shb-line,rgba(129,165,200,.22))!important;border-radius:0!important;background:none!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-entry-row>:empty{display:none!important}
/* Calculated result: label + formula on the left, big value on the right */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-derived-output.has-derived-value{display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;align-items:baseline;padding:14px 0!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-derived-output.has-derived-value>:nth-child(1){grid-column:1;grid-row:1;font-size:14px;color:var(--shb-muted,#b8ccdf)}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-derived-output.has-derived-value>:nth-child(2){grid-column:2;grid-row:1/3;font-size:26px;font-weight:700;text-align:right;white-space:nowrap;color:var(--shb-text-strong,#f4f8fc)}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-derived-output.has-derived-value>:nth-child(3){grid-column:1;grid-row:2;font-size:14px;color:var(--shb-muted,#b8ccdf)}
/* No stacked or empty hairlines */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main :is(.measurement-result,.measurement-derived-output,.measurement-measurement-summary):empty{display:none!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-derived-output:has(+ .measurement-result){border-bottom:0!important}

/* Thorax labels now sit on the model (scene.js labelsOnModel): compact pills, no inner dot */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main #ecg-thorax-points .body-marker{display:inline-flex!important;align-items:center;justify-content:center;padding:3px 2px!important;text-align:center}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main #ecg-thorax-points .body-marker::before{display:none!important}

/* Expanded paper: dark surround (light header text was invisible on the white card); only the paper itself stays light */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-strip-card.measurement-paper-immersive{background:var(--shb-page,#0a1626)!important}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-paper-immersive :is(.measurement-strip-note,.measurement-strip-note *){background:transparent!important;color:var(--shb-muted,#c3d8ec)!important}

/* Question labels in the ECG Changes teaching template: white, strong, and shared by every selected pattern. */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-change-explanation>h3,
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-change-quiz>h3{
  color:#fff!important;font-size:18px!important;font-weight:800!important;line-height:1.35!important;
}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-change-detail>strong{
  display:block!important;margin:0 0 7px!important;color:#fff!important;
  font-size:14px!important;font-weight:800!important;line-height:1.4!important;letter-spacing:.035em!important;
}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main #ecg-change-question{
  color:#fff!important;font-size:16px!important;font-weight:750!important;line-height:1.5!important;
}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .ecg-change-answer{color:#fff!important;font-weight:650!important}

/* Keep the ECG paper heading and its descriptor compact; neither line expands to a 150px flex basis. */
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-card-head .measurement-paper-heading{
  display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:2px!important;min-width:0!important;
}
#shbEcgOriginalRoot#shbEcgOriginalRoot .ecg-main .measurement-card-head .measurement-paper-heading>:is(strong,span){
  flex:0 0 auto!important;min-width:0!important;margin:0!important;
}

`;

export function applyShbaceEcgUi() {
  let css = '';
  for (const sheet of document.styleSheets) {
    if (!/js\/ecg\/shbace-ecg-/.test(sheet.href || '')) continue;
    try { css += walk(sheet.cssRules); } catch (error) { console.warn('ECG style pass skipped', error); }
  }
  let style = document.getElementById('shb-ecg-ui');
  if (!style) { style = document.createElement('style'); style.id = 'shb-ecg-ui'; document.head.appendChild(style); }
  style.textContent = css + FIXED + POLISH + OVERRIDES + NOFRAME;
}
applyShbaceEcgUi();

// Page tidy-up once the ECG template is in the DOM.
function tidy() {
  const root = document.querySelector(ROOT);
  if (!root || root.dataset.shbTidy) return;
  root.dataset.shbTidy = '1';
  // Repair text that was saved with the wrong encoding.
  const fix = node => { if (/أ—|âœ“/.test(node.nodeValue)) node.nodeValue = node.nodeValue.replace(/أ—/g, '×').replace(/âœ“/g, '✓'); };
  const sweep = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) fix(w.currentNode); };
  sweep(root);
  new MutationObserver(list => list.forEach(m => { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(n => n.nodeType === 3 ? fix(n) : sweep(n)); })).observe(root, { subtree: true, childList: true, characterData: true });
  const primer = root.querySelector('.cell-ap-primer');
  if (primer) {
    const box = document.createElement('details'); box.className = 'shb-intro';
    box.innerHTML = '<summary>How does the heart’s electrical activity become one ECG trace?</summary>';
    primer.before(box); box.append(primer);
  }
  // Keep the model licence credit, in one small line under the heart.
  root.querySelector('.heart-stage')?.insertAdjacentHTML('beforeend', '<small class="shb-credit">3D: BodyParts3D © DBCLS · CC BY-SA 2.1 JP</small>');
  const heart = root.querySelector('#ecg-heart'), list = root.querySelector('#phase-list');
  if (heart && list) {
    const slot = document.createElement('div'); heart.before(slot);
    let mini = false;
    const place = () => {
      const r = list.getBoundingClientRect();
      const want = list.offsetParent !== null && slot.getBoundingClientRect().top < 0 && r.top < innerHeight * 0.7 && r.bottom > 200;
      if (want === mini) return;
      slot.style.height = want ? heart.offsetHeight + 'px' : '';
      heart.classList.toggle('shb-mini', mini = want);
      dispatchEvent(new Event('resize'));
    };
    document.addEventListener('scroll', place, { capture: true, passive: true });
    document.addEventListener('click', () => setTimeout(place, 400), true);
  }
}
// A theme switch re-renders the page and used to show the section list on top of the open section.
function keepOneView() {
  const home = document.getElementById('shbEcgHome');
  const open = ['shbEcgCategoryDetail', 'shbEcgInterpretationList'].some(id => document.getElementById(id)?.hidden === false);
  if (home && open && !home.hidden) home.hidden = true;
}
new MutationObserver(() => { tidy(); keepOneView(); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
const themeHost=document.querySelector('.phone')||document.body;
new MutationObserver(()=>requestAnimationFrame(()=>window.dispatchEvent(new Event('resize'))))
  .observe(themeHost,{attributes:true,attributeFilter:['class']});
if(window.visualViewport){
  const baseHeight=window.innerHeight;
  const syncKeyboard=()=>document.body.classList.toggle('shb-ecg-kbd-open',window.visualViewport.height<baseHeight-140);
  window.visualViewport.addEventListener('resize',syncKeyboard);
  window.visualViewport.addEventListener('scroll',syncKeyboard);
}
document.addEventListener('focusin',event=>{
  if(event.target.closest?.('#shbEcgOriginalRoot input[type="search"],#shbEcgOriginalRoot [role="search"] input'))document.body.classList.add('shb-ecg-kbd-open');
});
document.addEventListener('focusout',event=>{
  if(event.target.matches?.('#shbEcgOriginalRoot input[type="search"],#shbEcgOriginalRoot [role="search"] input'))
    setTimeout(()=>{if(!document.activeElement?.matches?.('#shbEcgOriginalRoot input[type="search"],#shbEcgOriginalRoot [role="search"] input'))document.body.classList.remove('shb-ecg-kbd-open');},120);
});
