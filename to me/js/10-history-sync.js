/* SHBACE Medical · app history and scroll restoration.
   Keep in-app Back aligned with the browser history so one Back action cannot
   append a duplicate page and make the next Back reopen the page just left. */
(function(){
'use strict';
let last='';
let sequence=0;
let stack=[];
let scrollSaveQueued=false;
let restoringPop=false;

const marker='__shbaceHistory';
const collection=()=>String(window.__SHB_PED_COLLECTION__||'');
const collectionSystem=()=>String(window.__SHB_PED_COLLECTION_SYSTEM__||'');
function questionState(){
 const q=(window.__SHB_BRIDGE&&window.__SHB_BRIDGE.qs)||window.__qs;
 if(!q||typeof q!=='object')return null;
 const out={};
 ['spec','topic','filter','tag','idx','view','lim','sort'].forEach(function(k){
  if(Object.prototype.hasOwnProperty.call(q,k))out[k]=q[k];
 });
 return out;
}
function restoreQuestionState(saved){
 if(!saved||typeof saved!=='object')return;
 const q=(window.__SHB_BRIDGE&&window.__SHB_BRIDGE.qs)||window.__qs;
 if(!q||typeof q!=='object')return;
 ['spec','topic','filter','tag','idx','view','lim','sort'].forEach(function(k){
  if(Object.prototype.hasOwnProperty.call(saved,k))q[k]=saved[k];
 });
}
const key=()=>{
 const base=mode+'|'+slide+'|'+appPage+'|'+collection();
 if(mode==='app'&&appPage==='topics'){
  const q=questionState()||{};
  return base+'|'+String(q.spec||'')+'|'+collectionSystem();
 }
 return base;
};

function scrollHost(){
 const phone=document.getElementById('phoneContent');
 return (phone&&phone.querySelector('.app-scroll'))||
        document.querySelector('#phoneContent .app-scroll')||
        phone||
        document.scrollingElement||
        document.documentElement;
}
function readScroll(){
 const host=scrollHost();
 const phone=document.getElementById('phoneContent');
 return {
  appY:host&&host!==phone?Number(host.scrollTop)||0:null,
  phoneY:phone?Number(phone.scrollTop)||0:null,
  windowY:Number(window.scrollY)||0
 };
}
function makeState(){
 return {__shbaceHistory:1,id:++sequence,m:mode,s:slide,p:appPage,c:collection(),
  cs:collectionSystem(),q:questionState(),scroll:readScroll()};
}
function saveCurrentScroll(){
 if(restoringPop)return;
 try{
  const current=history.state;
  const top=stack[stack.length-1];
  if(!current||current[marker]!==1||!top||current.id!==top.id)return;
  const updated=Object.assign({},current,{scroll:readScroll()});
  history.replaceState(updated,'');
  stack[stack.length-1]=updated;
 }catch(_){}
}
function queueScrollSave(){
 if(scrollSaveQueued)return;
 scrollSaveQueued=true;
 const run=function(){scrollSaveQueued=false;saveCurrentScroll();};
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(run);
 else setTimeout(run,16);
}
function snap(replace){
 const k=key();
 try{
  if(!stack.length){
   const initial=makeState();
   history.replaceState(initial,'');
   stack.push(initial);
   last=k;
   return;
  }
  if(replace){
   const updated=makeState();
   history.replaceState(updated,'');
   stack[stack.length-1]=updated;
   last=k;
   return;
  }
  if(k===last)return;
  const next=makeState();
  history.pushState(next,'');
  stack.push(next);
  last=k;
 }catch(_){}
}
function restoreScroll(saved){
 if(!saved||typeof saved!=='object')return;
 const apply=function(){
  const host=scrollHost();
  const phone=document.getElementById('phoneContent');
  try{if(host&&host!==phone&&Number.isFinite(saved.appY))host.scrollTop=saved.appY;}catch(_){}
  try{if(phone&&Number.isFinite(saved.phoneY))phone.scrollTop=saved.phoneY;}catch(_){}
  try{if(Number.isFinite(saved.windowY))window.scrollTo(0,saved.windowY);}catch(_){}
 };
 const frame=typeof requestAnimationFrame==='function'?requestAnimationFrame:function(fn){setTimeout(fn,16);};
 frame(function(){apply();frame(apply);});
 setTimeout(apply,90);
}

window.__SHBACE_HISTORY_SNAPSHOT__=function(){snap(true);};
window.__SHBACE_HISTORY_BACK__=function(){
 try{
  if(stack.length<2)return false;
  const current=history.state;
  const top=stack[stack.length-1];
  const previous=stack[stack.length-2];
  if(!current||current[marker]!==1||!top||current.id!==top.id||!previous||previous.m!==mode)return false;
  history.back();
  return true;
 }catch(_){return false;}
};

const rs=renderSlide;
renderSlide=function(){saveCurrentScroll();rs.apply(this,arguments);snap();};
const ra=renderAppDemo;
renderAppDemo=function(){saveCurrentScroll();ra.apply(this,arguments);snap();};

addEventListener('scroll',queueScrollSave,{passive:true,capture:true});
if(document&&document.addEventListener)document.addEventListener('scroll',queueScrollSave,{passive:true,capture:true});

addEventListener('popstate',function(e){
 const st=e&&e.state;
 if(!st||st[marker]!==1)return;
 const found=stack.findIndex(function(item){return item.id===st.id;});
 if(found>=0)stack.length=found+1;
 else{stack.length=0;stack.push(st);}
 sequence=Math.max(sequence,Number(st.id)||0);
 mode=st.m;
 slide=st.s;
 appPage=st.p;
 if(Object.prototype.hasOwnProperty.call(st,'c')){
  try{
   if(typeof window.__shbSetPedCollection==='function')window.__shbSetPedCollection(st.c,st.cs||'');
   else window.__SHB_PED_COLLECTION__=st.c;
  }catch(_){window.__SHB_PED_COLLECTION__=st.c;}
 }
 restoreQuestionState(st.q);
 last=key();
 restoringPop=true;
 try{setModeUI();}catch(_){}
 const pickerReturn=mode==='app'&&appPage==='specialties'&&!String(st.c||'');
 if(pickerReturn&&typeof window.openPediatricCollections==='function'){
  /* Reset every bank adapter before the collection-picker renderer runs. */
  st.__shbacePickerRestored=true;
  try{window.openPediatricCollections();}catch(_){if(typeof window.renderAppDemo==='function')window.renderAppDemo();else ra();}
 }else{
  if(mode==='preview'){if(typeof window.renderSlide==='function')window.renderSlide();else rs();}
  else if(mode==='app'){if(typeof window.renderAppDemo==='function')window.renderAppDemo();else ra();}
 }
 restoreScroll(st.scroll);
 setTimeout(function(){restoringPop=false;},140);
});
})();
