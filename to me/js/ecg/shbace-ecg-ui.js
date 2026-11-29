// SHBACE readability layer: remaps leftover cream/maroon styles, enlarges tiny text, stacks columns on phones.
const ROOT = '#shbEcgOriginalRoot';
// Clinical trace paper and drawings keep their own colours.
const KEEP = /svg|canvas|\bpath\b|\brect\b|circle|polyline|\bline\b|\btext\b|trace(?!-note)|tracing|waveform|strip(?!-note)|paper(?!-(heading|expand|reset|guide))|ecg-ruler|stage|marker|electrode(?!-detail)|legend|swatch|-dot\b/i;
const rgb = v => { const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(v || ''); return m && { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] }; };
const lum = c => (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
const reddish = c => c.r > c.g * 1.35 && c.r > c.b * 1.1;

function remap(rule) {
  const s = rule.style, out = [];
  const fg = rgb(s.color);
  if (fg && lum(fg) < 0.6) out.push('color:' + (reddish(fg) ? '#8fd3ff' : lum(fg) < 0.22 ? '#eef6ff' : '#c3d8ec'));
  const bg = s.backgroundColor + ' ' + s.backgroundImage + ' ' + s.background;
  const colours = (bg.match(/rgba?\([^)]*\)/g) || []).map(rgb).filter(c => c && c.a > 0.4);
  if (colours.some(c => lum(c) > 0.7)) out.push('background:#102a44');
  else if (colours.some(c => reddish(c) && lum(c) < 0.45)) out.push('background:#1668b8');
  const edge = rgb(s.borderTopColor || s.borderBottomColor || s.borderLeftColor);
  if (edge && edge.a > 0.4 && (lum(edge) > 0.55 || reddish(edge))) out.push('border-color:rgba(95,165,214,.34)');
  const size = /^([\d.]+)px$/.exec(s.fontSize);
  if (size && +size[1] < 14) out.push('font-size:' + (+size[1] < 10.5 ? 12.5 : +size[1] < 12 ? 13.5 : 14.5) + 'px');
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
${ROOT}{font-size:15px;line-height:1.55;background:transparent!important}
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
${ROOT} .measurement-strip-card{background:#0c2035!important}
${ROOT} .measurement-strip-note,${ROOT} .measurement-strip-note *{background:#0c2035!important;color:#c3d8ec!important}
${ROOT} .measurement-card-head :is(span,strong){font-size:13px!important}
${ROOT} :is(.pedi-card,.pedi-card-featured,.pedi-diagnosis-card,.pedi-report-details,.pedi-field,.pedi-check) :is(b,span:not(.pedi-overline):not([class*=badge])){color:#d6e8fa!important}
${ROOT} .pedi-card-featured{background:#102a44!important}
${ROOT} .ecg-paper-meta p{background:#102a44!important;color:#c3d8ec!important}
${ROOT} .pedi-reference-strip :is(b,span){color:#d6e8fa!important}
/* Expanded ECG paper: fill the screen sideways. */
${ROOT} .measurement-strip-card.measurement-paper-immersive{margin:0!important;border:0!important;max-width:none!important;max-height:none!important;color:#fff!important;background:#081727!important;padding:8px 10px!important}
${ROOT} .measurement-paper-immersive :is(.measurement-card-head *:not(button),.measurement-strip-note,.measurement-strip-note *){color:#fff!important;background:transparent!important}
${ROOT} .measurement-strip-card.measurement-paper-immersive.measurement-paper-rotated-landscape{inset:0 auto auto 100vw!important;width:100dvh!important;height:100vw!important;transform-origin:left top!important;transform:rotate(90deg)!important}
${ROOT} .measurement-paper-immersive .measurement-strip-scroll{flex:1 1 0!important;min-height:0!important;overflow:auto!important;background:#fffaf8!important;display:block!important;touch-action:pan-x pan-y pinch-zoom!important}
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
.phone.light ${ROOT} :is(div,section,article,aside,details,header,footer,fieldset,label,ul,ol,table,tr,td,th):not(.heart-stage,.heart-stage *,.rhythm-heart-wrap *,.measurement-strip-scroll,.measurement-strip-scroll *){background:transparent!important;border-color:#dbe3ec!important;box-shadow:none!important}
.phone.light ${ROOT} :is(.ecg-foundation-card,.ecg-explanation,.ecg-controls,.sequence-panel,.cell-ap-module,.cell-ap-primer,.cell-ap-card,.pedi-card,.glossary-section,.ecg-course-map,.measurement-task-card,.measurement-challenge-selector,.rhythm-library-detail,.ecx-case-display,.hv-study-card,.ped-case-item,.ecg-lead-detail){background:#fff!important;border:1px solid #dbe3ec!important}
.phone.light ${ROOT} :is(h1,h2,h3,h4,h5,p,li,span,small,strong,b,label,summary,td,th,dt,dd,em):not(.heart-stage *,.measurement-strip-scroll *,button *,.shb-intro>summary){color:#1d2b3a!important}
.phone.light ${ROOT} a{color:#0b5cad!important}
.phone.light ${ROOT} :is(button,[role=tab],.shb-intro>summary):not(.heart-stage *){background:#1565c0!important;color:#fff!important;border:1px solid #1565c0!important}
.phone.light ${ROOT} :is(button,[role=tab]):not(.heart-stage *) *{color:#fff!important}
.phone.light ${ROOT} :is(button[aria-pressed=true],button[aria-selected=true],button.active):not(.heart-stage *){background:#0a3d73!important;box-shadow:0 0 0 3px #8cc4f5!important}
.phone.light ${ROOT} :is(input,select,textarea){background:#fff!important;color:#1d2b3a!important;border:1px solid #9fb3c8!important}
.phone.light ${ROOT} .heart-stage{background:#0d2035!important}
.phone.light ${ROOT} .heart-stage :is(span,p,b,small,label){color:#e7f2ff!important}
.phone.light .shb-ecg-library :is(.shb-ecg-category,.shb-ecg-subcategory){background:#fff!important;border:1px solid #cfdbe8!important;box-shadow:0 3px 10px rgba(20,50,90,.08)!important}
.phone.light .shb-ecg-library :is(.shb-ecg-category b,.shb-ecg-subcategory b,h1,h2){color:#14273c!important}
.phone.light .shb-ecg-library :is(small,.shb-ecg-home-intro,.shb-ecg-view-heading p){color:#4a5d72!important}
.phone.light .shb-ecg-library :is(.shb-ecg-number,.shb-ecg-package-chip){color:#0b5cad!important}
`;

// Size the expanded trace: long strips fill the height and scroll sideways; 12-lead pages fill the width.
function fitPaper(card) {
  const svg = card.querySelector('#measurement-svg'), box = card.querySelector('.measurement-strip-scroll');
  const vb = svg && svg.viewBox.baseVal;
  if (!vb || !vb.height || !box.clientHeight) return;
  const ratio = vb.width / vb.height;
  if (ratio <= 2) card.classList.remove('measurement-paper-rotated-landscape');
  const width = ratio > 2 ? Math.max(box.clientWidth, (box.clientHeight - 4) * ratio * 0.9) : box.clientWidth * 1.8;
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

export function applyShbaceEcgUi() {
  let css = '';
  for (const sheet of document.styleSheets) {
    if (!/js\/ecg\/shbace-ecg-/.test(sheet.href || '')) continue;
    try { css += walk(sheet.cssRules); } catch (error) { console.warn('ECG style pass skipped', error); }
  }
  let style = document.getElementById('shb-ecg-ui');
  if (!style) { style = document.createElement('style'); style.id = 'shb-ecg-ui'; document.head.appendChild(style); }
  style.textContent = css + FIXED;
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
