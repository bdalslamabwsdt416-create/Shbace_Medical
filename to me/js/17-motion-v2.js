/* Motion v3: tactile press feedback and a lightweight incoming-page transition.
   The previous route is never cloned, so embedded pages/iframes cannot flash above the next view.
   Scroll restoration remains owned by the route-aware scroll controller in js/22. */
(function(){
 'use strict';
 var SEL='button,[onclick],[role="button"],summary';
 var SKIP='#startupSplash,.drawer-bk,.mj-node,.gx-step,input,select,textarea,.pr-no';
 var cur=null;
 function reduce(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
 function target(e){
  var t=e.target&&e.target.closest?e.target.closest(SEL):null;
  if(!t||t.disabled||t.closest(SKIP)||!t.closest('.phone'))return null;
  var r=t.getBoundingClientRect();if(r.height>320||t.querySelector('.screen'))return null;
  try{if(getComputedStyle(t).transform!=='none')return null}catch(_){return null}
  t.__lg=r.width>240||r.height>110;return t
 }
 function down(t){if(!t)return;t.classList.remove('pr-up');t.classList.toggle('pr-lg',!!t.__lg);t.classList.add('pr-down');cur=t}
 document.addEventListener('pointerdown',function(e){down(target(e))},{passive:true});
 function release(cancel){
  var t=cur;cur=null;if(!t)return;t.classList.remove('pr-down');if(cancel)return;
  t.classList.add('pr-up');
  t.addEventListener('animationend',function(){t.classList.remove('pr-up','pr-lg')},{once:true})
 }
 document.addEventListener('pointerup',function(){release(false)},{passive:true});
 document.addEventListener('pointercancel',function(){release(true)},{passive:true});
 var base=window.renderAppDemo;if(typeof base!=='function')return;
 var lastPage=(typeof mode!=='undefined'&&mode==='app')?String(appPage||''):null;
 function activeScroller(){
  var pc=document.getElementById('phoneContent');
  var shell=pc&&pc.querySelector(':scope>.screen.app-shell');
  return shell&&shell.querySelector(':scope>.app-scroll')
 }
 window.renderAppDemo=function(){
  var next=(typeof mode!=='undefined'&&mode==='app')?String(appPage||''):null;
  var changed=!!(next&&lastPage&&next!==lastPage&&!document.hidden&&!reduce());
  var result=base.apply(this,arguments);
  if(next)lastPage=next;
  if(changed){
   try{
    var el=activeScroller();
    if(el){el.classList.remove('pg-in-r');el.classList.add('pg-in-r');el.addEventListener('animationend',function(){el.classList.remove('pg-in-r')},{once:true})}
   }catch(e){console.warn('Page transition skipped',e)}
  }
  return result
 };
})();