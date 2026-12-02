
/* returning students go straight to Home: migrate legacy data once, then prepare state BEFORE the splash fades */
(function(){obMigrateExistingStudent();try{const g=Number(localStorage.getItem(OB_GRADE_KEY));if(g>=1&&g<=5)selectedGrade=g}catch(e){}
if(onboardingDone()){returningUser=true;if(!obReplay)mode='app';appPage='subjects'}})();   /* v47: never override the route already chosen from the saved switches (session-resume path routes before this line runs) */
const J=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const DR2=[['Learn',[['Subjects','subjects','<rect x=\"4\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"13\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"4\" y=\"13\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"13\" y=\"13\" width=\"7\" height=\"7\" rx=\"1.5\"/>'],['Question bank','questions','<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M9 8h6M9 12h6M9 16h4\"/>'],['Quiz mode','quiz','<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>'],['Search','search','<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>']]],
['Review',[['Saved questions',0,'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'],['Wrong answers',0,'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'],['Smart review','review','<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>','12'],['Reported questions',0,'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>']]],
['Progress',[['Statistics','stats','<path d="M5 20V10M12 20V4M19 20v-7"/>'],['Pinned','pinned','<path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/>']]],
['Account and help',[['Notifications',0,'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>','2'],['Changelog',0,'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'],['About',0,'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>'],['Contact and feedback',0,'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'],['Rate this app',0,'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/>'],['Settings',0,'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>']]]];
function toggleDrawer(f){const ph=document.querySelector('.phone');let d=document.getElementById('drawer');
if(!d){ph.insertAdjacentHTML('beforeend','<div id="drawerBk" class="drawer-bk" onclick="toggleDrawer(false)"></div><aside id="drawer" class="drawer" aria-label="Main menu"></aside>');d=document.getElementById('drawer')}
const o=f===undefined?!d.classList.contains('open'):f;
if(o){const act=({specialties:'subjects',topics:'subjects',quizrun:'quiz',quizresult:'quiz'})[appPage]||appPage;
d.innerHTML=`<div class="dr-top2"><img class="dr2-ic" src="${ICON_SRC}" alt=""><div class="dr2-t"><b>Shbace Medical</b><span class="dr2-v">03</span><small>MEDICAL QUESTION BANK</small></div></div>
<div class="dr-me" role="button" tabindex="0" onclick="appPage='grade';renderAppDemo();toggleDrawer(false)" style="cursor:pointer"><div><span style="color:#edf4fb">${selectedGrade?'Grade '+selectedGrade:'Your study'}</span><span>36% complete</span></div><div class="bar"><i></i></div></div>
<div class="dr-body">${DR2.map(([g,a])=>`<div class="dl">${g}</div>${a.filter(x=>x[0]!=='Reported questions'||REPORT_ERROR_ENABLED).map(([n,p,ic,nb])=>`<button class="di${act===p?' active':''}${p?'':' soon'}" onclick="${p?`appPage='${p}';renderAppDemo();`:''}toggleDrawer(false)">${J(ic)}<span>${n}</span>${nb?`<span class="nb hot">${nb}</span>`:''}</button>`).join('')}`).join('')}
<div class="dl">SPECIAL PROJECT</div>
<button class="di shb-pal-entry" type="button" dir="rtl" aria-label="فلسطين" onclick="window.PalPage&&window.PalPage.open()">
<span class="pal-entry-mark" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><clipPath id="cb"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#cb)"><rect width="100" height="34" fill="#111"/><rect y="33" width="100" height="34" fill="#fff"/><rect y="66" width="100" height="34" fill="#007a3d"/><path d="M0 0L52 50 0 100z" fill="#ce1126"/></g></svg></span><span>فلسطين</span>
</button>
</div>
<div class="dr-foot"><b>${ownerName}</b><br><span style="color:#8fc6ff">5th-Year Medical Student · University of Tripoli</span><br>${ownerLine}</div>`}
d.classList.toggle('open',o);document.getElementById('drawerBk').classList.toggle('show',o)}
