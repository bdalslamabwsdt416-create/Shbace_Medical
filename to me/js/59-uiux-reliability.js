/* SHBACE Medical — UI UX Pro Max reliability layer.
   Accessible modal/drawer behaviour + route-aware quiz timer handling.
   Does not replace the visual theme, updater, cache identities or student data. */
(function(){
 'use strict';
 var MARK='__SHBACE_UIUX_RELIABILITY_V1__';
 if(window[MARK])return;
 window[MARK]={version:1};
 var activeModal=null,modalOpener=null,drawerOpener=null;
 function safeFocus(el){
  if(!el||!el.isConnected||typeof el.focus!=='function')return false;
  try{el.focus({preventScroll:true});return true}catch(_){try{el.focus();return true}catch(__){return false}}
 }
 function visible(el){
  if(!el||!el.isConnected||el.hidden||el.closest('[hidden],[aria-hidden="true"]'))return false;
  try{return !!(el.getClientRects().length||el.offsetWidth||el.offsetHeight)}catch(_){return true}
 }
 function focusables(root){
  if(!root)return [];
  return Array.prototype.slice.call(root.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(el){
   return visible(el)&&el.getAttribute('aria-hidden')!=='true'&&el.tabIndex>=0
  })
 }
 function drawerNode(){return document.getElementById('drawer')}
 function drawerOpen(){var d=drawerNode();return !!(d&&d.classList&&d.classList.contains('open'))}
 function topModal(){
  var list=document.querySelectorAll('.xwrap [role="dialog"],.xwrap [role="alertdialog"]');
  for(var i=list.length-1;i>=0;i--)if(visible(list[i]))return list[i];
  return null
 }
 function enhanceModal(el){
  el.setAttribute('aria-modal','true');
  if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','-1');
  var title=el.querySelector('h1,h2,h3,[data-dialog-title]');
  if(title){if(!title.id)title.id='shb-uiux-dialog-title';if(!el.hasAttribute('aria-labelledby'))el.setAttribute('aria-labelledby',title.id)}
  else if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label','Dialog');
  var description=el.querySelector('.xnote,p,[data-dialog-description]');
  if(description){if(!description.id)description.id='shb-uiux-dialog-description';if(!el.hasAttribute('aria-describedby'))el.setAttribute('aria-describedby',description.id)}
 }
 function syncModal(){
  var next=topModal();
  if(next){
   enhanceModal(next);
   if(next!==activeModal){
    if(!activeModal){var current=document.activeElement;modalOpener=current&&current!==document.body?current:modalOpener}
    activeModal=next
   }
   if(!activeModal.contains(document.activeElement)){
    var cancel=activeModal.querySelector('.cfbtns button:not(#cfOk)');
    var primary=activeModal.querySelector('#cfOk');
    safeFocus(primary&&primary.classList.contains('danger')?cancel:(primary||cancel||focusables(activeModal)[0])||activeModal)
   }
  }else if(activeModal){
   activeModal=null;
   var opener=modalOpener;modalOpener=null;
   requestAnimationFrame(function(){if(opener&&opener.isConnected)safeFocus(opener)})
  }
 }
 function closeModal(el){
  if(!el)return false;
  if(el.closest('#cfwrap')&&typeof window.cfClose==='function'){window.cfClose();return true}
  if(typeof window.xClose==='function'){window.xClose();return true}
  var wrap=el.closest('.xwrap');if(wrap){wrap.remove();return true}
  return false
 }
 function trapTab(event,root){
  var items=focusables(root);
  if(!items.length){event.preventDefault();safeFocus(root);return}
  var first=items[0],last=items[items.length-1],current=document.activeElement;
  if(event.shiftKey&&(current===first||!root.contains(current))){event.preventDefault();safeFocus(last)}
  else if(!event.shiftKey&&(current===last||!root.contains(current))){event.preventDefault();safeFocus(first)}
 }
 var originalToggle=window.toggleDrawer;
 if(typeof originalToggle==='function'){
  window.toggleDrawer=function(force){
   var was=drawerOpen(),willOpen=force===undefined?!was:!!force;
   if(!was&&willOpen)drawerOpener=document.activeElement;
   var result=originalToggle.apply(this,arguments),drawer=drawerNode();
   if(drawer&&willOpen){
    drawer.setAttribute('role','dialog');
    drawer.setAttribute('aria-modal','true');
    drawer.setAttribute('aria-label','Navigation menu');
    drawer.setAttribute('tabindex','-1');
    if(drawerOpener&&drawerOpener.setAttribute){
     drawerOpener.setAttribute('aria-controls','drawer');
     drawerOpener.setAttribute('aria-expanded','true')
    }
   }
   requestAnimationFrame(function(){
    if(drawerOpen()){
     var root=drawerNode(),items=focusables(root);
     if(root&&!root.contains(document.activeElement))safeFocus(items[0]||root)
    }else if(was||drawerOpener){
     if(drawerOpener&&drawerOpener.setAttribute)drawerOpener.setAttribute('aria-expanded','false');
     var opener=drawerOpener;drawerOpener=null;
     if(opener&&opener.isConnected)safeFocus(opener)
    }
   });
   return result
  }
 }
 document.addEventListener('keydown',function(event){
  var card=event.target&&event.target.closest?event.target.closest('.ped-system-card[role="button"],.ped-bank-topics .tpc[role="button"]'):null;
  if(card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();card.click();return}
  var modal=topModal();
  if(modal){
   if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeModal(modal);return}
   if(event.key==='Tab'){trapTab(event,modal);return}
  }
  if(drawerOpen()){
   if(event.key==='Escape'){event.preventDefault();event.stopPropagation();if(typeof window.toggleDrawer==='function')window.toggleDrawer(false);return}
   if(event.key==='Tab'){trapTab(event,drawerNode());return}
  }
 },true);
 if(typeof MutationObserver!=='undefined'){
  var observer=new MutationObserver(syncModal);
  observer.observe(document.body||document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','aria-hidden']})
 }
 syncModal();

 // Pause/resume timed quizzes on any actual route change, before the new route paints.
 var originalRender=window.renderAppDemo;
 var lastRoute=(typeof appPage==='string')?appPage:null;
 if(typeof originalRender==='function'){
  window.renderAppDemo=function(){
   var next=(typeof appPage==='string')?appPage:null;
   if(next&&lastRoute&&next!==lastRoute&&typeof window.__shbaceQuizRouteChanged==='function'){
    try{window.__shbaceQuizRouteChanged(lastRoute,next)}catch(e){console.warn('Quiz timer route transition failed',e)}
   }
   var result=originalRender.apply(this,arguments);
   if(next)lastRoute=next;
   return result
  }
 }

 var originalBack=window.navBack;
 if(typeof originalBack==='function'){
  window.navBack=function(){
   if(drawerOpen()&&typeof window.toggleDrawer==='function'){window.toggleDrawer(false);return true}
   var modal=topModal();if(modal){closeModal(modal);return true}
   try{if(typeof window.__SHBACE_HISTORY_BACK__==='function'&&window.__SHBACE_HISTORY_BACK__())return true}catch(e){}
   return originalBack.apply(this,arguments)
  }
 }
})();