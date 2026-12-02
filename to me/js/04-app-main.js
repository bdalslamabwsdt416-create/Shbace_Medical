
/* Feature flag: Report Error is paused. true = show the button, the handler and the Reported-questions page again. */
const REPORT_ERROR_ENABLED=false;
const ICON_SRC=IMG.icon;
const MASCOT_FACES={happy:'happy',sad:'sad',think:'thinking',celebrate:'celebrating',angry:'angry',encourage:'encouraging',explain:'explaining',normal:'normal'};
const docImg=n=>`src="${DOC_EMB[n]}"`;
const MASCOT_SRC=DOC_EMB.encouraging;
function docFace(n,c=''){try{const o=JSON.parse(localStorage.getItem('shbace_settings_v1')||'{}');if(o.doctor==='off')return ''}catch(e){}return `<img class="drface ${c}" ${docImg(n)} alt="Shbace doctor" draggable="false">`}
let wrongStreak=0;
const DOCF={}; /* per-question expression chosen at answer time (angry / encouraging on repeated mistakes) */
const ownerName='Dr. Abdulsalam Muhammad Abu Saada';
const ownerLine="A Palestinian Medical Student's Project";
const ownerUni='<span class="uni-l1">5th-Year Medical Student</span><span class="uni-l2">University of Tripoli · <bdi>جامعة طرابلس</bdi></span>';
let returningUser=false, mode='preview', slide=0, selectedGrade=null, demoAnswer=null, appPage='subjects', guideTab='screen', reviewRevealed=false, flashcardFlipped=false, demoSeconds=600, demoTimerHandle=null, activeDailyTip=0;
const phoneContent=document.getElementById('phoneContent');
const screenTitles=['Shbace Medical','Try a medical question','Smart Review','Timed Tests','Study Progress','Choose your grade','Your journey starts here'];
const screenHints=[
  'Clean brand intro right after the splash: the app icon in the center with sample chips (question, flashcard, timer, progress). No character image and no repeated splash text. Shown on first run only.',
  'Tap any answer. Correct becomes mint/green with a celebration; a wrong answer is gently marked, the correct answer is revealed, and the mascot reacts supportively.',
  'Give Smart Review its own focused screen: show missed/difficult questions and how the learner revisits them. Do not bundle it with unrelated tools.',
  'Give timed tests their own screen with a clear timer, question count, and a working sample Start/Pause interaction.',
  'Show study progress as a dedicated screen, with illustrative metrics clearly marked as sample data.',
  'Grade selection stays in onboarding. When a learner picks Grade 5, the mascot must visibly climb Grade 1, then 2, 3, 4, and finally 5.',
  'Finish onboarding without login or account creation, save completion and grade locally, then enter the existing app experience.'
];
function palestineFlag(extra=''){return `<svg class="${extra}" viewBox="0 0 300 180" aria-label="Subtle Palestinian flag watermark"><rect width="300" height="60" fill="#111"/><rect y="60" width="300" height="60" fill="#fff"/><rect y="120" width="300" height="60" fill="#16834a"/><path d="M0 0 L118 90 L0 180 Z" fill="#d82937"/></svg>`}
function domeSVG(cls=''){return `<svg class="${cls}" viewBox="0 0 180 140" aria-label="Faint Dome of the Rock silhouette"><path d="M18 119 H162" stroke="#d6b96a" stroke-width="2" opacity=".5"/><path d="M35 118 V86 Q90 68 145 86 V118" fill="#c9b36c" opacity=".15" stroke="#d9c37b" stroke-width="2"/><path d="M48 83 Q90 7 132 83" fill="#d8b85b" opacity=".16" stroke="#e3c56b" stroke-width="3"/><path d="M90 7 V0 M86 7 H94" stroke="#e5ca75" stroke-width="2"/><path d="M56 89 V118 M72 82 V118 M108 82 V118 M124 89 V118" stroke="#d6c17f" stroke-width="2" opacity=".32"/></svg>`}
function mascot(mood='neutral',cls='mascot'){
 const face={neutral:'normal',encourage:'encourage',happy:'happy',celebrate:'celebrate',wrong:'sad',sad:'sad',angry:'angry',thinking:'think',explaining:'explain'}[mood]||'normal';
 const marker={happy:'✓',celebrate:'★',wrong:'✕',sad:'✕',angry:'!',thinking:'…',explaining:'i'}[mood]||'•';
 const label={happy:'Happy — correct answer',celebrate:'Celebrating',wrong:'Sad — wrong answer',sad:'Sad',angry:'Mildly angry — repeated mistakes',thinking:'Thinking',encourage:'Encouraging',explaining:'Explaining'}[mood]||'Shbace Medical mascot';
 return `<span class="mascot-holder mood-${mood}" aria-label="${label}"><img class="${cls}" ${docImg(MASCOT_FACES[face])} alt="Shbace Medical doctor — ${label}"><span class="mascot-mood-badge" aria-hidden="true">${marker}</span></span>`;
}
function ecg(){return `<svg class="ecg" viewBox="0 0 320 42" preserveAspectRatio="none"><path class="base" d="M0 22 H70 L84 22 L94 13 L103 31 L114 3 L126 35 L137 22 H320"/><path class="pulse" d="M0 22 H70 L84 22 L94 13 L103 31 L114 3 L126 35 L137 22 H320"/></svg>`}
function screenShell(inner, extra=''){return `<section class="screen ${extra}">${inner}</section>`}
function dots(){return `<div class="dots">${obVisible().map(i=>`<span class="dot ${i===slide?'on':''}"></span>`).join('')}</div>`}
function footer(nextText='Next',final=false){return `<div class="screen-foot">${slide>0?'<button class="back-btn" onclick="prevSlide()" aria-label="Back">←</button>':'<span class="back-spacer"></span>'}${dots()}<button class="arrow-btn" onclick="${final?'enterAppDemo()':'nextSlide()'}" aria-label="${final?'Enter demo':'Next screen'}">${final?'↗':'→'}</button></div>`}
function splash(){return screenShell(`<div class="screen-kicker">SHBACE MEDICAL</div><div class="screen-heading">Your medical learning space.</div><p class="hero-sub">A World of Knowledge. A Future of Possibilities.</p>${ecg()}<div class="tiny">This brand artwork appears in the recurring 5-second startup splash, not as a repeated onboarding slide.</div>${footer()}`)}
/* The duplicate, retired intro-card prototype has been removed; introScreen() is the active onboarding intro. */
/* Resolve the hologram source before the first onboarding render. The later feature bundle uses the same asset. */
window.SHB_HOLO_SRC=window.SHB_HOLO_SRC||'/assets/img/ae021c4b89a5.webp';
function introScreen(){return screenShell(`<div class="intro-brand"><img src="${ICON_SRC}" alt=""><b>Shbace <span>Medical</span></b></div>
 <div class="in6-stage" aria-hidden="true"><div class="in6-comp">
 <div class="shb-holo" data-holo aria-hidden="true"><div class="shb-holo__halo"><i></i></div><img class="shb-holo__img" src="${window.SHB_HOLO_SRC}" alt="" decoding="async"><img class="shb-holo__glow" src="${window.SHB_HOLO_SRC}" alt="" decoding="async"><div class="shb-holo__ecg"><div class="shb-holo__lit"><i></i></div></div></div>
 <div class="in6-hub waves"><i class="in6-ring"></i><i class="in6-ring"></i><i class="in6-ring"></i><i class="in6-orbit"></i></div>
 <div class="in6-hub core"><div class="in6-core"><img src="${IMG.iconBig}" alt="Shbace Medical"></div></div>
 <div class="in6-chip c1 ic-img"><img src="/assets/img/f677b975daa9.webp" alt="" decoding="async"></div>
 <div class="in6-chip c2 ic-img"><img src="/assets/img/eff42ab27cab.webp" alt="" decoding="async"></div>
 <div class="in6-chip c3 ic-img"><img src="/assets/img/4f1fe9eb829b.webp" alt="" decoding="async"></div>
 <div class="in6-chip c4 ic-img"><img src="/assets/img/3e72ffb1d6d4.webp" alt="" decoding="async"></div>
 <span class="in6-sp s1">✦</span><span class="in6-sp s2">✦</span></div></div>${footer()}`,'intro in6')}

function welcome(){return screenShell(`<div class="screen-kicker">WELCOME TO SHBACE MEDICAL</div><div class="hero-title">A world of<br><span class="mint">knowledge awaits.</span></div><p class="hero-sub">Explore medical questions, understand the reasoning, review what you miss, and follow your progress — in one learning space.</p><div class="mascot-stage" style="height:270px"><div class="mascot-wrap">${mascot('neutral')}</div></div><div class="welcome-note"><b>Built with a Palestinian vision.</b><br><span class="tiny">Dr. Abdulsalam Muhammad Abu Saada · A Palestinian Medical Student's Project</span></div>${footer()}`)}
function quizDemo(){
 let mood=demoAnswer===null?'thinking':demoAnswer==='A'?'celebrate':(wrongStreak>=2?'angry':'wrong');
 let options=[['A','Radial pulse palpation'],['A','Carotid artery auscultation'],['C','Electrocardiography (ECG)'],['D','Chest X-ray']];
 return screenShell(`<div class="screen-kicker">SEE HOW LEARNING WORKS · SAMPLE 01</div><div class="screen-heading">Try a medical question.</div><p class="hero-sub">Choose an answer and watch the Shbace character react.</p><div class="question-box"><div class="question-meta"><span>CARDIOVASCULAR · SAMPLE MCQ</span><span>01 / 01</span></div><div class="question-text">What is the most common method used to assess heart rate in a conscious adult?</div><div class="options">${options.map(([letter,label])=>{let cls='option';if(demoAnswer!==null&&letter==='A')cls+=' correct';if(demoAnswer===letter&&letter!=='A')cls+=' incorrect';return `<button class="${cls}" onclick="chooseDemo('${letter}')" ${demoAnswer!==null?'disabled':''}><span class="letter">${letter}</span><span>${label}</span>${demoAnswer!==null&&letter==='A'?'<b style="margin-left:auto;color:#71e4a8">✓</b>':''}</button>`}).join('')}</div>${demoAnswer!==null?`<div class="feedback-box ${demoAnswer==='A'?'correct':'wrong'}"><b>${demoAnswer==='A'?'Correct! Well done.':'Not quite — that is how we learn.'}</b><br>${demoAnswer==='A'?'Radial pulse palpation is the quickest bedside method and needs no equipment.':'The correct answer is A · Radial pulse palpation. Shbace shows the correction and explains the reasoning.'}</div>`:''}</div><div class="reaction-row">${mascot(mood,'mascot small')}<div class="reaction-copy"><b style="color:#e8f4f6">${demoAnswer===null?'Thinking with you':demoAnswer==='A'?'Great choice!':(mood==='angry'?'Okay, a tiny grumpy moment — let’s slow down and fix it.':'Not quite — that’s okay.')}</b><br>${demoAnswer===null?'The mascot thinks along with you while you decide.':demoAnswer==='A'?'A short celebration, then the explanation.':(mood==='angry'?'Repeated mistakes make the mascot mildly angry in a playful way, then it helps you review.':'The mascot looks sad for a moment, then shows the correct answer and why.')}</div></div><div class="screen-foot">${dots()}${demoAnswer===null?'<span class="tiny">SELECT AN ANSWER · C · D</span>':`<div style="display:flex;gap:6px;align-items:center"><button class="secondary-btn" onclick="resetDemoQuestion()">Try again</button><button class="primary-btn" onclick="nextSlide()">See explanation →</button></div>`}</div>`)
}
function smartReviewScreen(){return screenShell(`<div class="screen-kicker">SMART REVIEW</div><div class="screen-heading">Make every mistake count.</div><p class="hero-sub">Your difficult and missed questions return when they are ready to be reviewed.</p><div class="feature-showcase"><div class="feature-orbit">↻</div><h3>Review what matters.</h3><p>Revisit difficult questions, rate how well you remember them, and build a stronger memory over time.</p><div class="feature-mini-row"><span>Again</span><span>Hard</span><span>Good</span><span>Easy</span></div></div><div class="app-card"><div class="eyebrow">SAMPLE REVIEW QUEUE</div><b>3 questions ready to revisit</b><p>Due today · Difficult topics · Previous mistakes</p><button class="secondary-btn" onclick="showReviewSample(this)">Preview a review card</button><div id="reviewSample" class="tiny" style="margin-top:8px;display:none">Sample card: Which nerve travels in the spiral groove of the humerus? · Reveal answer, then rate Again / Hard / Good / Easy.</div></div>${footer()}`)}
function timedTestScreen(){return screenShell(`<div class="screen-kicker">TIMED TESTS</div><div class="screen-heading">Practice under time.</div><p class="hero-sub">Build a timed quiz, keep an eye on the clock, and review your result at the end.</p><div class="timer-demo"><div><strong id="demoTimerText">10:00</strong><small>TIME LEFT</small></div></div><div class="app-card"><div class="question-meta"><span>MEDICAL MOCK TEST</span><span>20 QUESTIONS</span></div><p>Set a time limit, answer at your own pace, and submit when you're ready.</p><div class="meter"><span style="width:35%"></span></div><button class="primary-btn" id="timerDemoButton" style="width:100%" onclick="toggleDemoTimer()">Start sample timer</button><p class="tiny" id="timerDemoStatus" style="text-align:center;margin-top:8px">Illustrative timer only — it does not affect real quiz history.</p></div>${footer()}`)}
function questionBankScreen(){return screenShell(`<div class="screen-kicker">QUESTION BANK</div><div class="screen-heading">Find the question you need.</div><p class="hero-sub">Browse subjects and topics, search question text, and filter your practice.</p><div class="app-card"><div class="eyebrow">SEARCH THE BANK</div><div style="display:flex;gap:7px;align-items:center;margin:10px 0"><div style="flex:1;border:1px solid #315168;background:#0a1a29;padding:11px;border-radius:11px;color:#8ba5b4;font-size:10px">⌕ Search questions, options, explanations…</div><span class="pill">Filter</span></div><div class="feature-mini-row" style="justify-content:flex-start"><span>All</span><span>Unanswered</span><span>Correct</span><span>Incorrect</span><span>Saved</span></div><div class="question-box" style="margin-top:12px"><div class="question-meta"><span>PEDIATRICS · SAMPLE</span><span>12 / —</span></div><b style="font-size:12px">A child presents with fever and a sore throat. Which finding is most suggestive of a bacterial cause?</b><p class="tiny">A sample question card to demonstrate search and filtering. Actual content must come from the production bank.</p></div></div><div class="tiny">The live Question Bank already exists in the supplied production HTML. Keep its search, filters, navigation, and answer-key logic unchanged.</div>${footer()}`)}
function progressScreen(){return screenShell(`<div class="screen-kicker">STUDY PROGRESS</div><div class="screen-heading">See how far you've come.</div><p class="hero-sub">A clear view of your study activity, accuracy, and progress by topic.</p><div class="feature-showcase" style="min-height:230px"><div class="progress-ring"></div><h3>Your progress, at a glance.</h3><p>Track answered questions, accuracy, completed topics, and areas that need more practice.</p><div class="feature-mini-row"><span>Answered</span><span>Accuracy</span><span>Topics</span></div></div><div class="app-stat-grid"><div class="app-stat"><strong>120</strong><small>Sample answered</small></div><div class="app-stat"><strong>82%</strong><small>Sample accuracy</small></div><div class="app-stat"><strong>6</strong><small>Sample topics</small></div></div><div class="tiny">Illustrative values only. The production app must bind these to existing saved statistics.</div>${footer()}`)}
function showReviewSample(btn){const el=document.getElementById('reviewSample');if(el){el.style.display=el.style.display==='none'?'block':'none';btn.textContent=el.style.display==='none'?'Preview a review card':'Hide sample card';}}
function toggleDemoTimer(){if(demoTimerHandle){clearInterval(demoTimerHandle);demoTimerHandle=null;const b=document.getElementById('timerDemoButton');if(b)b.textContent='Resume sample timer';const st=document.getElementById('timerDemoStatus');if(st)st.textContent='Timer paused. Sample only.';return;}const b=document.getElementById('timerDemoButton');if(b)b.textContent='Pause sample timer';const st=document.getElementById('timerDemoStatus');if(st)st.textContent='Running sample timer…';demoTimerHandle=setInterval(()=>{demoSeconds=Math.max(0,demoSeconds-1);const el=document.getElementById('demoTimerText');if(el)el.textContent=String(Math.floor(demoSeconds/60)).padStart(2,'0')+':'+String(demoSeconds%60).padStart(2,'0');if(demoSeconds<=0){clearInterval(demoTimerHandle);demoTimerHandle=null;if(b)b.textContent='Restart sample timer';if(st)st.textContent='Time is up — sample timer completed.';}},1000);}
function flipFlashcard(){return;}

const GRADE_SUBJECTS={1:['Anatomy I','Physiology I','Biochemistry I','Histology I'],2:['Anatomy II','Physiology II','Biochemistry II','Histology II'],3:['Pathology','Pharmacology','Microbiology & Immunology','Parasitology'],4:['Gynecology & Obstetrics','Ophthalmology','Community Medicine','Forensic Medicine & Toxicology'],5:['Pediatrics','Internal Medicine','Surgery']};
function gradeSubjectsHTML(n){if(!n)return '<p>Pick your year to see the subjects that belong to it.</p>';const l=GRADE_SUBJECTS[n];return `<b>GRADE ${n} SUBJECTS</b>`+(l?l.map(x=>`<span class="gs">${x}</span>`).join(''):`<p>Subjects for this year will appear here once they are added to the Question Bank.</p>`)}
function gradeSubjectsBlock(){return `<div class="gs-box" id="gradeSubjects">${gradeSubjectsHTML(selectedGrade)}</div>`}
function updateGradeSubjects(){const el=document.getElementById('gradeSubjects');if(el)el.innerHTML=gradeSubjectsHTML(selectedGrade)}
function gradeScreen(){let x=10;let y=12;return screenShell(`<div class="screen-kicker">MAKE IT YOUR LEARNING SPACE</div><div class="screen-heading">Which grade are you in?</div><p class="hero-sub">Choose your current study year. The character climbs Grade 1, then Grade 2, and continues one step at a time.</p><div class="grade-stage" id="gradeStage" style="--gx:${x}%;--gy:${y}px"><div class="stairs">${[1,2,3,4,5].map(n=>`<button class="step ${selectedGrade===n?'active':''}" onclick="selectGrade(${n})" aria-label="Select Grade ${n}"><b>${n}</b><small>GRADE</small></button>`).join('')}</div><div class="grade-avatar" id="gradeAvatar">${mascot('neutral','mascot')}</div></div>${gradeSubjectsBlock()}<div class="grade-hint">${selectedGrade?`Grade ${selectedGrade} selected · You can change it later.`:'Choose your current study year to continue.'}</div><div class="screen-foot">${dots()}<button class="primary-btn" onclick="nextSlide()" ${selectedGrade===null?'disabled':''}>Continue →</button></div>`)}
function featureTour(){return screenShell(`<div class="screen-kicker">YOUR MEDICAL TOOLKIT</div><div class="screen-heading">Everything has its place.</div><p class="hero-sub">Each tool has its own focused space. No crowded screens, no repeated feature posters.</p><div class="tool-cards"><div class="tool-card"><div class="tool-ico">▤</div><b>Question Bank</b><small>Browse subjects, topics, and questions.</small></div><div class="tool-card"><div class="tool-ico">↻</div><b>Smart Review</b><small>Revisit difficult questions.</small></div><div class="tool-card"><div class="tool-ico">◷</div><b>Timed Tests</b><small>Practice against the clock.</small></div><div class="tool-card"><div class="tool-ico">▣</div><b>Question Bank</b><small>Search, filter, and practice.</small></div><div class="tool-card"><div class="tool-ico">▥</div><b>Study Progress</b><small>Track activity and accuracy.</small></div><div class="tool-card"><div class="tool-ico">☆</div><b>Saved & Wrong</b><small>Keep key questions for later.</small></div></div><div class="callout" style="font-size:10px">No accounts or sign-in. Your existing offline-first app remains the source of truth for saved study data.</div>${footer()}`)}
const CP_JOURNEY_ART='/assets/img/62a732b97cb4.png';
function finishScreen(){
 const g=Math.max(0,Math.min(5,Number(selectedGrade)||0));
 const ICON_CAP='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 12 5 25l27 13 27-13z" fill="#5fb8ff" stroke="#a9e0ff" stroke-width="2" stroke-linejoin="round"/><path d="M15 33v12c0 5 8.5 9 17 9s17-4 17-9V33l-17 8z" fill="#2f86e8" stroke="#a9e0ff" stroke-width="2" stroke-linejoin="round"/><path d="M59 25v17" stroke="#a9e0ff" stroke-width="3" stroke-linecap="round"/><circle cx="59" cy="46" r="3" fill="#a9e0ff"/></svg>';
 const ICON_BOOK='<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#7fc9ff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M24 12c-4-3-10-4-18-4v28c8 0 14 1 18 4 4-3 10-4 18-4V8c-8 0-14 1-18 4z"/><path d="M24 12v28"/></svg>';
 const ICON_TARGET='<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#7fc9ff" stroke-width="2.6" stroke-linecap="round"><circle cx="21" cy="27" r="16"/><circle cx="21" cy="27" r="9.5"/><circle cx="21" cy="27" r="3.2" fill="#7fc9ff"/><path d="M21 27 38 10"/><path d="M33 8v7h7"/></svg>';
 const ICON_TROPHY='<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M14 6h20v14c0 7-4.5 11-10 11S14 27 14 20z" fill="#f7bf3b" stroke="#ffe08a" stroke-width="2"/><path d="M14 10H6c0 8 3 12 8 13M34 10h8c0 8-3 12-8 13" stroke="#f0b52f" stroke-width="3"/><path d="M24 31v7M16 42h16M18 38h12" stroke="#ffd25e" stroke-width="3.2"/></svg>';
 const ICON_CHEV='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4l8 8-8 8"/></svg>';
 const scene=`<div class="cp-art-frame"><div class="cp-art-inner"><img src="${CP_JOURNEY_ART}" alt="Five grade platforms climbing to the medical tower" decoding="async" draggable="false">${[1,2,3,4,5].map(n=>`<i class="cp-art-glow g${n}${n<g?' lit':''}${n===g?' on':''}" style="--d:${(n*.2).toFixed(2)}s" aria-hidden="true"></i>`).join('')}${[1,2,3,4,5].map(n=>`<button type="button" class="cp-art-hit h${n}" onclick="cpPickGrade(${n})" aria-label="Grade ${n}"></button>`).join('')}</div></div>`;
 return screenShell(`${returningUser?'':'<button type="button" class="cp-back" onclick="prevSlide()" aria-label="Back">←</button>'}<div class="cp-finish-layout">
  <div class="screen-kicker cp-finish-kicker">THE MEDICAL JOURNEY</div>
  <div class="cp-scene-wrap cp-art">${scene}</div>
  <div class="cp-welcome">
   <h1 class="hero-title">Every Great <span class="cp-doc">Doctor</span><br>Starts Somewhere.</h1>
   <div class="cp-ecg" aria-hidden="true"><i></i><svg viewBox="0 0 60 30"><path d="M2 15h14l5-11 8 23 6-12h23" fill="none" stroke="#5fc9ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><i></i></div>
   <p class="hero-sub">\u201CYour journey begins with knowledge.<br>Your future is built with every step.</p>
   <div class="cp-grade-badge"><span class="cp-cap-ico">${ICON_CAP}</span><span class="cp-grade-sep"></span><span class="cp-grade-txt"><b class="cp-grade-num">${g?`GRADE ${g}`:'YOUR JOURNEY'}</b><small>YOUR CURRENT LEVEL</small></span></div>
  </div>
 </div>
 <div class="screen-foot cp-finish-foot" style="margin-top:auto"><button type="button" class="primary-btn" onclick="enterAppDemo()">Begin My Journey <span aria-hidden="true">${ICON_CHEV}</span></button><div class="cp-tagline"><i></i><span>YOUR FUTURE STARTS WITH THE NEXT STEP</span><i></i></div></div>`,'cp-screen');
}

/* Mount the completion scene: the character stands on the grade chosen on the stairs screen (read-only here). */
function cpPickGrade(n){
 n=Math.max(1,Math.min(5,Number(n)||0));if(!n)return;selectedGrade=n;
 document.querySelectorAll('.cp-art-glow').forEach((el,i)=>{el.classList.toggle('lit',i+1<n);el.classList.toggle('on',i+1===n)});
 const num=document.querySelector('.cp-grade-num');if(num)num.textContent='GRADE '+n;
}
function cpMountFinish(){
 const host=document.getElementById('phoneContent');if(!host||!window.cpScene)return;
 window.cpScene.fit(host);
 const svg=host.querySelector('.cp-screen .mj-scene');if(!svg)return;
 const g=Math.max(0,Math.min(5,Number(selectedGrade)||0));
 window.cpScene.mount(svg,g);
}
function renderSlide(){if(mode!=='preview'||!phoneContent)return;const renders=[introScreen,quizDemo,smartReviewScreen,timedTestScreen,progressScreen,gradeScreen,finishScreen];phoneContent.innerHTML='<div class="device-status"><span>9:41</span><span>● ● ● ▰</span></div>'+renders[slide]();}
function nextSlide(){const n=obNb(1);if(n>=0){slide=n;renderSlide()}else enterAppDemo()}
function prevSlide(){const p=obNb(-1);if(p>=0){slide=p;renderSlide()}}
function chooseDemo(letter){demoAnswer=letter;if(letter==='A'){wrongStreak=0;}else{wrongStreak++;}renderSlide();}
function resetDemoQuestion(){demoAnswer=null;renderSlide();}
let gradeAnimationToken=0;
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
async function selectGrade(n){
 const token=++gradeAnimationToken;selectedGrade=n;
 const stage=document.getElementById('gradeStage');if(!stage){renderSlide();return;}
 const heights=[62,94,126,158,190];const x=[10,30,50,70,90];
 const hint=document.querySelector('.grade-hint');const continueBtn=document.querySelector('.screen-foot .primary-btn');
 if(continueBtn)continueBtn.disabled=true;
 document.querySelectorAll('.grade-select').forEach(el=>el.disabled=true);
 document.querySelectorAll('.step').forEach(el=>el.classList.remove('active'));
 stage.classList.add('climbing');stage.style.setProperty('--gx','10%');stage.style.setProperty('--gy','12px');
 if(hint)hint.textContent=`Starting the climb to Grade ${n}…`;
 for(let i=1;i<=n;i++){
   if(token!==gradeAnimationToken)return;
   stage.style.setProperty('--gx',x[i-1]+'%');stage.style.setProperty('--gy',heights[i-1]+'px');
   document.querySelectorAll('.step').forEach((el,j)=>el.classList.toggle('active',j===i-1));
   document.querySelectorAll('.grade-select').forEach((el,j)=>el.classList.toggle('active',j===i-1));
   if(hint)hint.textContent=`Climbing… Grade ${i} of ${n}`;
   await wait(window.matchMedia('(prefers-reduced-motion: reduce)').matches?40:620);
 }
 if(token!==gradeAnimationToken)return;
 if(hint)hint.textContent=`You reached Grade ${n}. Your study space is ready.`;updateGradeSubjects();
 if(continueBtn)continueBtn.disabled=false;
 document.querySelectorAll('.grade-select').forEach(el=>el.disabled=false);
 stage.classList.remove('climbing');
}

function enterAppDemo(){if(!onboardingDone()&&!(mode==='preview'&&slide===screenTitles.length-1))return; /* never mark complete before the last step */ markOnboardingDone();obReplay=false;try{if(selectedGrade)localStorage.setItem('shbace_onboarding_v3_grade',String(selectedGrade));}catch(e){} mode='app';appPage='subjects';setModeUI();renderAppDemo()}
function setModeUI(){
 if(mode==='app'&&!onboardingDone())mode='preview';
 else if(mode==='preview'&&onboardingDone()&&!obReplay)mode='app';
 const view=document.getElementById('previewView');
 if(view)view.classList.toggle('hide',!['preview','app'].includes(mode));
 if(!splashHolding()||splashPre){
  if(mode==='preview')renderSlide();
  if(mode==='app')renderAppDemo();
 }
}
function appHeader(label){return `<div class="phone-appbar"><b>Shbace <span style="color:var(--mint)">Medical</span></b><span>03 · ${label}</span></div>`}
function appNav(){let items=[['subjects','⌂','Home'],['questions','▤','Bank'],['quiz','✓','Quiz'],['review','◷','Review'],['stats','▥','Stats']];return `<div class="app-nav">${items.map(([id,ico,name])=>`<button class="${appPage===id?'active':''}" onclick="appPage='${id}';renderAppDemo()">${ico}<br>${name}</button>`).join('')}</div>`}
/* Retired prototype app screens removed.
   The live Pediatrics engine in js/09-app-features-v6.js supplies every production renderer. */
function subjectsView(){return '<div class="rs" role="status">Preparing your study space…</div>'}
function specialtiesView(){return ''}
function topicsView(){return ''}
function questionBankView(){return ''}
function quizView(){return ''}
function quizRunView(){return ''}
function quizResultView(){return ''}
function reviewView(){return ''}
function statsView(){return ''}
function menuView(){return ''}
function searchView(){return ''}
function renderAppDemo(){
 if(mode!=='app'||!phoneContent)return;
 const body=appPage==='subjects'?subjectsView():
  appPage==='specialties'?specialtiesView():
  appPage==='topics'?topicsView():
  appPage==='questions'?questionBankView():
  appPage==='quiz'?quizView():
  appPage==='quizrun'?quizRunView():
  appPage==='quizresult'?quizResultView():
  appPage==='review'?reviewView():
  appPage==='stats'?statsView():
  appPage==='search'?searchView():menuView();
 phoneContent.innerHTML='<div class="device-status"><span>9:41</span><span>● ● ● ▰</span></div><section class="screen" style="padding-top:11px;padding-bottom:10px">'+body+appNav()+'</section>';
}

/* True while the start-up splash overlay is still in the DOM. Nothing behind it may be built, so the
   onboarding entrance animations start only after the splash has fully faded and been removed. */
function splashHolding(){const el=document.getElementById('startupSplash');return !!el&&!el.classList.contains('shb-app-entry-veil')}

/* ===== Onboarding completion state: ONE source of truth =====
   Reuses the existing persistent key (shbace_onboarding_v3_complete) so students who already finished onboarding are never sent back to it after an update.
   Completion is written ONLY by markOnboardingDone(), which enterAppDemo() calls when the student presses "Enter Shbace Medical" on the Completion screen. */
const OB_DONE_KEY='shbace_onboarding_v3_complete',OB_GRADE_KEY='shbace_onboarding_v3_grade';
let obMemDone=false; /* in-memory fallback if storage is blocked (private mode); lasts for the current session only */
/* keys that only exist after REAL use of the app (written on user action, never automatically at launch) */
const OB_USAGE_KEYS=['shbace_qb_v6','shbace_quiz_v1','shbace_quizcfg_v1','shbace_pins_v1','shbace_recent_v1','shbace_rating_v1','shbace_feedback_v1','shbace_home_pediatrics_resume_v1','shbace_daily_facts_v1'];
function obNonEmpty(raw){
 if(!raw)return false;let v;try{v=JSON.parse(raw)}catch(e){return false}
 if(Array.isArray(v))return v.length>0;
 if(v&&typeof v==='object')return Object.values(v).some(x=>x&&(typeof x!=='object'||Object.keys(x).length>0));
 return !!v;
}
/* one-time upgrade migration, run once at startup: an existing student (study data already on the device, but no completion flag because the flag did not exist in their old version) must not see onboarding again */
function obMigrateExistingStudent(){
 try{
  if(localStorage.getItem(OB_DONE_KEY)==='1')return;
  if(OB_USAGE_KEYS.some(k=>obNonEmpty(localStorage.getItem(k))))localStorage.setItem(OB_DONE_KEY,'1');
 }catch(e){}
}
function onboardingDone(){try{if(localStorage.getItem(OB_DONE_KEY)==='1')return true}catch(e){}return obMemDone}
function markOnboardingDone(){obMemDone=true;try{localStorage.setItem(OB_DONE_KEY,'1')}catch(e){}}
function clearOnboardingState(){obMemDone=false;try{localStorage.removeItem(OB_DONE_KEY);localStorage.removeItem(OB_GRADE_KEY)}catch(e){}}
/* ===== v46 · Onboarding page visibility (Settings → First / Last Onboarding Page) =====
   Fresh install: every page is shown once (unchanged behaviour). After onboarding is complete the two switches (default OFF) decide
   whether the first page / the last page are shown again at app start. The two settings are independent. */
let obReplay=false;
function obSetOn(k){
 /* v47 fix: SET is declared INSIDE the question-bank IIFE, so `typeof SET` in this global script was always 'undefined' and every
    switch read as OFF no matter what was saved. The IIFE now publishes the live object on window.__SET; before it has run (or if it
    failed) the persisted copy is read straight from storage. Nothing here ever writes a value. */
 try{const s=window.__SET;if(s&&typeof s==='object'&&(s[k]==='on'||s[k]==='off'))return s[k]==='on'}catch(e){}
 try{const raw=localStorage.getItem('shbace_settings_v1');if(raw){const o=JSON.parse(raw);if(o&&typeof o==='object')return o[k]==='on'}}catch(e){}
 return false}
function obVisible(){const all=screenTitles.map((_,i)=>i);if(!obReplay)return all;const v=[];if(obSetOn('obFirst'))v.push(0);if(obSetOn('obLast'))v.push(all.length-1);return v.length?v:all}
function obNb(d){const v=obVisible();if(d>0){for(let k=0;k<v.length;k++)if(v[k]>slide)return v[k]}else{for(let k=v.length-1;k>=0;k--)if(v[k]<slide)return v[k]}return -1}
function obCanExit(){return obReplay&&slide!==screenTitles.length-1&&obNb(1)<0}
/* ===== v46 · Grade → Home content. Each grade has a fixed id; Home shows ONLY what is registered (and really loaded) for it. ===== */
const GRADE_ID={1:'grade-1',2:'grade-2',3:'grade-3',4:'grade-4',5:'grade-5'};
const GRADE_HOME_CONTENT={'grade-5':{pediatrics:true}};   /* add a grade's real subjects here when its content exists */
function obGradeNow(){let g=Number(selectedGrade);if(!(g>=1&&g<=5)){try{g=Number(localStorage.getItem(OB_GRADE_KEY))}catch(e){g=0}}return(g>=1&&g<=5)?g:0}
function gradeHasPediatrics(){const g=obGradeNow()||5;   /* 0 = older install that never stored a grade: keep its existing Grade 5 content */
 const c=GRADE_HOME_CONTENT[GRADE_ID[g]];return !!(c&&c.pediatrics)}   /* registry only; the real-data check (QB.length) is done inside home(), where QB is in scope */

/* ===== Splash haptics: native-first Capacitor bridge + safe browser fallback =====
   Android can vibrate automatically only through the native Haptics bridge.
   The Web Vibration API remains gated by browser sticky user activation. */
const SP_HAPTIC=[24,80,16];
const SPLASH_DURATION_MS=7000;      /* 7,000 ms of visible splash time, excluding the transition */
const SPLASH_FADE_MS=(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)?420:1340; /* fallback only; normal portal uses the exact Home transition timings */
const SPLASH_SESSION_KEY='shbace_startup_splash_seen_v1';
const SPLASH_ENABLED_KEY='shbace_startup_splash_enabled_v1';
function startupSplashEnabled(){try{return localStorage.getItem(SPLASH_ENABLED_KEY)!=='0'}catch(e){return true}}
let spBeats=0,spHapticTimer=null,spHapticDubTimer=null,spHapticLoopTimer=null;
let splashDeadline=0,splashCompletionTimer=null,splashFinalized=false,splashRouteDone=false,splashPre=false;
function nativeHapticsBridge(){
 try{
  const cap=window.Capacitor||window.capacitor||null;
  return (cap&&cap.Plugins&&cap.Plugins.Haptics)||window.ShbaceHaptics||window.Haptics||null;
 }catch(e){return null}
}
function hapticsAllowed(){
 try{
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  if(document.hidden)return false;
  const native=nativeHapticsBridge();
  if(native&&(typeof native.vibrate==='function'||typeof native.impact==='function'))return true;
  if(typeof navigator.vibrate!=='function')return false;
  if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return false;
  return true;
 }catch(e){return false}
}
function issueOneHeartPulse(ms){
 const native=nativeHapticsBridge();
 if(native){
  try{
   if(typeof native.vibrate==='function'){
    const p=native.vibrate({duration:ms});if(p&&typeof p.catch==='function')p.catch(()=>{});return true;
   }
   if(typeof native.impact==='function'){
    const p=native.impact({style:'LIGHT'});if(p&&typeof p.catch==='function')p.catch(()=>{});return true;
   }
  }catch(e){}
 }
 /* Ordinary browsers require prior user activation for navigator.vibrate(). */
 try{
  if(typeof navigator.vibrate==='function'&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))return !!navigator.vibrate(ms);
 }catch(e){}
 return false;
}
function cancelSplashHaptics(){
 clearTimeout(spHapticTimer);spHapticTimer=null;
 clearTimeout(spHapticDubTimer);spHapticDubTimer=null;
 clearTimeout(spHapticLoopTimer);spHapticLoopTimer=null;
 try{if(typeof navigator.vibrate==='function'&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(0)}catch(e){}
}
function splashHaptic(){
 const el=document.getElementById('startupSplash');
 if(!el||el.classList.contains('is-leaving')||el.classList.contains('is-paused')||spBeats>=8||!hapticsAllowed())return;
 spBeats++;
 clearTimeout(spHapticTimer);clearTimeout(spHapticDubTimer);
 spHapticTimer=setTimeout(()=>{
  const active=document.getElementById('startupSplash');
  if(!active||active.classList.contains('is-leaving')||active.classList.contains('is-paused')||!hapticsAllowed())return;
  if(nativeHapticsBridge()){
   issueOneHeartPulse(24);
   spHapticDubTimer=setTimeout(()=>{
    const live=document.getElementById('startupSplash');
    if(live&&!live.classList.contains('is-leaving')&&!live.classList.contains('is-paused')&&hapticsAllowed())issueOneHeartPulse(16);
   },104);
  }else if(typeof navigator.vibrate==='function'&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)){
   try{navigator.vibrate(SP_HAPTIC)}catch(e){}
  }
 },60);
}
/* One 833ms JS cadence mirrors the CSS heart cycle. This is more reliable than
   animationiteration events, which can be missed while a WebView is starting. */
window.__spR=function(){try{splashHaptic()}catch(e){}};
function startSplashHaptics(){return; /* v16: haptics now fire from the ECG R-peak event (same clock as the heart) */
 clearTimeout(spHapticLoopTimer);spHapticLoopTimer=null;
 const beat=()=>{
  const el=document.getElementById('startupSplash');
  if(!el||el.classList.contains('is-leaving')||el.classList.contains('is-paused')||document.hidden||spBeats>=8)return;
  splashHaptic();
  if(spBeats<8)spHapticLoopTimer=setTimeout(beat,833);
 };
 beat();
}
function stopSplashMotion(){
 cancelSplashHaptics();
 const el=document.getElementById('startupSplash');if(el)el.classList.add('is-leaving');
}
const SPLASH_PRE_MS=900;            /* destination (Onboarding or Home) is drawn this long BEFORE the dissolve starts, hidden under the opaque splash */
const SPLASH_DISSOLVE_X=.42;        /* dissolve origin: slightly LEFT of the screen centre */
/* Radial dissolve from a point slightly left of centre. Same dissolve for Splash -> Onboarding and Splash -> Home. */
function splashDissolve(overlay,ms,done){
 /* Left -> right reveal: the new page enters from the LEFT edge and the soft front travels to the RIGHT edge (no centre-originating dissolve). */
 let finished=false;const fin=()=>{if(finished)return;finished=true;try{done()}catch(e){}};
 const W=overlay.clientWidth||window.innerWidth||360,F=W*.55,total=W+F;
 const ease=t=>t*t*(3-2*t);
 const apply=t=>{const r=ease(t)*total,inner=Math.max(0,r-F),outer=Math.max(.01,r);
  const g='linear-gradient(90deg,rgba(0,0,0,0) 0,rgba(0,0,0,0) '+inner.toFixed(1)+'px,#000 '+outer.toFixed(1)+'px)';
  overlay.style.webkitMaskImage=g;overlay.style.maskImage=g};
 apply(0);
 const t0=performance.now();
 const step=now=>{if(finished)return;const t=Math.min(1,(now-t0)/ms);apply(t);if(t>=1)fin();else requestAnimationFrame(step)};
 requestAnimationFrame(step);
 setTimeout(fin,ms+500);              /* safety: a WebView that pauses animation frames still removes the overlay */
}
function completeSplashOnce(overlay,instant){
 /* The core script starts this timer before later deferred feature and bank scripts finish. Never reveal a partial app. */
 if(window.__shbBooted!==true)return;
 if(splashFinalized)return;
 splashFinalized=true;
 clearTimeout(splashCompletionTimer);splashCompletionTimer=null;
 /* normally the destination was already drawn SPLASH_PRE_MS earlier; this is only the fallback */
 splashPre=true;
 if(!splashRouteDone){splashRouteDone=true;routeAfterSplash();}
 cancelSplashHaptics();
 const fin=()=>{if(overlay&&overlay.isConnected)overlay.remove();splashPre=false};
 const appEntered=()=>{try{window.dispatchEvent(new Event('shb-app-entered'))}catch(e){}};
 if(instant||!overlay||!overlay.isConnected){fin();if(mode==='app')appEntered();return}
 /* Use the same portal duration and easing as the final Onboarding -> Home hand-off. The 7 s hold has already ended. */
 if(window.shbPortalSplash&&window.shbPortalSplash(overlay,fin))return;
 splashDissolve(overlay,SPLASH_FADE_MS,()=>{fin();if(mode==='app')appEntered()});
}
function syncSplashOnForeground(){
 const overlay=document.getElementById('startupSplash');if(!overlay||splashFinalized||window.__shbBooted!==true)return;
 const r=splashDeadline-Date.now();
 if(r<=-SPLASH_FADE_MS)completeSplashOnce(overlay,true);      /* the whole hold + dissolve already passed while the app was in the background */
 else if(r<=0)completeSplashOnce(overlay);
 else if(r<=SPLASH_PRE_MS&&!splashRouteDone){splashRouteDone=true;splashPre=true;routeAfterSplash();}
}
document.addEventListener('visibilitychange',()=>{
 const el=document.getElementById('startupSplash');if(!el)return;
 el.classList.toggle('is-paused',document.hidden);
 if(document.hidden)cancelSplashHaptics();
 else{syncSplashOnForeground();if(!splashFinalized)startSplashHaptics();}
});
window.addEventListener('pageshow',syncSplashOnForeground);
window.addEventListener('focus',syncSplashOnForeground);
/* The hand-off to Onboarding / Home starts only once the ECG head has really reached the right edge (published by the splash ECG). Safety: never waits longer than ~0.8 s. */
function whenSplashEcgDone(fn){const e=window.__spEcg;if(!e||e.done||document.hidden){fn();return}let n=0;const w=()=>{if(splashFinalized)return;if(e.done||++n>50){fn();return}setTimeout(w,16)};w()}
let splashLoadAt=0;window.addEventListener('load',()=>{splashLoadAt=performance.now()});
const splashPreReady=()=>splashLoadAt>0&&performance.now()-splashLoadAt>700&&performance.now()-splashLoadAt<4000;   /* the page overrides (hologram, cards, backgrounds) are defined further down the file: drawing before 'load' produced the old plain first page */
function launchExperience(){
 /* Warm up artwork while the seven-second splash is visible. */
 try{[IMG.iconBig,IMG.icon].forEach(src=>{if(!src)return;const im=new Image();im.src=src;im.decode&&im.decode().catch(()=>{})})}catch(e){}
 try{const raw=localStorage.getItem('shbace_home_tip_index_v3');activeDailyTip=(Number(raw||'-1')+1)%5;localStorage.setItem('shbace_home_tip_index_v3',String(activeDailyTip));}catch(e){}
 const splashNode=document.getElementById('startupSplash');
 const splashEnabled=startupSplashEnabled();
 const overlay=splashEnabled?splashNode:null;
 const entryVeil=!splashEnabled?splashNode:null;
 if(entryVeil){entryVeil.classList.add('shb-app-entry-veil');entryVeil.setAttribute('aria-hidden','true');entryVeil.removeAttribute('aria-label');entryVeil.removeAttribute('role');entryVeil.style.removeProperty('--splash-bg');while(entryVeil.firstChild)entryVeil.removeChild(entryVeil.firstChild);}
 let splashAlreadyShown=false;
 if(overlay)try{splashAlreadyShown=sessionStorage.getItem(SPLASH_SESSION_KEY)==='1';if(!splashAlreadyShown)sessionStorage.setItem(SPLASH_SESSION_KEY,'1')}catch(e){}
 if(overlay&&splashAlreadyShown){
  splashFinalized=true;splashRouteDone=true;splashPre=true;
  const skipSplashAfterReload=()=>{
   if(window.__shbBooted!==true){window.setTimeout(skipSplashAfterReload,50);return}
   routeAfterSplash();
   if(overlay.isConnected)overlay.remove();
   splashPre=false;
   if(mode==='app'){try{window.dispatchEvent(new Event('shb-app-entered'))}catch(e){}}
  };
  skipSplashAfterReload();
  return;
 }
 if(!overlay){
  const routeWithoutSplash=()=>{
   routeAfterSplash();
   if(mode==='app'&&entryVeil){
    const finish=()=>{if(entryVeil.isConnected)entryVeil.remove()};
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
     let transitioned=false;
     try{transitioned=!!(window.shbPortalSplash&&window.shbPortalSplash(entryVeil,finish,{globalLayer:true}))}catch(e){}
     if(!transitioned){finish();try{window.dispatchEvent(new Event('shb-app-entered'))}catch(e){}}
    }));
   }else if(entryVeil&&entryVeil.isConnected)entryVeil.remove();
  };
  if(window.__shbBooted===true){routeWithoutSplash();return;}
  document.addEventListener('shb-scripts-ready',function(){if(window.__shbBooted===true)routeWithoutSplash()},{once:true});
  return;
 }
 /* The splash plays once per app launch session; same-session reloads resume at the destination. */
 splashDeadline=(function(){const e=window.__spEcg;return Date.now()-((e&&e.t0!==null)?Math.max(0,performance.now()-e.t0):0)})()+SPLASH_DURATION_MS;      /* end of the 7 s hold (same clock as the ECG head); the transition starts here */
 splashFinalized=false;splashRouteDone=false;spBeats=0;
 startSplashHaptics();
 const tick=()=>{
  if(splashFinalized)return;
  /* Keep the splash opaque until index.html has executed every deferred script in its declared order. */
  if(window.__shbBooted!==true){
   clearTimeout(splashCompletionTimer);
   splashCompletionTimer=window.setTimeout(tick,100);
   return;
  }
  const remaining=splashDeadline-Date.now();
  if(!splashRouteDone&&(remaining<=SPLASH_PRE_MS||splashPreReady())){splashRouteDone=true;splashPre=true;routeAfterSplash();}   /* draw Onboarding / Home under the opaque splash: as soon as every script has loaded (early, so the heavy build never lands in the last ECG sweep); 0.9 s before the end at the latest */
  if(remaining<=0){whenSplashEcgDone(()=>completeSplashOnce(overlay));return;}
  clearTimeout(splashCompletionTimer);
  splashCompletionTimer=window.setTimeout(tick,Math.max(8,splashRouteDone?remaining:Math.min(150,remaining-SPLASH_PRE_MS)));
 };
 tick();
}
/* The ONLY routing decision after the splash:  first run -> Onboarding;  already completed -> Home directly (no onboarding, no Completion). */
function routeAfterSplash(){
 const complete=onboardingDone();
 if(complete){try{const g=Number(localStorage.getItem(OB_GRADE_KEY));if(g>=1&&g<=5)selectedGrade=g;}catch(e){}}
 else{selectedGrade=null;try{localStorage.removeItem(OB_GRADE_KEY);}catch(e){}}
 if(complete){returningUser=true;appPage='subjects';
  const rv=[];if(obSetOn('obFirst'))rv.push(0);if(obSetOn('obLast'))rv.push(screenTitles.length-1);
  if(rv.length){obReplay=true;mode='preview';slide=rv[0]}else{obReplay=false;mode='app'}}
 else{obReplay=false;returningUser=false;mode='preview';slide=0;appPage='subjects';}
 setModeUI();
}
function restartFirstRun(){obReplay=false;returningUser=false;clearOnboardingState();slide=0;selectedGrade=null;demoAnswer=null;flashcardFlipped=false;demoSeconds=600;if(demoTimerHandle){clearInterval(demoTimerHandle);demoTimerHandle=null;}mode='preview';guideTab='screen';setModeUI();}

/* Expose first-run onboarding interactions only. */
Object.assign(window,{nextSlide,prevSlide,chooseDemo,selectGrade,enterAppDemo,flipFlashcard,toggleDemoTimer,showReviewSample,restartFirstRun});


/* Live ECG: one realistic beat (P wave, PR segment, Q, R, S, ST segment, T wave) repeated and scrolled; 72 bpm = 833 ms per beat */
const BEAT_MS=833;let heartTimer=null;
function ecgLive(){
 const beat=(x)=>`M${x} 75 H${x+18} C${x+26} 63 ${x+38} 63 ${x+46} 75 H${x+60} L${x+66} 82 L${x+75} 10 L${x+84} 108 L${x+91} 75 H${x+108} C${x+124} 46 ${x+150} 46 ${x+162} 75 H${x+200}`;
 let d='';for(let i=0;i<5;i++){d+=beat(i*200)+' ';}
 return `<div class="live-ecg" id="liveEcg" role="img" aria-label="Live ECG heartbeat, about 72 beats per minute"><svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ecgFade" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".16" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="ecgMask"><rect width="600" height="120" fill="url(#ecgFade)"/></mask></defs><g mask="url(#ecgMask)"><g class="scroll"><path class="trace" d="${d.trim()}"/></g></g><line class="cursor" x1="300" x2="300" y1="0" y2="120"/></svg></div>`;
}
function stopHeartbeat(){if(heartTimer){clearInterval(heartTimer);heartTimer=null;}}
function heartbeatTick(){
 const el=document.getElementById('liveEcg');
 if(!el){stopHeartbeat();return;}
 el.classList.remove('beat');void el.offsetWidth;el.classList.add('beat');
 const calm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function syncHeartbeat(){
 stopHeartbeat();
 if(!document.getElementById('liveEcg'))return;
 heartbeatTick();heartTimer=setInterval(heartbeatTick,BEAT_MS);
}
const __renderSlide=renderSlide;
renderSlide=function(){__renderSlide.apply(this,arguments);syncHeartbeat();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHeartbeat();else syncHeartbeat();});
function applyAppMode(){document.body.classList.add('app-mode');}
applyAppMode();

/* Android-only: native insets report keyboard visibility; browsers and other platforms are untouched. */
(function(){
 const shbAndroidInsets=window.ShbaceInsets;
 if(!shbAndroidInsets||typeof shbAndroidInsets.isImeVisible!=='function')return;
 const apply=function(open){document.documentElement.classList.toggle('shb-android-ime-open',!!open)};
 window.addEventListener('shbace-ime',function(event){apply(!!(event&&event.detail&&event.detail.open))});
 try{apply(shbAndroidInsets.isImeVisible())}catch(e){apply(false)}
})();

/* ===================== v8 SWIPE-ONLY ONBOARDING ===================== */
(function(){
const FN=()=>[introScreen,quizDemo,smartReviewScreen,timedTestScreen,progressScreen,gradeScreen,finishScreen];
const N=()=>screenTitles.length,reduce=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const gradeIdx=()=>FN().indexOf(gradeScreen);
const canGo=d=>d<0?obNb(-1)>=0:((obNb(1)>=0||obCanExit())&&!(slide===gradeIdx()&&(!selectedGrade||(window.gxIsBusy&&window.gxIsBusy()))));
window.SWIPE_ENABLED=false; /* onboarding swipe gesture is off; set true to bring it back */
let drag=null,busy=false,swallow=false;
/* ---------- indicators: dots + tiny chevrons (accessibility only; swiping is the main way) ---------- */
footer=function(){return `<div class="screen-foot sw-foot"><button type="button" class="sw-chev" onclick="swGo(-1)" aria-label="Previous slide" ${obNb(-1)<0?'disabled':''}>‹</button>${dots()}<button type="button" class="sw-chev" onclick="swGo(1)" aria-label="Next slide" ${(obNb(1)<0&&!obCanExit())?'disabled':''}>›</button></div>`};
function toast(t){const pc=phoneContent;pc.querySelectorAll('.sw-toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='sw-toast';e.textContent=t;pc.appendChild(e);setTimeout(()=>e.remove(),1800)}
/* ---------- v33: onboarding page change = the Home page-transition language ----------
   Outgoing page: frozen ghost (same state, same scroll position) that fades out while drifting ~10px away. Incoming page: fades in from ~10px on the other side, at the same time.
   While dragging, only the current page follows the finger (no neighbour pages are built, so a swipe never stalls on its first frame). */
const tf=x=>`translate3d(${x}px,0,0)`;
function setup(){const pc=phoneContent,cur=pc.querySelector(':scope>.screen:not(.ob-ghost)');if(!cur)return null;return{cur,W:pc.clientWidth||360}}
function place(o,dx){o.cur.style.transform=tf(dx);o.cur.style.opacity=String(1-Math.min(.4,Math.abs(dx)/o.W*.5))}
function cleanup(o){o.cur.style.transform='';o.cur.style.opacity='';o.cur.style.transition='';document.body.classList.remove('sw-dragging')}
function offsetNow(cur){try{const m=new DOMMatrix(getComputedStyle(cur).transform);return Number.isFinite(m.m41)?m.m41:0}catch(e){return 0}}
const OB_T=440;   /* v47: page change = 440 ms crossfade with a 24 px subtle slide (outgoing and incoming run at the SAME time) */
function obSnapCanvases(from,to){try{const a=from.querySelectorAll('canvas'),b=to.querySelectorAll('canvas');a.forEach((c,i)=>{const g=b[i];if(!g||!c.width||!c.height)return;g.width=c.width;g.height=c.height;g.getContext('2d').drawImage(c,0,0)})}catch(e){}}
function commit(o,dir,target){
 const pc=phoneContent,cur=o.cur,rm=reduce()||document.hidden;
 let ghost=null,times=null,bgGhost=null,obEl=null;
 const nx=(target!=null)?target:obNb(dir);
 const pwaPolish=!(window.Capacitor&&typeof window.Capacitor.isNativePlatform==='function'&&window.Capacitor.isNativePlatform());
 const obFree=()=>{try{if(obEl)obEl.style.transition=''}catch(e){}obEl=null};
 if(nx<0){cleanup(o);if(dir>0&&obCanExit())enterAppDemo();return}
 if(!rm){try{
  const dx=offsetNow(cur),op=getComputedStyle(cur).opacity||'1';
  ghost=cur.cloneNode(true);
  ghost.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));ghost.removeAttribute('id');
  ghost.classList.add('sw-pane','ob-ghost');ghost.setAttribute('aria-hidden','true');ghost.setAttribute('inert','');
  ghost.style.cssText=`left:${cur.offsetLeft}px;top:${cur.offsetTop}px;width:${cur.offsetWidth}px;height:${cur.offsetHeight}px;--gx:${dx}px;--go:${op};transform:${tf(dx)};opacity:${op}`;
  obSnapCanvases(cur,ghost);     /* a cloned <canvas> is blank: copy its pixels so the outgoing page never loses its drawing */
  if(cur.getAnimations)times=cur.getAnimations({subtree:true}).map(a=>a.currentTime);
  /* the shared Onboarding sky belongs to the .phone, not to the page: when the background itself changes (last page <-> others) keep the old one as a fading layer */
  const lastI=screenTitles.length-1;
  if(pc.hasAttribute('data-ob-final')!==(nx===lastI)||(pwaPolish&&(slide===0)!==(nx===0))){
   const ph=pc.closest('.phone'),cs=ph&&getComputedStyle(ph);
   if(cs){bgGhost=document.createElement('div');bgGhost.className='ob-bgghost';bgGhost.setAttribute('aria-hidden','true');
    bgGhost.style.cssText=`position:absolute;left:0;top:0;width:${pc.clientWidth}px;height:${pc.clientHeight}px;z-index:4;pointer-events:none;background-color:${cs.backgroundColor};background-image:${cs.backgroundImage};background-size:${cs.backgroundSize};background-position:${cs.backgroundPosition};background-repeat:${cs.backgroundRepeat}`;
    /* PWA only: preserve the page-1 backdrop while its live layer switches state. */
    if(pwaPolish){
     try{const ob=ph.querySelector(':scope>.shb-obbg');if(ob){const oc=getComputedStyle(ob),oo=parseFloat(oc.opacity)||0;
      if(oo>.01){const layer=document.createElement('i');layer.style.cssText=`position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;background-color:${oc.backgroundColor};background-image:${oc.backgroundImage};background-size:${oc.backgroundSize};background-position:${oc.backgroundPosition};background-repeat:${oc.backgroundRepeat};opacity:${oc.opacity}`;bgGhost.appendChild(layer)}
      obEl=ob;ob.style.transition='none';}}
     catch(e){}
    }
   }}
 }catch(e){ghost=null;bgGhost=null;obFree();console.error('ob ghost',e)}}
 cleanup(o);
 slide=nx;renderSlide();
 pc.classList.add('ob-still');       /* the new page does not replay its children's entrances: the page as a whole carries the transition (nothing blinks twice) */
 if(rm){obFree();return}
 try{
  const ns=pc.querySelector(':scope>.screen:not(.ob-ghost)');
  if(!ns){if(ghost)ghost=null;obFree();return}
  const fwd=dir>0;
  if(!ghost){obFree();ns.classList.add(fwd?'ob-in-r':'ob-in-l');setTimeout(()=>{try{ns.classList.remove('ob-in-r','ob-in-l')}catch(e){}},OB_T+60);return}
  ns.style.opacity='0';              /* hold the new page invisible (the frozen old page covers it) until its images are decoded: no blank frame, no pop-in */
  if(bgGhost)pc.appendChild(bgGhost);
  pc.appendChild(ghost);
  try{const ga=ghost.getAnimations?ghost.getAnimations({subtree:true}):[];
   if(times&&ga.length===times.length)ga.forEach((a,i)=>{try{a.pause();if(times[i]!=null)a.currentTime=times[i]}catch(e){}});   /* freeze every looping/entrance animation exactly where it was */
   else ga.forEach(a=>{try{a.finish()}catch(e){try{a.pause()}catch(_){}}})}catch(e){}
  let started=false;
  const start=()=>{if(started)return;started=true;
   ns.style.opacity='';
   ghost.classList.add(fwd?'ob-out-l':'ob-out-r');
   if(bgGhost)bgGhost.classList.add('ob-bg-out');
   ns.classList.add(fwd?'ob-in-r':'ob-in-l');
   let cleaned=false;
   const clean=()=>{if(cleaned)return;cleaned=true;try{ghost.remove()}catch(e){}try{bgGhost&&bgGhost.remove()}catch(e){}obFree();try{ns.classList.remove('ob-in-r','ob-in-l')}catch(e){}};
   if(!pwaPolish){setTimeout(clean,OB_T+60);return}
   /* PWA only: wait for actual animation completion; keep a safety timeout for interrupted animations. */
   try{const animations=[].concat(ghost.getAnimations?ghost.getAnimations():[],bgGhost&&bgGhost.getAnimations?bgGhost.getAnimations():[],ns.getAnimations?ns.getAnimations():[]);
    if(animations.length)Promise.all(animations.map(a=>a.finished.catch(()=>{}))).then(()=>requestAnimationFrame(clean));
    else setTimeout(clean,OB_T+60);
   }catch(e){setTimeout(clean,OB_T+60)}
   setTimeout(clean,OB_T+900)};
  try{const imgs=[...ns.querySelectorAll('img')].filter(i=>i.decode&&!(i.complete&&i.naturalWidth));
   if(imgs.length){Promise.all(imgs.map(i=>i.decode().catch(()=>{}))).then(start);setTimeout(start,pwaPolish?220:90)}else requestAnimationFrame(start)}catch(e){start()}
 }catch(e){console.error('ob transition',e)}
}
function settle(o,dx,commitDir){busy=true;
 if(commitDir){try{commit(o,commitDir)}finally{setTimeout(()=>{busy=false},reduce()?0:OB_T+130)}return}
 const dur=reduce()?0:220;o.cur.style.transition=`transform ${dur}ms cubic-bezier(.22,.8,.25,1),opacity ${dur}ms ease`;
 requestAnimationFrame(()=>{place(o,0);setTimeout(()=>{cleanup(o);busy=false},dur+30)})}
/* programmatic move (chevrons, keyboard, Android back via history) uses the same transition */
window.swJump=function(i){if(busy||drag||mode!=='preview'||splashHolding()||i===slide)return;const o=setup();if(!o){slide=i;renderSlide();return}busy=true;try{commit(o,i>slide?1:-1,i)}finally{setTimeout(()=>{busy=false},reduce()?0:OB_T+130)}};
window.swGo=function(d){if(busy||drag||mode!=='preview'||splashHolding())return;if(!canGo(d)){if(d>0&&slide===gradeIdx()&&!selectedGrade)toast('Choose your grade to continue');return}
 const o=setup();if(!o)return;busy=true;try{commit(o,d>0?1:-1)}finally{setTimeout(()=>{busy=false},reduce()?0:OB_T+130)}};
/* ---------- pointer handling (touch + mouse + pen) ---------- */
const pc=phoneContent;
pc.addEventListener('pointerdown',e=>{if(!window.SWIPE_ENABLED||busy||mode!=='preview'||splashHolding()||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
 if(e.clientX<24||e.clientX>innerWidth-24)return; /* leave the Android edge-back gesture to the system */
 if(e.target.closest('input,textarea,select,[data-noswipe]'))return;
 drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,lx:e.clientX,lt:e.timeStamp,v:0,locked:false,o:null,dx:0}});
pc.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x0,dy=e.clientY-d.y0;
 if(!d.locked){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){drag=null;return} /* vertical scroll wins */
  if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.15)return;
  d.o=setup();if(!d.o){drag=null;return}d.locked=true;document.body.classList.add('sw-dragging');try{pc.setPointerCapture(e.pointerId)}catch(x){}}
 const dt=e.timeStamp-d.lt;if(dt>0){d.v=.8*d.v+.2*((e.clientX-d.lx)/dt)}d.lx=e.clientX;d.lt=e.timeStamp;
 let x=dx;const dir=dx<0?1:-1;if(!canGo(dir))x=dx*.22; /* rubber-band at the ends / before the grade is chosen */
 d.dx=dx;place(d.o,x)});
function release(e,cancel){const d=drag;if(!d||(e&&e.pointerId!==d.id))return;drag=null;if(!d.locked)return;
 try{pc.releasePointerCapture(d.id)}catch(x){}swallow=true;setTimeout(()=>{swallow=false},60);
 const dir=d.dx<0?1:-1,ok=canGo(dir),W=d.o.W;
 if(!ok&&dir>0&&slide===gradeIdx()&&!selectedGrade&&Math.abs(d.dx)>40)toast('Choose your grade to continue');
 const commit=!cancel&&ok&&(Math.abs(d.dx)>W*.2||Math.abs(d.v)>.5&&Math.sign(d.v)===Math.sign(d.dx));
 settle(d.o,d.dx*(ok?1:.22),commit?dir:0)}
pc.addEventListener('pointerup',e=>release(e,false));pc.addEventListener('pointercancel',e=>release(e,true));
pc.addEventListener('click',e=>{if(swallow){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('keydown',e=>{if(mode!=='preview'||splashHolding()||e.target.closest&&e.target.closest('input,textarea,select'))return;if(e.key==='ArrowRight')swGo(1);else if(e.key==='ArrowLeft')swGo(-1)});
})();

/* ===================== v8 LIVE FEATURE SLIDES ===================== */
const SWX={raf:0,stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;this.on=false}};
const swReduce=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const swFmt=n=>Number(n).toLocaleString('en-US');
function swStats(){let d=null;try{d=window.__shbStats&&window.__shbStats()}catch(e){}return d||{bankTotal:0,answered:0,correct:0,accuracy:null,completion:0,topicsTotal:0,topicsStarted:0,topicsDone:0,studyMs:0,sessions:0}}
const swHuman=ms=>{const m=Math.round(ms/60000);return ms<60000?(Math.round(ms/1000)+'s'):(m<60?m+'m':Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m')};
/* ---- Study Timer slide ---- */
const SWT_TOTAL=25*60;
const SWT_CHRONO=(()=>{let t='';for(let i=0;i<60;i++){const mj=i%5===0,a=i*Math.PI/30,r1=mj?90.5:93.5,r2=98,X=r=>(100+r*Math.sin(a)).toFixed(2),Y=r=>(100-r*Math.cos(a)).toFixed(2);
 t+='<line class="swt-tk'+(mj?' mj':'')+'" x1="'+X(r1)+'" y1="'+Y(r1)+'" x2="'+X(r2)+'" y2="'+Y(r2)+'"/>'}
 return '<defs><linearGradient id="swtBz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b4dff"/><stop offset=".5" stop-color="#35e6ff"/><stop offset="1" stop-color="#2f8bff"/></linearGradient><linearGradient id="swtMt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc4ff"/><stop offset="1" stop-color="#1d3f9c"/></linearGradient></defs>'+
 '<circle class="swt-bz" cx="100" cy="100" r="100.5"/>'+t+'<rect class="swt-mt" x="90" y="-9" width="20" height="10" rx="2.5"/>'+
 '<g transform="rotate(60 100 100)"><rect class="swt-mt" x="93" y="-7" width="14" height="9" rx="2.5"/></g><g transform="rotate(120 100 100)"><rect class="swt-mt" x="93" y="-7" width="14" height="9" rx="2.5"/></g>'})();
function timedTestScreen(){const st=swStats();
 const C=2*Math.PI*84;
 const real=st.sessions?`<b>${swHuman(st.studyMs)}</b> studied across <b>${st.sessions}</b> session${st.sessions===1?'':'s'} so far.`:`Your first session starts when you tap <b>Start</b> on the Study Timer bar inside the <b>Question Bank</b>.`;
 return screenShell(`<div class="screen-kicker sw-in" style="--i:0">STUDY TIMER</div><div class="screen-heading sw-in" style="--i:1">Time every study session.</div><p class="hero-sub sw-in" style="--i:2">See exactly how long you really study. Pause whenever you need — paused time is never counted.</p>
 <div class="swt-wrap sw-in" id="swtWrap" style="--i:3"><svg viewBox="0 0 200 200" aria-hidden="true" style="overflow:visible"><defs><linearGradient id="swtG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#27d3ff"/><stop offset="1" stop-color="#2f8bff"/></linearGradient></defs>
  ${SWT_CHRONO}
  <circle cx="100" cy="100" r="84" fill="none" stroke="rgba(94,182,255,.14)" stroke-width="10"/>
  <circle id="swtArc" cx="100" cy="100" r="84" fill="none" stroke="url(#swtG)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="0" transform="rotate(-90 100 100)"/>
  <g id="swtKnob" style="transform-origin:100px 100px"><circle cx="100" cy="16" r="6.5" fill="#eaf6ff"/><circle cx="100" cy="16" r="11" fill="rgba(39,211,255,.28)"/></g><g id="swtHand" style="transform-origin:100px 100px"><line class="swt-hn" x1="100" y1="112" x2="100" y2="8"/><circle class="swt-hb" cx="100" cy="100" r="4"/></g></svg>
  <div class="swt-center"><b class="swt-digits" id="swtDigits">25:00</b><small>FOCUS SESSION</small><span class="swt-state"><i></i><span id="swtState">Studying · counting</span></span></div>
  <div class="sw-fchip sw-glass" style="left:-14px;top:14%;animation-delay:-1.2s">❚❚ Pause-safe</div><div class="sw-fchip sw-glass" style="right:-14px;bottom:12%">✓ Saved</div></div>
 <div class="swt-btns sw-in" style="--i:4"><button type="button" class="swt-btn" id="swtBtn" data-noswipe onclick="swtToggle()"><span id="swtBtnIc">❚❚</span><span id="swtBtnTx">Pause</span></button></div>
 <div class="swt-split sw-in" style="--i:5"><div class="sw-glass"><b id="swtActive">00:00</b><small>ACTIVE TIME</small></div><div class="sw-glass"><b id="swtPaused">00:00</b><small>PAUSED · NOT COUNTED</small></div></div>
 <div class="swt-real sw-glass sw-in" style="--i:6">${real}</div>${footer()}`,'swt')}
const swt={active:0,paused:0,run:true,last:0};
function swtRender(){const t=Math.max(0,SWT_TOTAL-swt.active/1000),C=2*Math.PI*84,arc=document.getElementById('swtArc');if(!arc)return false;
 arc.style.strokeDashoffset=String(C*(1-t/SWT_TOTAL));const k=document.getElementById('swtKnob');if(k)k.style.transform=`rotate(${(1-t/SWT_TOTAL)*360}deg)`;const hd=document.getElementById('swtHand');if(hd)hd.style.transform='rotate('+((swt.active/1000%60)*6)+'deg)';
 const f=m=>{const s=Math.floor(m/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
 const set=(id,v)=>{const e=document.getElementById(id);if(e&&e.textContent!==v)e.textContent=v};
 set('swtDigits',f(Math.ceil(t)*1000));set('swtActive',f(swt.active));set('swtPaused',f(swt.paused));return true}
function swtLoop(now){if(!swtRender()){SWX.raf=0;return}const d=Math.min(100,now-swt.last);swt.last=now;
 if(!document.hidden){if(swt.run){swt.active+=d;if(swt.active>=SWT_TOTAL*1000){swt.active=0;swt.paused=0}}else swt.paused+=d}
 SWX.raf=requestAnimationFrame(swtLoop)}
function swtToggle(){swt.run=!swt.run;const w=document.getElementById('swtWrap'),sc=w&&w.closest('.swt');if(sc)sc.classList.toggle('swt-paused',!swt.run);
 const q=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};q('swtBtnIc',swt.run?'❚❚':'▶');q('swtBtnTx',swt.run?'Pause':'Resume');q('swtState',swt.run?'Studying · counting':'Paused · not counting')}
function swtStart(){swt.active=0;swt.paused=0;swt.run=true;swt.last=performance.now();swtRender();SWX.raf=requestAnimationFrame(swtLoop)}
/* ---- Study Statistics slide (real numbers; honest start state) ---- */
/* Onboarding preview only: illustrative numbers. They are computed here, shown here, and never written to any store or mixed with real statistics. */
function swsSample(){const r=swStats(),bank=r.bankTotal||0,ans=Math.round(bank*.46);
 return {bankTotal:bank,answered:ans,correct:Math.round(ans*.82),accuracy:82,completion:bank?Math.round(ans/bank*100):0,topicsTotal:r.topicsTotal,topicsStarted:Math.ceil(r.topicsTotal*.55),topicsDone:Math.floor(r.topicsTotal*.2),studyMs:45720000,sessions:0}}
function progressScreen(){const st=swsSample(),C=2*Math.PI*64,empty=false;
 const acc=st.accuracy===null?'—':st.accuracy+'%';
 return screenShell(`<div class="screen-kicker sw-in" style="--i:0">STUDY STATISTICS</div><div class="screen-heading sw-in" style="--i:1">Watch yourself improve.</div><p class="hero-sub sw-in" style="--i:2">Sample numbers, for preview only — this is how your Statistics will look and glow.</p>
 <div class="sws-ringwrap sw-in" id="swsWrap" style="--i:3"><svg viewBox="0 0 160 160" aria-hidden="true"><defs><linearGradient id="swsG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#27d3ff"/><stop offset="1" stop-color="#2f8bff"/></linearGradient></defs>
  <circle cx="80" cy="80" r="64" fill="none" stroke="rgba(94,182,255,.16)" stroke-width="12"/>
  ${true?`<g class="sws-glint"><path d="M80 16 A64 64 0 0 1 120 28" fill="none" stroke="rgba(39,211,255,.55)" stroke-width="3" stroke-linecap="round"/></g>`:''}
  <circle id="swsArc" cx="80" cy="80" r="64" fill="none" stroke="url(#swsG)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}" transform="rotate(-90 80 80)"/></svg>
  <div class="sws-center"><div class="sws-pct"><span id="swsPct" data-to="${st.completion}">0</span><sup>%</sup></div><small>OF THE BANK</small></div></div>
 <div class="sws-cap sw-in" style="--i:4"><b id="swsAns" data-to="${st.answered}">0</b> of <b>${swFmt(st.bankTotal)}</b> questions answered</div>
 <div class="sws-cards"><div class="sws-card sw-glass sw-in" style="--i:5"><b data-cnt="${st.answered}">0</b><small>ANSWERED</small></div><div class="sws-card sw-glass sw-in" style="--i:6"><b ${st.accuracy===null?'':`data-cnt="${st.accuracy}" data-suf="%"`}>${st.accuracy===null?'—':'0%'}</b><small>ACCURACY</small>${st.accuracy===null?'<em>after your first answer</em>':''}</div><div class="sws-card sw-glass sw-in" style="--i:7"><b>${swHuman(st.studyMs)}</b><small>STUDY TIME</small></div></div>
 <div class="sws-mini sw-in" style="--i:8"><div class="sws-mr sw-glass"><svg viewBox="0 0 60 60" aria-hidden="true"><circle class="t" cx="30" cy="30" r="24"/><circle class="a" data-ring="86" cx="30" cy="30" r="24" stroke-dasharray="150.80" stroke-dashoffset="150.80"/></svg><div><b data-cnt="6" data-suf=" days">0</b><small>STUDY STREAK</small></div></div><div class="sws-mr sw-glass"><svg viewBox="0 0 60 60" aria-hidden="true"><circle class="t" cx="30" cy="30" r="24"/><circle class="a" data-ring="70" cx="30" cy="30" r="24" stroke-dasharray="150.80" stroke-dashoffset="150.80"/></svg><div><b data-cnt="70" data-suf="%">0</b><small>DAILY GOAL</small></div></div></div>
 <div class="sws-note sw-in" style="--i:9">Sample data for this preview only — never saved, never mixed with your real statistics.</div>${footer()}`,'sws')}
function swsStart(){const C=2*Math.PI*64,st=swsSample(),arc=document.getElementById('swsArc');if(!arc)return;const to=st.completion,dur=swReduce()?0:1400;
 const t0=performance.now();const step=now=>{const el=document.getElementById('swsArc');if(!el){SWX.raf=0;return}const p=dur?Math.min(1,(now-t0)/dur):1,e=1-Math.pow(1-p,3);
  el.style.strokeDashoffset=String(C*(1-(to/100)*e));
  const g=(id,v)=>{const x=document.getElementById(id);if(x)x.textContent=String(Math.round(v*e))};g('swsPct',to);
  document.querySelectorAll('.sws [data-cnt]').forEach(n=>{n.textContent=swFmt(Math.round(Number(n.dataset.cnt)*e))+(n.dataset.suf||'')});
  const a=document.getElementById('swsAns');if(a)a.textContent=swFmt(Math.round(st.answered*e));document.querySelectorAll('.sws [data-ring]').forEach(c=>{const L=2*Math.PI*Number(c.getAttribute('r'));c.style.strokeDashoffset=String(L*(1-(Number(c.dataset.ring)/100)*e))});
  if(p<1)SWX.raf=requestAnimationFrame(step);else SWX.raf=0};
 SWX.raf=requestAnimationFrame(step)}
/* every time a slide is drawn: stop whatever the previous slide was animating, then start this slide's live motion (never moves to another slide) */
const __swRender=renderSlide;renderSlide=function(){SWX.stop();__swRender.apply(this,arguments);try{if(document.getElementById('swtWrap'))swtStart();else if(document.getElementById('swsWrap'))swsStart()}catch(e){console.error(e)}};
Object.assign(window,{swtToggle});

launchExperience();
