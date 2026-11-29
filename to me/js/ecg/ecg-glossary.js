import { ECG_GLOSSARY_GROUPS } from './ecg-glossary-data.js?v=learning-structure-3';
import {contentTierOf,isContentVisible} from './ecg-content-scope.js?v=unified-content-scope-1';

const $ = (selector, root=document) => root.querySelector(selector);

function addLearningSection(parent, section) {
  if (!section.content) return;
  const field = document.createElement('section');
  field.className = 'glossary-field glossary-field-' + section.kind;
  const heading = document.createElement('h4');
  heading.textContent = section.label;
  const paragraph = document.createElement('p');
  paragraph.textContent = section.content;
  field.append(heading, paragraph);
  parent.append(field);
}

function renderTerm(item) {
  const details = document.createElement('details');
  details.className = 'glossary-term';
  details.dataset.contentTier = contentTierOf(item, 'supplementary');

  const summary = document.createElement('summary');
  const title = document.createElement('span');
  title.className = 'glossary-term-title';
  title.textContent = item.term;
  const chevron = document.createElement('span');
  chevron.className = 'glossary-term-chevron';
  chevron.setAttribute('aria-hidden', 'true');
  chevron.textContent = '⌄';
  summary.append(title, chevron);

  const body = document.createElement('div');
  body.className = 'glossary-term-body';

  if (!Array.isArray(item.learningSections) || item.learningSections.length < 3) {
    throw new Error('Learning sections are incomplete for: ' + item.term);
  }
  item.learningSections.forEach(section => addLearningSection(body, section));

  if (item.pediatric && !item.learningSections.some(section => section.label === 'Pediatric Note')) {
    addLearningSection(body, {
      label: 'Pediatric Note',
      content: item.pediatric,
      kind: 'pediatric'
    });
  }

  if (item.source) {
    const sourceDetails = document.createElement('details');
    sourceDetails.className = 'glossary-source-details';
    const sourceSummary = document.createElement('summary');
    sourceSummary.textContent = 'Source & references';
    const source = document.createElement('p');
    source.className = 'glossary-source';
    source.textContent = item.source;
    sourceDetails.append(sourceSummary, source);
    body.append(sourceDetails);
  }

  details.append(summary, body);
  return details;
}

function renderGroup(group, index) {
  const section = document.createElement('details');
  section.className = 'glossary-section';
  section.id = 'glossary-' + group.id;
  section.open = false;

  section.dataset.defaultOpen = 'false';

  const summary = document.createElement('summary');
  const number = document.createElement('span');
  number.className = 'glossary-section-number';
  number.textContent = String(index + 1).padStart(2, '0');

  const heading = document.createElement('span');
  heading.className = 'glossary-section-heading';
  const title = document.createElement('strong');
  title.textContent = group.title;
  const subtitle = document.createElement('small');
  subtitle.textContent = group.subtitle;
  heading.append(title, subtitle);

  const count = document.createElement('span');
  count.className = 'glossary-section-count';
  count.textContent = group.terms.length + (group.terms.length === 1 ? ' term' : ' terms');

  const chevron = document.createElement('span');
  chevron.className = 'glossary-section-chevron';
  chevron.setAttribute('aria-hidden', 'true');
  chevron.textContent = '⌄';
  summary.append(number, heading, count, chevron);

  const list = document.createElement('div');
  list.className = 'glossary-terms';
  group.terms.forEach(item => list.append(renderTerm(item)));

  section.append(summary, list);
  return section;
}

export function renderECGGlossary(root, countElement = null) {
  if (!root) throw new Error('ECG Glossary sections container is missing');
  root.replaceChildren();

  const totalTerms = ECG_GLOSSARY_GROUPS.reduce((sum, group) => sum + group.terms.length, 0);
  if (countElement) countElement.textContent = totalTerms + ' terms';
  ECG_GLOSSARY_GROUPS.forEach((group, index) => root.append(renderGroup(group, index)));

  const search = document.querySelector('#knowledge-glossary-search');
  const applyGlossaryFilters = () => {
    const query = search?.value.trim().toLocaleLowerCase() || '';
    const scope = document.documentElement.dataset.ecgScope || 'all';
    let visibleTotal = 0;
    root.querySelectorAll('.glossary-section').forEach(section => {
      let visibleTerms = 0;
      section.querySelectorAll('.glossary-term').forEach(term => {
        const textMatches = !query || term.textContent.toLocaleLowerCase().includes(query);
        const scopeMatches = isContentVisible({ contentTier: term.dataset.contentTier }, scope);
        const matches = textMatches && scopeMatches;
        term.hidden = !matches;
        if (matches) visibleTerms++;
      });
      const count = section.querySelector('.glossary-section-count');
      if (count) count.textContent = visibleTerms + (visibleTerms === 1 ? ' term' : ' terms');
      section.hidden = visibleTerms === 0;
      if (query && visibleTerms) section.open = true;
      else if (!query) section.open = section.dataset.defaultOpen === 'true';
      visibleTotal += visibleTerms;
    });
    if (countElement) countElement.textContent = visibleTotal + ' terms';
  };
  if (search && !search.dataset.glossaryBound) {
    search.dataset.glossaryBound = 'true';
    search.addEventListener('input', applyGlossaryFilters);
  }
  if (root.dataset.scopeBound !== 'true') {
    root.dataset.scopeBound = 'true';
    window.addEventListener('medara:ecg-scope-change', applyGlossaryFilters);
  }
  applyGlossaryFilters();

  return { totalTerms, groups: ECG_GLOSSARY_GROUPS.length };
}

const standaloneRoot = $('#glossary-sections');
if (standaloneRoot) renderECGGlossary(standaloneRoot, $('#glossary-count'));

[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]