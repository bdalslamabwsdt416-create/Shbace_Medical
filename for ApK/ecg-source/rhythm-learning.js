import {
  RHYTHM_INTERPRETATIONS,
  MECHANISM_INTERPRETATIONS,
  COLLEGE_RHYTHM_CASES,
  COLLEGE_ECG_DRILLS,
  PEDIATRIC_ECG_ADDITIONS
} from './rhythm-content.js?v=college-ecg-drills-1';
import {RHYTHMS} from './rhythm-model.js?v=ecg-audit-rhythms-3';
import {isContentVisible} from './ecg-content-scope.js?v=unified-content-scope-1';

const el=(tag,cls,text)=>{
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!==undefined)node.textContent=text;
  return node;
};

const SOURCE_LINES={
 sinus:"Source: ECG 5th Year 2026 · pp.36, 54; Ali Bel Kheir · p.3; Jaaki · p.4",
 "sinus-tachy":"Source: ECG 5th Year 2026 · p.54; Ali Bel Kheir · p.4; Ola Doggah · p.6",
 "sinus-brady":"Source: ECG 5th Year 2026 · p.54; Ali Bel Kheir · p.4; Ola Doggah · p.9",
 "sinus-arrhythmia":"Source: ECG 5th Year 2026 · p.55",
 svt:"Source: ECG 5th Year 2026 · p.69; Ali Bel Kheir · p.5; Jaaki · p.5; Ola Doggah · p.6",
 "atrial-tachycardia":"Source: ECG Facts Made Incredibly Quick · arrhythmia section (general supplementary reference)",
 pac:"Source: ECG 5th Year 2026 · p.70; Ali Bel Kheir · p.5",
 pvc:"Source: ECG 5th Year 2026 · p.71; Ali Bel Kheir · p.5",
 flutter:"Source: ECG 5th Year 2026 · p.73; Ali Bel Kheir · p.5; Jaaki · p.8; Ola Doggah · p.8",
 af:"Source: ECG 5th Year 2026 · p.73; Ali Bel Kheir · p.5; Jaaki · p.8; Ola Doggah · p.7",
 vt:"Source: ECG 5th Year 2026 · p.74; Ali Bel Kheir · p.5; Jaaki · pp.7–8; Ola Doggah · p.8",
 torsades:"Source: ECG 5th Year 2026 · p.64; Jaaki · p.8",
 vf:"Source: Ali Bel Kheir · p.5; Jaaki · p.7",
 av1:"Source: ECG 5th Year 2026 · p.76; Ali Bel Kheir · p.7; Ola Doggah · p.9",
 mobitz1:"Source: ECG 5th Year 2026 · p.77; Ali Bel Kheir · pp.6–7; Ola Doggah · p.10",
 mobitz2:"Source: ECG 5th Year 2026 · p.77; Ali Bel Kheir · p.7; Ola Doggah · p.10",
 av3:"Source: ECG 5th Year 2026 · p.78; Ali Bel Kheir · p.7; Ola Doggah · p.10",
 rbbb:"Source: ECG 5th Year 2026 · p.79; Ali Bel Kheir · p.7",
 lbbb:"Source: ECG 5th Year 2026 · p.79; Ali Bel Kheir · p.7",
 wpw:"Source: ECG 5th Year 2026 · pp.59–62; Ali Bel Kheir · p.7; Jaaki · p.5; Ola Doggah · p.7",
 avnrt:"Source: Jaaki · p.5; ECG Facts Made Incredibly Quick · supplementary mechanism explanation",
 avrt:"Source: Ali Bel Kheir · p.7; Jaaki · p.5; Ola Doggah · p.7"
};

const MODEL_BY_TOPIC={
 sinus:'sinus',
 'sinus-tachy':'sinus-tachy',
 'sinus-brady':'sinus-brady',
 'sinus-arrhythmia':'sinus-arrhythmia','sinus-arrest':'sinus-arrest',junctional:'junctional',mat:'mat',
 svt:'avnrt',
 'atrial-tachycardia':'atrial-tachycardia',
 pac:'pac',pvc:'pvc',flutter:'flutter',af:'af',
 vt:'vt',torsades:'torsades',vf:'vf',
 av1:'av1',mobitz1:'mobitz1',mobitz2:'mobitz2',av3:'av3',
 rbbb:'rbbb',lbbb:'lbbb',wpw:'wpw'
};

const GROUPS=[
 {title:'Sinus rhythms & sinus-node disorders',ids:['sinus','sinus-tachy','sinus-brady','sinus-arrhythmia','sinus-arrest']},
 {title:'Junctional rhythms',ids:['junctional']},
 {title:'Supraventricular arrhythmias',ids:['svt','atrial-tachycardia','mat','pac','flutter','af']},
 {title:'Ventricular arrhythmias',ids:['pvc','vt','torsades','vf']},
 {title:'Conduction disorders - AV block',ids:['av1','mobitz1','mobitz2','av3']},
 {title:'Conduction disorders - bundle branches',ids:['rbbb','lbbb']},
 {title:'Pre-excitation patterns (not a rhythm category)',ids:['wpw']},
 {title:'Structural / ventricular voltage patterns',ids:['vh']}
];

export function initRhythmLearning({onOpenMechanism=()=>{}}={}){
 const root=document.querySelector('#panel-rhythms');
 if(!root||root.dataset.learningReady==='true')return {setMode:()=>{}};
 root.dataset.learningReady='true';

 // One rhythm/ECG workspace is mounted inside the selected topic, not above the library.

 const rhythmLayout=root.querySelector('.rhythm-layout');
 const footnote=root.querySelector('.rhythm-footnote');
 const pediatricContext=root.querySelector('#pediatric-rhythm-context');
 if(!rhythmLayout)throw new Error('Rhythm heart/ECG workspace is missing');

 const integrated=el('section','rhythm-study-panel rhythm-study-integrated');
 integrated.id='rhythm-study-integrated';integrated.setAttribute('role','tabpanel');integrated.setAttribute('aria-labelledby','interpretation-tab-rhythm');
 const cases=el('section','rhythm-study-panel rhythm-study-cases');
 cases.id='rhythm-study-cases';cases.setAttribute('role','tabpanel');cases.setAttribute('aria-labelledby','interpretation-tab-cases');cases.hidden=true;
 root.insertBefore(integrated,rhythmLayout);
 root.append(cases);

 const heading=el('div','rhythm-learning-heading');
 heading.append(
  el('p','rhythm-eyebrow','ECG INTERPRETATION / RHYTHM LIBRARY'),
  el('h2','','Rhythm & Conduction Learning'),
  el('p','','Explore rhythm and conduction disorders in adults and children. Select a topic to control the 3D heart and its synchronised Lead II trace. Waveform changes are covered separately in ECG Changes.')
 );
 const layout=el('div','rhythm-library-layout');
 const list=el('div','rhythm-library-list');list.id='rhythm-library-list';list.setAttribute('role','listbox');list.setAttribute('aria-label','Rhythm and conduction topics');
 const detail=el('article','rhythm-library-detail');detail.id='rhythm-library-detail';detail.setAttribute('aria-live','polite');
 layout.append(list,detail);
 integrated.append(heading,layout);

 const mainIds=Object.values(GROUPS).flatMap(group=>group.ids);
 const mainRecords=RHYTHM_INTERPRETATIONS.filter(record=>mainIds.includes(record.id));
 const extras=PEDIATRIC_ECG_ADDITIONS.filter(record=>['sinus-arrhythmia','atrial-tachycardia'].includes(record.id));
 const recordsById=new Map([...mainRecords,...extras].map(record=>[record.id,record]));
 const records=mainIds.map(id=>recordsById.get(id)).filter(Boolean);
 let selected='sinus',preferredSelection='sinus';

 function sourceOf(record){return record.sourceLine||SOURCE_LINES[record.id]||'Source: See the pediatric ECG reference register.';}
 let contentScope=document.documentElement.dataset.ecgScope||'all';
 function isVisibleInScope(record){return isContentVisible({...record,source:sourceOf(record)},contentScope);}
 function modelOf(record){const id=MODEL_BY_TOPIC[record.id]||record.mechanismId;return id&&RHYTHMS[id]?id:null;}
 function updateRhythmPanel(record,modelId){
  const model=RHYTHMS[modelId];
  if(!model)return;
  const set=(selector,value)=>{const node=document.querySelector(selector);if(node)node.textContent=value;};
  set('#rhythm-name',record.id==='svt'?'SVT · Typical AVNRT example':model.name);
  set('#rhythm-tag',record.id==='svt'?'SUPRAVENTRICULAR TACHYCARDIA · MECHANISM EXAMPLE':model.tag);
  set('#rhythm-mechanism',record.id==='svt'
    ?'SVT is a group of supraventricular tachycardias, not one single circuit. The heart currently shows typical slow–fast AVNRT as one mechanism example; select AVRT below to compare the alternative accessory-pathway circuit.'
    :model.mechanism);
  set('#rhythm-ecg-note',model.ecg);
  set('#rhythm-watch',model.watch);
  set('#rhythm-rate',model.disorganised?'No organised rate':model.rate+' /min');
  set('#rhythm-rate-label',model.disorganised?'Ventricular activity':record.id==='af'?'Mean ventricular rate':'Ventricular rate');
 }

 function renderTopicList(){
  list.replaceChildren();
  GROUPS.forEach(group=>{
   const groupRecords=group.ids.map(id=>recordsById.get(id)).filter(record=>record&&isVisibleInScope(record));
   if(!groupRecords.length)return;
   const section=el('section','rhythm-topic-group');
   section.append(el('h3','rhythm-topic-group-title',group.title));
   groupRecords.forEach(record=>{
    const button=el('button','rhythm-library-item',record.name);
    button.type='button';button.dataset.recordId=record.id;button.setAttribute('role','option');
    button.setAttribute('aria-selected',String(record.id===selected));
    button.addEventListener('click',()=>selectTopic(record));
    section.append(button);
   });
   list.append(section);
  });
 }

 function renderFields(record){
  if(!record.fields?.length)return;
  const grid=el('dl','rhythm-field-grid');
  record.fields.forEach(([label,value])=>{
   const item=el('div','rhythm-field');item.append(el('dt','',label),el('dd','',value));grid.append(item);
  });
  detail.append(grid);
 }

 function renderInterpretationLists(record){
  const lists=el('div','rhythm-interpretation-lists');
  const clues=el('section','rhythm-interpretation-block');clues.append(el('h4','','ECG clues'));
  const clueList=el('ul','');(record.clues||[]).forEach(value=>clueList.append(el('li','',value)));clues.append(clueList);
  const diff=el('section','rhythm-interpretation-block');diff.append(el('h4','','Differential interpretation'));
  const diffList=el('ul','');(record.differentials||[]).forEach(value=>diffList.append(el('li','',value)));diff.append(diffList);
  if((record.clues||[]).length||(record.differentials||[]).length)lists.append(clues,diff);
  if(lists.children.length)detail.append(lists);
 }

 function renderSVTVariants(){
  const variants=MECHANISM_INTERPRETATIONS.filter(item=>
   (item.id==='avnrt'||item.id==='avrt') && isContentVisible({...item,source:SOURCE_LINES[item.id]||item.sourceLine||''},contentScope)
  );
  if(!variants.length)return;
  const wrapper=el('section','rhythm-mechanism-variants');
  wrapper.append(el('h4','','SVT mechanism variants'));
  variants.forEach(item=>{
   const card=el('button','rhythm-mechanism-variant');
   card.type='button';card.dataset.mechanism=item.mechanismId;
   card.setAttribute('aria-label','Select '+item.name);
   card.append(el('strong','',item.name),el('span','',item.summary),el('small','rhythm-source-line',SOURCE_LINES[item.id]||''));
   card.addEventListener('click',()=>{
    const modelId=item.mechanismId;
    onOpenMechanism(modelId);
    const model=RHYTHMS[modelId];
    const set=(selector,value)=>{const node=document.querySelector(selector);if(node)node.textContent=value;};
    set('#rhythm-name',item.name);
    set('#rhythm-tag','SVT RE-ENTRY MECHANISM');
    set('#rhythm-mechanism',item.summary);
    set('#rhythm-ecg-note',model.ecg);
    set('#rhythm-watch',model.watch);
    set('#rhythm-rate',model.rate+' /min');
    set('#rhythm-rate-label','Ventricular rate · illustrative model');
    wrapper.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button===card)));
   });
   wrapper.append(card);
  });
  detail.append(wrapper);
 }

 function drawDetail(record){
  detail.replaceChildren();
  const title=el('div','rhythm-topic-heading');
  title.append(el('h3','',record.name),el('p','rhythm-topic-summary',record.summary||''));
  detail.append(title);

  // Move the same rhythm 3D heart + live Lead II window into this selected topic.
  detail.append(rhythmLayout);
  if(footnote)detail.append(footnote);
  if(pediatricContext)detail.append(pediatricContext);

  renderFields(record);
  renderInterpretationLists(record);
  if(record.pediatric){
   const peds=el('aside','rhythm-pediatric-note');peds.append(el('strong','','Pediatric context'),el('p','',record.pediatric));detail.append(peds);
  }
  if(record.id==='svt')renderSVTVariants();
  const sourceDetails=el('details','rhythm-source-details');
  sourceDetails.append(el('summary','','Source & references'),el('p','rhythm-source-line',sourceOf(record)));
  detail.append(sourceDetails);
 }

 function selectTopic(record){
  if(!record||!isVisibleInScope(record))return;
  selected=record.id;preferredSelection=record.id;
  renderTopicList();
  drawDetail(record);
  const modelId=modelOf(record);
  if(modelId){
   onOpenMechanism(modelId);
   updateRhythmPanel(record,modelId);
  }
 }

 function setMode(mode){
  const showCases=mode==='cases';
  integrated.hidden=showCases;
  cases.hidden=!showCases;
  if(showCases&&!cases.dataset.rendered){renderCases();cases.dataset.rendered='true';}
  if(!showCases)window.dispatchEvent(new Event('resize'));
 }

 function renderCases(){
  const heading=el('div','rhythm-learning-heading');
  heading.append(el('p','rhythm-eyebrow','UNIVERSITY OF TRIPOLI | ECG 5TH YEAR 2026'),el('h2','','College clinical cases'),
   el('p','','Read the ECG first, then reveal the guided interpretation. These figures are reproduced from the college PDF and are not generated by Medara.'));
  cases.append(heading);
  cases.append(el('aside','rhythm-case-safety-note','Clinical teaching only. Confirm original ECG calibration and assess actual clinical state; do not use a scanned teaching figure as a treatment order.'));
  COLLEGE_RHYTHM_CASES.forEach((item,index)=>{
   const card=el('article','rhythm-case-card'),head=el('div','rhythm-case-header');
   head.append(el('span','rhythm-case-number','CASE 0'+(index+1)),el('span','rhythm-case-source','College PDF | p.'+item.page));
   card.append(head,el('h3','',item.title),el('p','rhythm-case-patient',item.patient));
   const media=el('figure','rhythm-case-figure'),img=el('img','');
   img.src=item.image;img.alt='Course ECG case figure, PDF page '+item.page;img.loading='lazy';img.decoding='async';
   media.append(img,el('figcaption','', 'Course ECG source figure | ECG 5th Year 2026 | PDF page '+item.page));card.append(media);
   card.append(el('h4','rhythm-case-question','Your task'),el('p','',item.prompt));
   const reveal=el('details','rhythm-case-reveal'),summary=el('summary','','Reveal guided interpretation');reveal.append(summary);
   const body=el('div','rhythm-case-answer');
   body.append(el('h4','','ECG interpretation'),el('p','',item.interpretation),el('h4','','Most likely diagnosis'),el('p','',item.diagnosis));
   const points=el('ul','');item.reasoning.forEach(x=>points.append(el('li','',x)));body.append(points);
   body.append(el('h4','','Clinical action'),el('p','',item.action));
   const caution=el('aside','rhythm-case-caution');caution.append(el('strong','','Important limitation'),el('p','',item.caution));body.append(caution);
   body.append(el('p','rhythm-case-sources','Sources: '+item.sources.join(' | ')));
   reveal.append(body);card.append(reveal);cases.append(card);
  });

  const drillHeading=el('div','rhythm-learning-heading');
  drillHeading.append(
   el('h2','','ECG interpretation drills from faculty handouts'),
   el('p','','These are source-based rhythm-strip exercises, not additional patient cases. The source statement is summarized separately below; the guided interpretation is Medara explanation, not a verbatim quotation. Each card keeps its own source and page attribution.')
  );
  cases.append(drillHeading);
  COLLEGE_ECG_DRILLS.forEach((item,index)=>{
   const card=el('article','rhythm-case-card rhythm-ecg-drill-card');
   const head=el('div','rhythm-case-header');
   head.append(el('span','rhythm-case-number','ECG DRILL '+String(index+1).padStart(2,'0')),
               el('span','rhythm-case-source',item.source));
   card.append(head,el('h3','',item.title));
   const media=el('figure','rhythm-case-figure'),img=el('img','');
   img.src=item.image;img.alt='Faculty handout ECG rhythm strip: '+item.title;
   img.loading='lazy';img.decoding='async';
   media.append(img,el('figcaption','',item.source+' | Source tracing'));card.append(media);
   card.append(el('h4','rhythm-case-question','Interpret this ECG'),
               el('p','',item.prompt));
   const reveal=el('details','rhythm-case-reveal'),
         summary=el('summary','','Reveal guided interpretation');
   reveal.append(summary);
   const body=el('div','rhythm-case-answer');
   if(item.sourceSummary){
    body.append(el('h4','','What the source handout states'),
                el('p','rhythm-case-source-note',item.sourceSummary));
   }
   body.append(el('h4','','Guided interpretation — Medara explanation'),
               el('p','',item.interpretation),
               el('h4','','Pattern / diagnosis'),
               el('p','',item.diagnosis));
   const points=el('ul','');
   item.reasoning.forEach(x=>points.append(el('li','',x)));
   body.append(points);
   body.append(el('p','rhythm-case-sources','Source: '+item.source));
   reveal.append(body);card.append(reveal);cases.append(card);
  });
 }

 window.addEventListener('medara:ecg-scope-change',event=>{
  contentScope=event.detail?.scope||document.documentElement.dataset.ecgScope||'all';
  const visible=records.filter(isVisibleInScope);
  if(visible.some(record=>record.id===preferredSelection))selected=preferredSelection;
  else if(!visible.some(record=>record.id===selected))selected=visible[0]?.id||'sinus';
  renderTopicList();
  const active=recordsById.get(selected);
  if(active&&isVisibleInScope(active))drawDetail(active);
 });
 renderTopicList();
 const initial=recordsById.get('sinus');
 if(initial)selectTopic(initial);
 setMode('learning');
 return {setMode,getCasesPanel:()=>cases};
}





[executed on device: DESKTOP-E32SKJN (5d77b24e-94b3-44fd-90f2-80b739e5f4d3)]