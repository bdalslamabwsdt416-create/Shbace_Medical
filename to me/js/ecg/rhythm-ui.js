import {RHYTHMS,TIMELINES,rhythmState,rhythmVoltage,PHASE_STOPS,ventricularTiming} from './rhythm-model.js?v=ecg-audit-rhythms-3';
import {initRhythmLearning} from './rhythm-learning.js?v=ecg-ui-copy-repair-1';
const $=s=>document.querySelector(s);
export function initRhythms(){
 let id='sinus',time=0,speed=.25,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,active=false,heart,started=false,last=performance.now(),lastPaint=0;
 const stripSvg=$('#rhythm-strip');
 const nodeNotes={slow:'Slow pathway · in typical AVNRT the impulse travels down the slow pathway, giving the returning fast pathway time to recover.',fast:'Fast pathway · in typical AVNRT it conducts back towards the upper AV nodal region and activates the atria retrogradely.',sa:'SA node · the normal pacemaker in the right atrium initiates sinus rhythm.',av:'AV node · delays and filters incoming atrial impulses. In typical AVNRT, functionally slow and fast pathways in this region sustain re-entry. The visible loop is enlarged and schematic.',his:'His–Purkinje system · His conduction precedes the QRS. Early septal and subendocardial sites activate before the wave spreads through the ventricular walls. Blue means depolarisation, not blood flow.',accessory:'Accessory pathway · an extra atrioventricular connection. In this orthodromic AVRT example it carries the impulse back from ventricle to atrium.',flutter:'Typical atrial flutter · a large re-entry circuit around the tricuspid annulus. The drawing marks its approximate location, not a patient-specific circuit.'};
 function playback(){$('#rhythm-play').textContent=playing?'Pause':'Play';$('#rhythm-play').setAttribute('aria-label',playing?'Pause rhythm animation':'Play rhythm animation');}
 function select(key){if(!RHYTHMS[key])return;id=key;time=0;const r=RHYTHMS[id];$('#rhythm-name').textContent=r.name;$('#rhythm-tag').textContent=r.tag;$('#rhythm-mechanism').textContent=r.mechanism;$('#rhythm-ecg-note').textContent=r.ecg;$('#rhythm-watch').textContent=r.watch;$('#rhythm-rate').textContent=r.disorganised?'No organised rate':r.rate+' /min';$('#rhythm-rate-label').textContent=id==='af'?'Mean ventricular rate':r.disorganised?'Ventricular activity':'Ventricular rate';$('#rhythm-node-note').hidden=true;document.querySelectorAll('[data-rhythm]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rhythm===id)));$('#accessory-legend').hidden=!['avrt','wpw'].includes(id);heart?.setRhythm(id);heart?.setView('front');paint();}
 $('#rhythm-play').onclick=()=>{playing=!playing;playback();};$('#rhythm-speed').onchange=e=>speed=+e.target.value;
 $('#rhythm-step').onclick=()=>{const stops=PHASE_STOPS[id];time=stops.find(t=>t>time+.005)??stops[0];playing=false;playback();paint();};
 $('#rhythm-restart').onclick=()=>{time=0;paint();};$('#rhythm-scrub').oninput=e=>{time=+e.target.value/1000*TIMELINES[id].duration;playing=false;playback();paint();};
 $('#rhythm-ghost').onchange=e=>heart?.setGhost(e.target.checked);
 document.querySelectorAll('[data-rhythm-view]').forEach(b=>b.onclick=()=>heart?.setView(b.dataset.rhythmView));
 function draw(){
  const width=Math.floor(stripSvg.getBoundingClientRect().width||stripSvg.parentElement?.getBoundingClientRect().width||stripSvg.clientWidth),height=150;
  if(width<=32){stripSvg.innerHTML='';return;}
  const duration=TIMELINES[id].duration,windowSize=width<500?3:5,scale=(width-32)/windowSize;
  const start=Math.min(Math.max(0,time-windowSize*.68),duration-windowSize),baseline=91,left=16,right=width-16;
  const samples=Math.max(220,Math.ceil(width-32)),points=[];
  for(let i=0;i<=samples;i++){
   const px=i/samples*(width-32),t=start+px/scale;
   points.push({x:left+px,y:baseline-rhythmVoltage(t,id)*52,t});
  }
  const path=points.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ');
  const cursorX=Math.max(left,Math.min(right,left+(time-start)*scale)),cursorY=baseline-rhythmVoltage(time,id)*52;
  const grid='<defs><pattern id="rhythm-grid-small" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M8 0H0V8" fill="none" stroke="var(--ecg-paper-grid-small,rgba(103,153,190,.22))" stroke-width=".4"/></pattern><pattern id="rhythm-grid-large" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="url(#rhythm-grid-small)"/><path d="M40 0H0V40" fill="none" stroke="var(--ecg-paper-grid-major,rgba(84,134,171,.34))" stroke-width=".8"/></pattern></defs><rect width="'+width+'" height="'+height+'" fill="url(#rhythm-grid-large)"/>';
  let ticks='';
  for(let tick=Math.ceil(start);tick<=start+windowSize;tick++)ticks+='<text class="rhythm-time-label" x="'+(left+(tick-start)*scale)+'" y="13" text-anchor="middle">'+tick+' s</text>';
  const timeline=TIMELINES[id],rhythm=RHYTHMS[id],annotations=[];
  const qrsEvents=(timeline.ventricular||[]).filter(t=>t>=start&&t<=start+windowSize);
  const atrialEvents=(timeline.atrial||[]).filter(t=>t>=start&&t<=start+windowSize);
  const ventricular=qrsEvents.find(t=>t>=start+.04);
  const atrial=atrialEvents.find(t=>t>=start);
  const hasDiscreteP=/P wave/i.test(rhythm.ecg)&&!/no consistent P|replace separate P/i.test(rhythm.ecg);
  if(atrial!==undefined&&hasDiscreteP)annotations.push({text:'P',time:atrial+.045});
  if(ventricular!==undefined&&id!=='vf')annotations.push({text:'QRS',time:ventricular+.025});
  if(ventricular!==undefined&&!['af','flutter','vf','torsades'].includes(id))annotations.push({text:'T',time:ventricular+ventricularTiming(id).tPeak});
  const labels=annotations.filter(item=>item.time>=start&&item.time<=start+windowSize).map(item=>{
   const x=left+(item.time-start)*scale,y=Math.max(22,baseline-rhythmVoltage(item.time,id)*52-12);
   return '<text class="rhythm-wave-label" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" text-anchor="middle">'+item.text+'</text>';
  }).join('');
  stripSvg.setAttribute('viewBox','0 0 '+width+' '+height);
  stripSvg.setAttribute('preserveAspectRatio','none');
  stripSvg.innerHTML=grid+ticks+'<path class="rhythm-wave" d="'+path+'"/><line class="rhythm-cursor" x1="'+cursorX.toFixed(1)+'" y1="16" x2="'+cursorX.toFixed(1)+'" y2="138"/><circle class="rhythm-cursor-dot" cx="'+cursorX.toFixed(1)+'" cy="'+Math.max(8,Math.min(142,cursorY)).toFixed(1)+'" r="3.5"/>'+labels;
 }
 function paint(){const s=rhythmState(time,id);$('#rhythm-stage').textContent=s.stage;$('#rhythm-time').textContent=s.time.toFixed(2)+' s';$('#rhythm-scrub').value=s.time/TIMELINES[id].duration*1000;stripSvg.setAttribute('aria-label',RHYTHMS[id].name+' ECG. '+RHYTHMS[id].ecg);draw();heart?.update(s);}
 async function load(){if(started)return;started=true;try{const {RhythmHeart}=await import('./rhythm-heart.js?v=physiology-6');heart=new RhythmHeart($('#rhythm-heart'),kind=>{$('#rhythm-node-note').hidden=false;$('#rhythm-node-note').textContent=nodeNotes[kind];});heart.onError=message=>{$('#rhythm-loading').hidden=false;$('#rhythm-loading').textContent=message;};await heart.load();heart.setRhythm(id);heart.setGhost($('#rhythm-ghost').checked);$('#rhythm-loading').hidden=true;if(active)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(active){heart?.resize();paint();}}));}catch(error){$('#rhythm-loading').textContent='The 3D heart could not load. Reload to retry. The ECG and explanations remain available.';console.error(error);}}
 const resizeTargets=[stripSvg,stripSvg.parentElement,stripSvg.closest('.rhythm-visual'),stripSvg.closest('#panel-rhythms')].filter((node,index,list)=>node&&list.indexOf(node)===index);
 const redraw=()=>{if(!active)return;requestAnimationFrame(()=>{if(!active)return;heart?.resize();paint();});};
 const resize=new ResizeObserver(redraw);resizeTargets.forEach(node=>resize.observe(node));
 const onWindowResize=()=>redraw();window.addEventListener('resize',onWindowResize,{passive:true});
 function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.08);last=now;if(!active||document.hidden)return;if(playing)time=(time+dt*speed)%TIMELINES[id].duration;if(now-lastPaint>30){lastPaint=now;paint();}}
 select(id);playback();const learning=initRhythmLearning({onOpenMechanism:key=>select(key)});requestAnimationFrame(animate);
 window.addEventListener('pagehide',e=>{if(!e.persisted){resize.disconnect();window.removeEventListener('resize',onWindowResize);heart?.dispose();}});
 window.addEventListener('pageshow',e=>{if(e.persisted&&active)heart?.resize();});
 return {setActive(value){active=Boolean(value);if(active){load();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(active){heart?.resize();paint();}}));}},setMode(mode){learning.setMode(mode);},getCasesPanel:learning.getCasesPanel};
}
