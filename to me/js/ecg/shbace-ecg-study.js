/* SHBACE ECG study helpers: progress, resume, focused practice and accessible controls. */
const ROOT = '#shbEcgOriginalRoot';
const READ_KEY = 'shbace.ecg.read.v1';
const LAST_KEY = 'shbace.ecg.last.v1';
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));

function readJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch { return fallback; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function saveLast(tab, lesson) {
  writeJson(LAST_KEY, {tab, lesson});
}
function lessonId(panel, detail, index) {
  const tab = (panel.getAttribute('aria-labelledby') || panel.id || 'section').replace(/^tab-/, '').replace(/^panel-/, '');
  const summary = $('summary', detail);
  const title = $('strong', summary)?.textContent?.trim().replace(/\s+/g, ' ') || summary?.textContent?.trim().replace(/\s+/g, ' ') || 'lesson-' + index;
  return tab + '::' + title.toLowerCase();
}
function panelTab(panel) {
  return (panel.getAttribute('aria-labelledby') || panel.id || '').replace(/^tab-/, '').replace(/^panel-/, '');
}
function makeProgress(panel, details, read) {
  let box = $('.shb-study-progress', panel);
  if (!box) {
    box = document.createElement('div');
    box.className = 'shb-study-progress';
    box.setAttribute('aria-label', 'Section reading progress');
    const progress = document.createElement('progress');
    progress.max = Math.max(1, details.length);
    const label = document.createElement('span');
    box.append(progress, label);
    panel.prepend(box);
  }
  let nav = $('.shb-study-jumps', panel);
  if (nav && Number(nav.dataset.count) !== details.length) { nav.remove(); nav = null; }
  if (!nav) {
    nav = document.createElement('nav');
    nav.className = 'shb-study-jumps';
    nav.setAttribute('aria-label', 'Jump to a lesson');
    const buttons = details.map((detail, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.lessonJump = lessonId(panel, detail, i);
      const summary = $('summary', detail);
      button.textContent = $('strong', summary)?.textContent?.trim().replace(/\s+/g, ' ') || summary?.textContent?.trim().replace(/\s+/g, ' ') || 'Lesson ' + (i + 1);
      button.addEventListener('click', () => {
        saveLast(panelTab(panel), button.dataset.lessonJump);
        detail.open = true;
        detail.scrollIntoView({block:'start', behavior:'smooth'});
      });
      return button;
    });
    nav.append(...buttons);
    nav.dataset.count = String(details.length);
    box.after(nav);
  }
  const count = details.filter((detail, i) => read.has(lessonId(panel, detail, i))).length;
  const progress = $('progress', box);
  const label = $('span', box);
  progress.max = Math.max(1, details.length);
  progress.value = count;
  const labelText = count + ' of ' + details.length + ' lessons read';
  if (label.textContent !== labelText) label.textContent = labelText;
}
function addReadControls(panel, details, read) {
  details.forEach((detail, index) => {
    const id = lessonId(panel, detail, index);
    detail.dataset.shbStudyId = id;
    if (!detail.dataset.shbStudyPrepared) {
      detail.removeAttribute('open');
      const row = document.createElement('div');
      row.className = 'shb-study-read-row';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'shb-study-read';
      button.dataset.studyRead = id;
      row.append(button);
      detail.append(row);
      detail.dataset.shbStudyPrepared = '1';
      $('summary', detail)?.addEventListener('click', () => saveLast(panelTab(panel), id));
    }
    const button = $('[data-study-read="' + CSS.escape(id) + '"]', detail);
    if (button) {
      const done = read.has(id);
      button.setAttribute('aria-pressed', String(done));
      const buttonText = done ? 'Read · mark again' : 'Mark as read';
      if (button.textContent !== buttonText) button.textContent = buttonText;
      button.onclick = () => {
        if (read.has(id)) read.delete(id); else read.add(id);
        writeJson(READ_KEY, Array.from(read));
        saveLast(panelTab(panel), id);
        button.setAttribute('aria-pressed', String(read.has(id)));
        const updatedText = read.has(id) ? 'Read · mark again' : 'Mark as read';
        if (button.textContent !== updatedText) button.textContent = updatedText;
        makeProgress(panel, details, read);
      };
    }
  });
}
function foldSources(root) {
  const selector = '.cell-ap-sources,.ped-source-footer,.pedi-source-footer,.ped-study-source,.learning-references';
  $$(selector, root).forEach(source => {
    if (source.closest('details')) return;
    const details = document.createElement('details');
    details.className = 'shb-study-sources';
    const summary = document.createElement('summary');
    summary.textContent = 'References';
    source.before(details);
    details.append(summary, source);
  });
}
function mountHeartPractice(root) {
  const stage = $('.heart-stage', root);
  if (!stage || stage.dataset.shbStudyHeart) return;
  stage.dataset.shbStudyHeart = '1';
  const header = $('.stage-top', stage);
  if (!header) return;
  const tools = document.createElement('div');
  tools.className = 'shb-heart-tools';
  const quiz = document.createElement('button');
  quiz.type = 'button';
  quiz.className = 'shb-heart-quiz';
  quiz.textContent = 'Find the AV node';
  const expand = document.createElement('button');
  expand.type = 'button';
  expand.className = 'shb-heart-expand';
  expand.textContent = 'Full screen';
  expand.setAttribute('aria-pressed', 'false');
  const status = document.createElement('span');
  status.className = 'shb-heart-quiz-status';
  status.setAttribute('aria-live', 'polite');
  tools.append(quiz, expand, status);
  header.append(tools);
  let active = false;
  quiz.addEventListener('click', () => {
    active = true;
    status.textContent = 'Tap the AV node label on the heart.';
    quiz.textContent = 'Quiz active';
  });
  stage.addEventListener('click', event => {
    const node = event.target.closest('.heart-node');
    if (!active || !node) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const label = ((node.getAttribute('aria-label') || '') + ' ' + node.textContent).toLowerCase();
    if (label.includes('av node') || label.includes('av nodal')) {
      active = false;
      status.textContent = 'Correct — the AV node delays conduction before the ventricles activate.';
      quiz.textContent = 'Try again';
    } else {
      status.textContent = 'Not that structure. Try another labelled node.';
    }
  }, true);
  const setFullscreen = on => {
    stage.classList.toggle('shb-heart-fullscreen', on);
    document.body.classList.toggle('shb-heart-fullscreen-open', on);
    expand.setAttribute('aria-pressed', String(on));
    expand.textContent = on ? 'Exit full screen' : 'Full screen';
    if (on) stage.scrollTop = 0;
  };
  expand.addEventListener('click', () => setFullscreen(!stage.classList.contains('shb-heart-fullscreen')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && stage.classList.contains('shb-heart-fullscreen')) setFullscreen(false);
  });
}
function mountElectrodeGame(root) {
  const view = $('#ecg-thorax-view', root);
  if (!view || $('.shb-electrode-game', root)) return;
  const host = view.closest('.ecg-thorax-viewport') || view;
  const game = document.createElement('details');
  game.className = 'shb-electrode-game';
  game.innerHTML = '<summary>Practice chest electrode placement</summary><div class="shb-electrode-game-body"><p>Drag each label to its matching position, or tap a label and then a position.</p><div class="shb-electrode-board" role="group" aria-label="Schematic chest electrode placement"><div class="shb-electrode-torso" aria-hidden="true"></div><span class="shb-electrode-sternum" aria-hidden="true"></span><button type="button" class="shb-electrode-target" data-target="v1" aria-label="Right sternal border">?</button><button type="button" class="shb-electrode-target" data-target="v2" aria-label="Left sternal border">?</button><button type="button" class="shb-electrode-target" data-target="v3" aria-label="Between V2 and V4">?</button><button type="button" class="shb-electrode-target" data-target="v4" aria-label="Left midclavicular line">?</button><button type="button" class="shb-electrode-target" data-target="v5" aria-label="Left anterior axillary line">?</button><button type="button" class="shb-electrode-target" data-target="v6" aria-label="Left midaxillary line">?</button></div><div class="shb-electrode-lines" aria-label="V4, V5 and V6 reference lines"><span>V4<b>MCL</b></span><span>V5<b>AAL</b></span><span>V6<b>MAL</b></span></div><div class="shb-electrode-chips" role="group" aria-label="Chest lead labels"></div><p class="shb-electrode-status" role="status" aria-live="polite">0 of 6 placed</p><button type="button" class="shb-electrode-reset">Restart</button><p class="shb-compare-note">V1–V2 sit beside the sternum; V3 lies between V2 and V4; V4–V6 follow the same horizontal level.</p><details class="shb-electrode-reference"><summary>Placement landmarks</summary><ol><li>V1: fourth intercostal space, right sternal border.</li><li>V2: fourth intercostal space, left sternal border.</li><li>V3: midway between V2 and V4.</li><li>V4: fifth intercostal space, left midclavicular line.</li><li>V5: left anterior axillary line, level with V4.</li><li>V6: left midaxillary line, level with V4.</li></ol></details></div>';
  host.after(game);
  const chips = $('.shb-electrode-chips', game);
  const targets = $$('.shb-electrode-target', game);
  const status = $('.shb-electrode-status', game);
  const placed = new Set();
  let selected = '';
  ['v1','v2','v3','v4','v5','v6'].forEach(code => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'shb-electrode-chip';
    chip.draggable = true;
    chip.dataset.code = code;
    chip.textContent = code.toUpperCase();
    chip.setAttribute('aria-pressed', 'false');
    chips.append(chip);
  });
  const update = message => {
    status.textContent = message || placed.size + ' of 6 placed';
    targets.forEach(target => {
      const code = target.dataset.target;
      target.textContent = placed.has(code) ? code.toUpperCase() : '?';
      target.classList.toggle('is-correct', placed.has(code));
      target.disabled = placed.has(code);
    });
    chips.querySelectorAll('.shb-electrode-chip').forEach(chip => {
      const done = placed.has(chip.dataset.code);
      chip.disabled = done;
      chip.setAttribute('aria-pressed', String(!done && selected === chip.dataset.code));
    });
    if (placed.size === 6) status.textContent = 'All six chest leads are in the correct positions.';
  };
  const place = (code, target) => {
    if (!code || placed.has(target.dataset.target)) return;
    if (code === target.dataset.target) {
      placed.add(code);
      selected = '';
      update();
    } else update('Not quite. Review the landmark and try another position.');
  };
  game.addEventListener('click', event => {
    const chip = event.target.closest('.shb-electrode-chip');
    if (chip && !chip.disabled) { selected = chip.dataset.code; update(); return; }
    const target = event.target.closest('.shb-electrode-target');
    if (target && selected) place(selected, target);
    if (event.target.closest('.shb-electrode-reset')) { placed.clear(); selected = ''; update('0 of 6 placed'); }
  });
  game.addEventListener('dragstart', event => {
    const chip = event.target.closest('.shb-electrode-chip');
    if (!chip || chip.disabled) return;
    event.dataTransfer.setData('text/plain', chip.dataset.code);
  });
  targets.forEach(target => {
    target.addEventListener('dragover', event => event.preventDefault());
    target.addEventListener('drop', event => { event.preventDefault(); place(event.dataTransfer.getData('text/plain'), target); });
  });
  update();
}
function mountTraceComparison(root) {
  const paper = $('.measurement-strip-card', root);
  if (!paper || $('.shb-compare-traces', root)) return;
  const compare = document.createElement('details');
  compare.className = 'shb-compare-traces';
  compare.innerHTML = '<summary>Compare ECG patterns</summary><div class="shb-compare-row"><span class="shb-compare-label">Reference</span><svg viewBox="0 0 720 140" role="img" aria-label="Reference teaching waveform"><defs><pattern id="shb-grid-a" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#e4aeb4" stroke-width=".65"/></pattern><pattern id="shb-grid-b" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#shb-grid-a)"/><path d="M50 0H0V50" fill="none" stroke="#cf8490" stroke-width="1"/></pattern></defs><rect width="720" height="140" fill="#fffaf7"/><rect width="720" height="140" fill="url(#shb-grid-b)"/><path d="M12 75h76l7-4 8 4h36l6-9 6 9h6l5-51 7 68 8-17h37l8-4 10 4h33l6-10 7 10h6l5-51 7 69 8-18h41l8-4 10 4h28l7-9 7 9h6l5-50 7 68 8-18h48l8-5 9 5h34l7-10 7 10h6l6-49 7 66 8-17h71" fill="none" stroke="#147e92" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg></div><div class="shb-compare-row"><span class="shb-compare-label">ST segment shifted</span><svg viewBox="0 0 720 140" role="img" aria-label="Synthetic teaching waveform with an elevated ST segment"><defs><pattern id="shb-grid-c" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#e4aeb4" stroke-width=".65"/></pattern><pattern id="shb-grid-d" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#shb-grid-c)"/><path d="M50 0H0V50" fill="none" stroke="#cf8490" stroke-width="1"/></pattern></defs><rect width="720" height="140" fill="#fffaf7"/><rect width="720" height="140" fill="url(#shb-grid-d)"/><rect x="140" y="58" width="55" height="18" fill="#f0b84b" opacity=".22"/><path d="M12 75h76l7-4 8 4h36l6-9 6 9h6l5-51 7 64 8-25h37l8-4 10 4h33l6-10 7 10h6l5-51 7 63 8-25h41l8-4 10 4h28l7-9 7 9h6l5-50 7 62 8-25h48l8-5 9 5h34l7-10 7 10h6l6-49 7 60 8-24h71" fill="none" stroke="#147e92" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg></div><p class="shb-compare-note">A visual comparison of synthetic teaching examples; use the measurement tools on the full tracing.</p>';
  paper.after(compare);
}
function prepare(root) {
  const read = new Set(readJson(READ_KEY, []));
  $$('.cell-ap-module', root).forEach(detail => {
    const panel = detail.closest('[role="tabpanel"]') || detail.parentElement;
    if (!detail.dataset.shbStudyId) detail.dataset.shbStudyId = lessonId(panel, detail, 0);
  });
  $$('#shbEcgOriginalRoot [role="tabpanel"]', document).forEach(panel => {
    const details = $$('.cell-ap-module', panel);
    if (!details.length) return;
    addReadControls(panel, details, read);
    makeProgress(panel, details, read);
  });
  foldSources(root);
  mountHeartPractice(root);
  mountElectrodeGame(root);
  mountTraceComparison(root);
}
function resumeStudy() {
  const root = $(ROOT);
  const last = readJson(LAST_KEY, null);
  if (!root || !last) return;
  const tab = $('[data-tab="' + CSS.escape(last.tab) + '"]', root);
  if (tab) tab.click();
  requestAnimationFrame(() => {
    const detail = $$('details.cell-ap-module', root).find(item => item.dataset.shbStudyId === last.lesson);
    if (detail) {
      detail.open = true;
      detail.scrollIntoView({block:'start', behavior:'smooth'});
    }
  });
}
window.__shbEcgResumeStudy = resumeStudy;
const root = $(ROOT);
if (root) prepare(root);
export {resumeStudy};
