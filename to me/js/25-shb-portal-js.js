
/* ONE cinematic transition ("portal"), reused for all three hand-offs:
     last Onboarding step -> Home        (original use: Onboarding pulls back into the glow)
     Splash -> first Onboarding step     (Splash pulls back into the glow)
     Splash -> Home                      (Splash pulls back into the glow)
   Same glow, same timings, same easing, same direction. Phase 1: the outgoing layer zooms in + fades while neon light blooms from the centre.
   Phase 2 (hidden under the light at its brightest): the destination is swapped in and emerges from the light (zoom-out settle + fade-in). */
(function(){
 if(typeof enterAppDemo!=='function')return;
 const orig=enterAppDemo;let busy=false;
 const reduce=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
 const canAnim=()=>typeof Element!=='undefined'&&Element.prototype.animate;
 const EASE='cubic-bezier(.22,.8,.24,1)',SOFT='cubic-bezier(.4,0,.2,1)';
 /* cfg.out: element that pulls back in phase 1 · cfg.holdDest: keep the (already drawn) destination hidden during phase 1 · cfg.swap(): runs under the light · cfg.marksBusy: raise __xfBusy */
 function portal(cfg){
  const phone=document.querySelector('.phone'),pc=document.getElementById('phoneContent');
  if(!phone||!pc||!canAnim()||busy)return false;
  busy=true;
  const rm=reduce(),T=rm?{out:160,hold:0,in:260}:(cfg.T||{out:520,hold:60,in:760}),EZ=cfg.ease||EASE;
  const outEl=cfg.out||pc;
  let ov=null,finished=false,swapped=false,t1=0,t2=0,core,r1,r2,r3,vig,sw,sw2;
  const hint=(el,on)=>{try{if(el&&el.style)el.style.willChange=on?'transform,opacity':''}catch(e){}};
  const cleanup=()=>{if(finished)return;finished=true;clearTimeout(t1);clearTimeout(t2);try{ov&&ov.remove()}catch(e){}busy=false;if(cfg.marksBusy)window.__xfBusy=false;try{pc.getAnimations().forEach(a=>a.cancel())}catch(e){}try{pc.style.opacity=''}catch(e){}hint(pc,false);hint(outEl,false);if(cfg.appEntry){try{window.dispatchEvent(new Event('shb-app-entered'))}catch(e){}}};
  /* Phase 2 (hidden under the light at its brightest): build the destination, then let it emerge from the light. The destination stays hidden by an inline
     opacity while it is built, so cancelling the old animations can never flash an unfinished frame. */
  const emerge=()=>{
   if(swapped||finished)return;swapped=true;
   if(cfg.marksBusy)window.__xfBusy=true; /* suppresses the older left->right ghost dissolve: this cinematic transition replaces it */
   try{pc.style.opacity='0'}catch(e){}
   try{cfg.swap&&cfg.swap()}catch(e){console.error(e)}
   try{pc.getAnimations().forEach(a=>a.cancel())}catch(e){}
   const clr=()=>{try{pc.style.opacity=''}catch(e){}};
   const a=pc.animate([{opacity:0,transform:rm?'none':'scale(.935)'},{opacity:1,transform:'scale(1)'}],{duration:T.in,easing:EZ,fill:'forwards'});
   a.onfinish=clr;a.oncancel=clr;
   ov.animate([{opacity:1},{opacity:0}],{duration:T.in*.95,delay:T.in*.05,easing:SOFT,fill:'forwards'});
   if(!rm){core.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.35)'}],{duration:T.in,easing:SOFT,fill:'forwards'});
    vig.animate([{opacity:1},{opacity:0}],{duration:T.in,easing:SOFT,fill:'forwards'})}
   t2=setTimeout(cleanup,T.in+160);
  };
  try{
   ov=document.createElement('div');ov.className=cfg.globalLayer?'shb-portal shb-portal-global':'shb-portal';ov.setAttribute('aria-hidden','true');
   ov.innerHTML='<i class="pt-vig"></i><i class="pt-core"></i><i class="pt-ring"></i><i class="pt-ring r2"></i>'+(cfg.globalLayer?'<i class="pt-ring r3"></i>':'')+'<i class="pt-sweep"></i>'+(cfg.globalLayer?'<i class="pt-sweep pt-sweep-secondary"></i>':'');
   (cfg.globalLayer&&document.body?document.body:phone).appendChild(ov);
   const q=s=>ov.querySelector(s);core=q('.pt-core');r1=q('.pt-ring');r2=q('.pt-ring.r2');r3=q('.pt-ring.r3');vig=q('.pt-vig');sw=q('.pt-sweep');sw2=q('.pt-sweep-secondary');
   hint(outEl,true);hint(pc,true);                    /* own compositor layers before the first frame: no re-raster, no flicker while scaling/fading */
   const fo={duration:T.out,easing:EZ,fill:'forwards'};
   /* Phase 1: the outgoing layer pulls back (soft zoom-in + fade) while the portal blooms visibly above it. */
   outEl.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:cfg.globalLayer?'scale(1.035)':'scale(1.07)'}],fo);
   if(cfg.holdDest&&outEl!==pc)pc.animate([{opacity:0},{opacity:0}],{duration:T.out+T.hold+400,fill:'forwards'});
   ov.animate([{opacity:0},{opacity:1}],{duration:T.out*.8,easing:SOFT,fill:'forwards'});
   if(!rm){
    core.animate([{opacity:0,transform:cfg.globalLayer?'scale(.16)':'scale(.2)'},{opacity:1,transform:cfg.globalLayer?'scale(1.12)':'scale(1)'}],{duration:T.out+T.hold,easing:EZ,fill:'forwards'});
    vig.animate([{opacity:0},{opacity:1}],{duration:T.out,easing:SOFT,fill:'forwards'});
    if(cfg.globalLayer){
     /* The disabled-Splash route is intentionally more cinematic: three readable ripple waves,
        then two separate light sweeps. Keep the portal at its brightest while Home is prepared. */
     const ringDuration=T.out+T.hold+T.in*.82;
     r1.animate([{opacity:.96,transform:'scale(.22)'},{opacity:.9,offset:.18},{opacity:0,transform:'scale(3.35)'}],{duration:ringDuration,easing:EZ,fill:'forwards'});
     r2.animate([{opacity:0,transform:'scale(.2)'},{opacity:.84,transform:'scale(.72)',offset:.3},{opacity:0,transform:'scale(2.95)'}],{duration:ringDuration,delay:340,easing:EZ,fill:'forwards'});
     r3.animate([{opacity:0,transform:'scale(.16)'},{opacity:.76,transform:'scale(.64)',offset:.34},{opacity:0,transform:'scale(2.5)'}],{duration:ringDuration,delay:680,easing:EZ,fill:'forwards'});
     sw.animate([{opacity:0,transform:'translateX(-70%)'},{opacity:.98,offset:.38},{opacity:0,transform:'translateX(320%)'}],{duration:ringDuration*.88,delay:220,easing:SOFT,fill:'forwards'});
     sw2.animate([{opacity:0,transform:'translateX(-95%)'},{opacity:.72,offset:.4},{opacity:0,transform:'translateX(370%)'}],{duration:ringDuration*.82,delay:760,easing:SOFT,fill:'forwards'});
    }else{
     /* Preserve the original Onboarding and enabled-Splash portal motion exactly. */
     r1.animate([{opacity:.95,transform:'scale(.35)'},{opacity:0,transform:'scale(3.1)'}],{duration:T.out+T.in*.6,easing:EZ,fill:'forwards'});
     r2.animate([{opacity:0,transform:'scale(.3)'},{opacity:.8,transform:'scale(.9)',offset:.3},{opacity:0,transform:'scale(2.4)'}],{duration:T.out+T.in*.6,delay:90,easing:EZ,fill:'forwards'});
     sw.animate([{opacity:0,transform:'translateX(-60%)'},{opacity:.9,offset:.4},{opacity:0,transform:'translateX(300%)'}],{duration:T.out+T.in*.7,easing:SOFT,fill:'forwards'});
    }
   }
   /* the swap runs two painted frames AFTER the light reached its peak, so the heavy build never freezes a half-drawn bloom */
   t1=setTimeout(()=>{requestAnimationFrame(()=>requestAnimationFrame(emerge));setTimeout(emerge,120)},T.out+T.hold);
  }catch(e){console.error(e);try{if(cfg.swap&&!swapped){swapped=true;cfg.swap()}}catch(_){}cleanup();return true}
  setTimeout(()=>{if(!swapped){swapped=true;try{cfg.swap&&cfg.swap()}catch(e){}}cleanup()},T.out+T.hold+T.in+1500); /* safety */
  return true;
 }
 /* last Onboarding step -> Home */
 enterAppDemo=function(){
  if(busy)return;
  const pc=document.getElementById('phoneContent');
  /* only animate the real last-step -> Home hand-off; otherwise behave exactly as before */
  const entered=()=>{try{window.dispatchEvent(new Event('shb-app-entered'))}catch(e){}};
  if(!pc||!canAnim()||typeof mode==='undefined'||mode!=='preview'||slide!==screenTitles.length-1){const result=orig.apply(this,arguments);entered();return result}
  if(!portal({out:pc,marksBusy:true,appEntry:true,swap:()=>orig.apply(window,[])})){const result=orig.apply(this,arguments);entered();return result}
 };
 try{window.enterAppDemo=enterAppDemo}catch(e){}
 /* Splash -> Onboarding page 1  /  Splash -> Home: the destination is already drawn under the opaque splash; the splash pulls back into the same glow. */
 window.shbPortalSplash=function(overlay,finish,options){
  if(!overlay||!overlay.isConnected)return false;
  const destinationIsHome=typeof mode!=='undefined'&&mode==='app';
  const swap=()=>{try{finish()}catch(e){}};
  if(destinationIsHome){
   /* Splash disabled: lift the portal out of the phone stacking context so it is visible above the entry veil from frame one. */
   if(options&&options.globalLayer)return portal({out:overlay,holdDest:true,marksBusy:false,appEntry:true,globalLayer:true,T:{out:1100,hold:650,in:2100},ease:'cubic-bezier(.16,.78,.18,1)',swap});
   /* Regular Splash -> Home and Onboarding -> Home keep their original shared timing and containment. */
   return portal({out:overlay,holdDest:true,marksBusy:false,appEntry:true,swap});
  }
  /* First run / replay: preserve the shorter Splash -> Onboarding hand-off. */
  return portal({out:overlay,holdDest:true,marksBusy:false,T:{out:320,hold:50,in:480},ease:'cubic-bezier(.45,.05,.25,1)',swap});
 };
})();
