
/* Motion v2: tactile press feedback + paired page transitions. Nothing here delays a click or a render. */
(function(){
 var SEL='button,[onclick],[role="button"],summary',SKIP='#startupSplash,.drawer-bk,.mj-node,.gx-step,input,select,textarea,.pr-no';
 var cur=null;
 function reduce(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
 function target(e){var t=e.target&&e.target.closest?e.target.closest(SEL):null;
  if(!t||t.disabled||t.closest(SKIP)||!t.closest('.phone'))return null;
  var r=t.getBoundingClientRect();if(r.height>320||t.querySelector('.screen'))return null;
  try{if(getComputedStyle(t).transform!=='none')return null}catch(_){return null}
  t.__lg=r.width>240||r.height>110;return t}
 function down(t){if(!t)return;t.classList.remove('pr-up');t.classList.toggle('pr-lg',!!t.__lg);t.classList.add('pr-down');cur=t}
 /* the press frame starts on pointerdown itself (touch included); a scroll start fires pointercancel, which undoes it without a bounce */
 document.addEventListener('pointerdown',function(e){down(target(e))},{passive:true});
 function release(cancel){var t=cur;cur=null;if(!t)return;
  t.classList.remove('pr-down');
  if(cancel)return;
  t.classList.add('pr-up');t.addEventListener('animationend',function(){t.classList.remove('pr-up','pr-lg')},{once:true})}
 document.addEventListener('pointerup',function(){release(false)},{passive:true});
 document.addEventListener('pointercancel',function(){release(true)},{passive:true});

 /* ---- page transitions: wrap the app's single render entry point ----
    The outgoing page is frozen as a ghost (same scroll offset) that fades out and drifts 10px away while the real
    incoming page fades in from 10px on the other side, at the same time. Header and bottom bar are never animated. */
 var TABS=['subjects','search','quiz','review','stats'],last=null,stack=[],scrolls={},ghostTimer=0,base=window.renderAppDemo,topicPending=null,topicOrigin=null;
 if(typeof base!=='function')return;
 function shell(){var pc=document.getElementById('phoneContent');return pc?pc.querySelector(':scope>.screen.app-shell'):null}
 function dropGhosts(){clearTimeout(ghostTimer);document.querySelectorAll('.pg-ghost').forEach(function(g){g.remove()})}
 document.addEventListener('click',function(e){
  if(reduce()||typeof mode==='undefined'||mode!=='app'||appPage!=='topics')return;
  var card=e.target&&e.target.closest?e.target.closest('.tpc[data-topic-spec][data-topic-id]'):null;
  if(!card||(e.target.closest&&e.target.closest('.pinb')))return;
  var r=card.getBoundingClientRect(),copy=card.cloneNode(true);
  copy.classList.remove('pr-down','pr-up','pr-lg');copy.setAttribute('aria-hidden','true');
  try{copy.inert=true}catch(_){}
  if(copy.querySelectorAll)copy.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});
  topicPending={spec:card.getAttribute('data-topic-spec'),id:card.getAttribute('data-topic-id'),rect:{left:r.left,top:r.top,width:r.width,height:r.height},node:copy};
 },true);
 window.renderAppDemo=function(){
  var page=(typeof mode!=='undefined'&&mode==='app')?appPage:null,prior=last,dir=0,ghost=null,gBox=null,gTop=0;
  var topicForward=!!(topicPending&&page==='questions'&&last==='topics'&&!reduce()),topicBack=!!(topicOrigin&&page==='topics'&&last==='questions'&&!reduce());
  try{
   dropGhosts();
   var osh=page&&last?shell():null,osc=osh&&osh.querySelector(':scope>.app-scroll');
   if(osc)scrolls[last]=osc.scrollTop;
   if(page&&last&&page!==last&&!document.hidden){
    var ti=TABS.indexOf(page),tl=TABS.indexOf(last);
    if(ti>-1&&tl>-1){dir=ti>tl?1:-1;stack=[]}
    else if(stack.length&&stack[stack.length-1]===page){stack.pop();dir=-1}
    else if(ti>-1){stack=[];dir=-1}
    else{stack.push(last);if(stack.length>14)stack.shift();dir=1}
    if(dir&&osc&&!reduce()){
     var a=osh.getBoundingClientRect(),b=osc.getBoundingClientRect();
     ghost=document.createElement('div');ghost.className='app-scroll pg-ghost';ghost.setAttribute('aria-hidden','true');
     try{ghost.inert=true}catch(_){}
     Array.prototype.forEach.call(osc.childNodes,function(n){var c=n.cloneNode(true);if(c.querySelectorAll){c.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});if(c.removeAttribute)c.removeAttribute('id')}ghost.appendChild(c)});
     ghost.style.cssText='left:'+(b.left-a.left)+'px;top:'+(b.top-a.top)+'px;width:'+b.width+'px;height:'+b.height+'px';
     gTop=osc.scrollTop}}
  }catch(e){ghost=null;console.error('transition prep',e)}
  var out=base.apply(this,arguments);
  try{
   last=page;
   var nsh=shell(),nsc=nsh&&nsh.querySelector(':scope>.app-scroll:not(.pg-ghost)');
   if(dir<0&&nsc&&scrolls[page])nsc.scrollTop=scrolls[page];
   if(topicForward&&nsc&&!document.hidden){
    dropGhosts();nsc.classList.remove('pg-in-r','pg-in-l');
    var src=topicPending.rect,shellBox=nsh.getBoundingClientRect(),dest=nsc.getBoundingClientRect(),overlay=topicPending.node;
    overlay.classList.add('pg-topic-card');overlay.style.left=(src.left-shellBox.left)+'px';overlay.style.top=(src.top-shellBox.top)+'px';
    overlay.style.width=src.width+'px';overlay.style.height=src.height+'px';overlay.style.margin='0';overlay.style.transformOrigin='top left';overlay.style.zIndex='30';overlay.style.pointerEvents='none';nsh.appendChild(overlay);
    nsc.style.opacity='0';var dx=dest.left-src.left,dy=dest.top-src.top,sx=dest.width/src.width,sy=dest.height/src.height;
    requestAnimationFrame(function(){try{
     var a=overlay.animate([{transform:'translate(0px,0px) scale(1,1)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',opacity:.78}],{duration:420,easing:'cubic-bezier(.2,.75,.25,1)',fill:'forwards'});
     a.onfinish=function(){overlay.remove()};
     var f=nsc.animate([{opacity:0},{opacity:1}],{duration:210,delay:150,easing:'ease-out',fill:'forwards'});f.onfinish=function(){nsc.style.opacity='';f.cancel()};
    }catch(_){overlay.remove();nsc.style.opacity=''}});
    topicOrigin={spec:topicPending.spec,id:topicPending.id};topicPending=null;
   }else if(topicBack&&nsc&&ghost&&!document.hidden){
    nsc.classList.remove('pg-in-r','pg-in-l');
    var cards=nsc.querySelectorAll('.tpc[data-topic-spec][data-topic-id]'),destCard=null;
    Array.prototype.forEach.call(cards,function(c){if(c.getAttribute('data-topic-spec')===topicOrigin.spec&&c.getAttribute('data-topic-id')===topicOrigin.id)destCard=c});
    if(destCard){
     nsh.insertBefore(ghost,nsh.querySelector(':scope>.app-nav')||null);ghost.scrollTop=gTop;ghost.style.transformOrigin='top left';
     var from=ghost.getBoundingClientRect(),to=destCard.getBoundingClientRect(),tx=to.left-from.left,ty=to.top-from.top,tw=to.width/from.width,th=to.height/from.height;
     var a=ghost.animate([{transform:'translate(0px,0px) scale(1,1)',opacity:1},{transform:'translate('+tx+'px,'+ty+'px) scale('+tw+','+th+')',opacity:.82}],{duration:400,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
     a.onfinish=function(){ghost.remove()};
    }else{nsc.classList.add('pg-in-l');nsc.addEventListener('animationend',function(){nsc.classList.remove('pg-in-l')},{once:true});nsh.insertBefore(ghost,nsh.querySelector(':scope>.app-nav')||null);ghost.classList.add('pg-out-r');ghost.scrollTop=gTop;ghostTimer=setTimeout(function(){ghost.remove()},260)}
    topicOrigin=null;
   }else if(dir&&nsc&&!reduce()){
    nsc.classList.add(dir>0?'pg-in-r':'pg-in-l');
    nsc.addEventListener('animationend',function(){nsc.classList.remove('pg-in-r','pg-in-l')},{once:true});
    if(ghost){ghost.classList.add(dir>0?'pg-out-l':'pg-out-r');nsh.insertBefore(ghost,nsh.querySelector(':scope>.app-nav')||null);ghost.scrollTop=gTop;
     ghostTimer=setTimeout(function(){ghost.remove()},260)}
   }else if(dir<0&&nsc&&scrolls[page]){nsc.scrollTop=scrolls[page]}
   if(page!==prior&&!topicForward&&!topicBack&&(page!=='questions'||prior!=='topics'))topicOrigin=null;
  }catch(e){console.error('transition',e)}
  return out};
})();
