import * as THREE from '../auscultation/heart/vendor/three.module.js';
import {OrbitControls} from '../auscultation/heart/vendor/controls/OrbitControls.js';
import {LANDMARKS,VENTRICULAR_SITES,ventricularArrival,atrialOrigin} from './rhythm-activation.js?v=physiology-2';
const V=p=>new THREE.Vector3(...p);
const {sa:SA,av:AV,his:HIS,upperNode:UPPER,lowerNode:LOWER,accessoryVentricle:APV,accessoryAtrium:APA}=LANDMARKS;
// Positions are schematic landmarks in the registered BodyParts3D coordinate frame.
export class RhythmHeart{
 constructor(el,onSelect){
  this.el=el;this.onSelect=onSelect;this.ready=false;this.paths=[];this.labels=[];this.materials=[];this.id='sinus';this.disposed=false;
  this.scene=new THREE.Scene();this.group=new THREE.Group();this.group.scale.setScalar(2.6);this.scene.add(this.group);
  this.camera=new THREE.PerspectiveCamera(36,1,.05,40);this.camera.position.set(.5,.35,6.7);
  this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;el.append(this.renderer.domElement);
  this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enablePan=false;this.controls.enableDamping=true;this.controls.minDistance=1.4;this.controls.maxDistance=10;this.controls.target.set(0,-.10,0);
  this.scene.add(new THREE.HemisphereLight(0xffe4d2,0x283d48,2));const key=new THREE.DirectionalLight(0xffe8dc,3);key.position.set(-3,4,6);this.scene.add(key);const rim=new THREE.DirectionalLight(0xa3d4d8,2);rim.position.set(3,1,-4);this.scene.add(rim);
  this.layer=document.createElement('div');this.layer.className='rhythm-labels';el.append(this.layer);this.leaderLayer=document.createElementNS('http://www.w3.org/2000/svg','svg');this.leaderLayer.classList.add('rhythm-leaders');this.leaderLayer.setAttribute('aria-hidden','true');this.layer.append(this.leaderLayer);
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(el);this.resize();
  this.renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();this.onError?.('The 3D view was interrupted. Reload the page if the view does not recover; the ECG remains available.');});
 }
 async load(){
  const [m,b]=await Promise.all([(window.__shbEcgFetch||fetch)('assets/models/valve-heart.json'),(window.__shbEcgFetch||fetch)('assets/models/valve-heart.bin')]);if(!m.ok||!b.ok)throw Error('Heart anatomy unavailable');const meta=await m.json(),bytes=await b.arrayBuffer();if(bytes.byteLength!==meta.bytes)throw Error('Incomplete heart anatomy');if(this.disposed)return;
  for(const part of meta.meshes){
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bytes,part.positionOffset,part.positionCount),3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes,part.indexOffset,part.indexCount),1));g.computeVertexNormals();
   const pos=g.getAttribute('position'),arrival=new Float32Array(pos.count);for(let i=0;i<pos.count;i++)arrival[i]=ventricularArrival([pos.getX(i),pos.getY(i),pos.getZ(i)]);g.setAttribute('activationTime',new THREE.BufferAttribute(arrival,1));
   const colors={heart:0x6e3c43,leftAtrium:0x8a5359,rightAtrium:0x925b61,coronary:0x685951,pulmonary:0x4e717c,anatomicalAorta:0x8a4d4d};
   const material=new THREE.MeshStandardMaterial({color:colors[part.name],roughness:.65,side:THREE.DoubleSide,transparent:true,opacity:part.name==='coronary'?.65:.78,depthWrite:false});
   const uniforms={clock:{value:0},atrialAge:{value:0},ventricularAge:{value:0},rhythm:{value:0},origin:{value:V(atrialOrigin('sinus',part.name))},recovery:{value:0},recoveryProgress:{value:0},region:{value:part.name==='heart'?0:part.name==='rightAtrium'?1:part.name==='leftAtrium'?2:3}};
   material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='attribute float activationTime; varying float tissueActivation; varying vec3 tissuePosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntissuePosition = position; tissueActivation=activationTime;');
    shader.fragmentShader=`varying vec3 tissuePosition; varying float tissueActivation; uniform vec3 origin; uniform float recovery; uniform float recoveryProgress; uniform float clock; uniform float atrialAge; uniform float ventricularAge; uniform float rhythm; uniform float region;
float band(float x,float w){return exp(-x*x/(w*w));}
`+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
vec3 p=tissuePosition; float light=0.0; vec3 colour=vec3(1.0,.50,.12);
if(region<.5){
 float qrsSpan=(rhythm>5.5&&rhythm<7.5)?.16:(rhythm>8.5&&rhythm<10.5)?.145:(rhythm>4.5&&rhythm<5.5)?.12:.085;
 float activationScale=qrsSpan/.085;
 float branchDelay=0.0;
 // Approximate right/left ventricular surface zones using the registered mesh axis.
 // These are teaching overlays, not anatomically segmented bundle-branch fibres.
 if(rhythm>8.5&&rhythm<9.5)branchDelay=.040*(1.0-smoothstep(-.42,-.12,p.x));
 else if(rhythm>9.5&&rhythm<10.5)branchDelay=.040*smoothstep(.12,.42,p.x);
 light=band(ventricularAge-tissueActivation*activationScale-branchDelay,.011)*step(0.0,ventricularAge)*(1.0-smoothstep(qrsSpan-.008,qrsSpan,ventricularAge));
 colour=vec3(.15,.7,1.0);
 // Torsades rotates the ventricular activation pattern; VF has no organised
 // beat and is shown as diffuse, non-propagating electrical activity.
 if(rhythm>6.5&&rhythm<7.5){
  float angle=atan(p.y,p.x);
  light=max(light,.55*band(sin(angle*2.0-clock*20.0),.22));
 }
 if(rhythm>7.5&&rhythm<8.5){
  light=.20+.28*abs(sin(p.x*17.0+p.y*23.0+clock*18.0))+.22*abs(sin(p.z*29.0-p.x*11.0-clock*13.0));
 }
 // Same bounded recovery envelope as the ECG T component. Spatial shading
 // distinguishes recovery without implying that activation runs backwards.
 float spatialRecovery=.35+.65*band(recoveryProgress-(1.0-tissueActivation/.085),.35);
 totalEmissiveRadiance+=vec3(.55,.32,.85)*recovery*spatialRecovery*.35;
}else if(region<2.5){
 if(rhythm>.5&&rhythm<1.5){
  float a=length(p-vec3(-.40,.20,.08)), b=length(p-vec3(.12,.10,-.33)), c=length(p-vec3(-.24,-.20,-.10));
  light=.65*band(sin(a*19.-clock*24.),.26)+.55*band(sin(b*25.-clock*31.+1.),.24)+.40*band(sin(c*22.+clock*27.),.22);
 }else if(rhythm>1.5&&rhythm<2.5&&region<1.5){
  float angle=atan(p.y+.08,p.x+.35);float phase=clock*31.4159265;
  light=band(sin((angle-phase)*.5),.20);
 }else{
  float delay=(rhythm>1.5&&rhythm<2.5&&region>1.5)? .018:0.0;
  float arrival=min(.065,length(p-origin)*.10)+delay;light=band(atrialAge-arrival,.012)*step(0.0,atrialAge)*(1.0-smoothstep(.078,.09,atrialAge));
 }
}
totalEmissiveRadiance+=colour*light*1.15;
`);
   };
   material.customProgramCacheKey=()=> 'medara-rhythm-surface-v2';this.materials.push({material,uniforms,part:part.name});const mesh=new THREE.Mesh(g,material);this.group.add(mesh);
  }
  this.path([SA,[-.40,.12,.17],[-.30,.03,.15],AV],'atrial',0xe2b375);
  this.path([SA,[-.23,.26,-.15],[.02,.20,-.28],[.16,.03,-.31]],'atrial',0xe2b375);
  // AV conduction reaches His before ventricular depolarisation begins.
  this.path([AV,HIS],'his',0x81c7e0);
  const sites=VENTRICULAR_SITES.map(s=>s.position);
  this.path([HIS,[-.08,-.16,.08],sites[0]],'bundle',0x81c7e0);
  this.path([HIS,[-.12,-.21,.13],sites[3]],'bundle',0x81c7e0);
  this.path([HIS,[.04,-.22,-.05],sites[1],sites[2]],'bundle',0x81c7e0);
  const tips=[[-.30,-.18,.32],[-.12,-.05,.38],[.22,-.10,.45],[.47,-.22,.28],[.24,-.16,-.30],[.29,-.61,.28]];
  tips.forEach((tip,i)=>{const start=sites[i%sites.length];this.path([start,[(start[0]+tip[0])/2,(start[1]+tip[1])/2,(start[2]+tip[2])/2],tip],'purkinje',0x81c7e0);});
  const flutter=[];for(let i=0;i<=80;i++){const t=i/80*Math.PI*2;flutter.push([-.36+.13*Math.cos(t),-.07+.19*Math.sin(t),.16+.08*Math.sin(t)]);}this.path(flutter,'flutter',0xe8b571);
  // The nodal loop excludes His and ventricles: His is an outgoing branch.
  this.path([UPPER,[-.31,.01,.09],[-.28,-.09,.11],LOWER],'slow',0xe7b071);
  this.path([LOWER,[-.09,-.04,.13],[-.11,.06,.11],UPPER],'fast',0xe8d5a7);
  this.path([LOWER,HIS],'nodalExit',0x81c7e0);
  this.path([sites[2],[.28,-.30,.18],APV],'ventricularBridge',0x81c7e0);
  this.path([APV,[.42,-.12,.16],[.34,.04,-.02],APA],'accessory',0xec8caa);
  this.path([APA,[.03,.12,-.15],[-.12,.07,-.035],AV],'atrialReturn',0xe2b375);
  this.label([-.30,-.015,.10],'Slow pathway','slow');this.label([-.10,.04,.12],'Fast pathway','fast');this.label(SA,'SA node','sa');this.label(AV,'AV node','av');this.label(HIS,'His–Purkinje','his');this.label([.4,-.09,.14],'Accessory pathway','accessory');this.label([-.39,-.10,.20],'Atrial circuit','flutter');
  this.ready=true;this.setRhythm(this.id);
 }
 path(points,kind,color){
  const curve=new THREE.CatmullRomCurve3(points.map(V));
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,80,.0065,6,false),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.25,depthTest:false}));mesh.renderOrder=4;
  const dot=new THREE.Mesh(new THREE.SphereGeometry(.020,12,10),new THREE.MeshBasicMaterial({color,depthTest:false}));dot.renderOrder=6;
  const trailGeometry=new THREE.BufferGeometry();trailGeometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3));const trail=new THREE.Line(trailGeometry,new THREE.LineBasicMaterial({color,transparent:true,opacity:.95,depthTest:false}));trail.renderOrder=5;
  const arrow=new THREE.Mesh(new THREE.ConeGeometry(.021,.052,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.65,depthTest:false}));arrow.position.copy(curve.getPoint(.58));arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),curve.getTangent(.58).normalize());arrow.renderOrder=5;
  this.group.add(mesh,dot,trail,arrow);this.paths.push({curve,mesh,dot,trail,arrow,kind});
 }

 label(p,text,kind){const el=document.createElement('button');el.textContent=text;el.onclick=()=>{this.onSelect(kind);if(kind==='av')this.setView('av');};this.layer.append(el);const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.classList.add('rhythm-leader-line');line.dataset.kind=kind;const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('r','2.2');dot.classList.add('rhythm-leader-dot');dot.dataset.kind=kind;this.leaderLayer.append(line,dot);const node=new THREE.Mesh(new THREE.SphereGeometry(.018,16,12),new THREE.MeshBasicMaterial({color:kind==='accessory'?0xec8caa:0xf4d1a0,depthTest:false}));node.position.copy(V(p));node.renderOrder=6;this.group.add(node);this.labels.push({el,node,kind,line,dot});}
 setRhythm(id){this.id=id;for(const {uniforms:u,part} of this.materials)u.origin.value.copy(V(atrialOrigin(id,part)));const sinusLike=['sinus','sinus-tachy','sinus-brady','sinus-arrhythmia','pac','pvc','atrial-tachycardia','av1','mobitz1','mobitz2','wpw','rbbb','lbbb'].includes(id);for(const l of this.labels){const show=['slow','fast'].includes(l.kind)?id==='avnrt':l.kind==='sa'?sinusLike:l.kind==='accessory'?['avrt','wpw'].includes(id):l.kind==='flutter'?id==='flutter':true;l.el.hidden=!show;l.node.visible=show;}}
 setGhost(on){this.ghost=on;for(const {material,part} of this.materials){material.opacity=this.detail?(part==='coronary'?.06:.18):on?(part==='coronary'?.25:.32):(part==='coronary'?.50:.78);}}
 setView(view){this.detail=view==='av';this.setGhost(this.ghost);if(view==='av'){const target=V(AV).multiplyScalar(2.6);this.controls.target.copy(target);this.camera.position.copy(target).add(V([0,.15,2.6]));}else{this.controls.target.set(0,-.1,0);this.camera.position.set(view==='side'?6:.5,.35,view==='back'?-6.7:view==='side'?1:6.7);}this.controls.update();}
 resize(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
 update(s){if(!this.ready||this.disposed)return;const {id,time,atrialAge:a,ventricularAge:v,cycle}=s;
  const rhythmMode=({sinus:0,'sinus-tachy':0,'sinus-brady':0,'sinus-arrhythmia':0,pac:0,pvc:0,'atrial-tachycardia':0,av1:0,mobitz1:0,mobitz2:0,av3:0,af:1,flutter:2,avnrt:3,avrt:4,wpw:5,vt:6,torsades:7,vf:8,rbbb:9,lbbb:10})[id]??0;for(const {uniforms:u} of this.materials){u.clock.value=time;u.atrialAge.value=a;u.ventricularAge.value=v;u.recovery.value=s.recovery;u.recoveryProgress.value=s.recoveryProgress;u.rhythm.value=rhythmMode;}
  for(const p of this.paths){
   let progress=p.kind==='nodalExit'?s.paths.his:(s.paths[p.kind]??-1),reverse=false,show=true;
   if(p.kind==='atrial')show=!['af','flutter','vt','torsades','vf'].includes(id);
   if(p.kind==='flutter')show=id==='flutter';
   if(['slow','fast','nodalExit'].includes(p.kind))show=id==='avnrt';
   if(['ventricularBridge','atrialReturn'].includes(p.kind))show=id==='avrt';
   if(p.kind==='accessory'){
    show=['avrt','wpw'].includes(id);
    if(id==='wpw'){progress=s.paths.preexcitation;reverse=true;}
   }
   if(['his','bundle','purkinje'].includes(p.kind))show=!['avnrt','av3','vt','torsades','vf'].includes(id);
   p.mesh.visible=show;p.arrow.visible=show&&!['bundle','purkinje'].includes(p.kind);p.dot.visible=show&&progress>=0&&progress<=1;p.trail.visible=p.dot.visible;
   if(reverse)p.arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p.curve.getTangent(.58).negate().normalize());
   else p.arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p.curve.getTangent(.58).normalize());
   if(p.dot.visible){p.dot.position.copy(p.curve.getPoint(progress));const attr=p.trail.geometry.getAttribute('position');for(let i=0;i<12;i++){const q=reverse?Math.min(1,progress+.16-i/11*.16):Math.max(0,progress-.16+i/11*.16);const pt=p.curve.getPoint(q);attr.setXYZ(i,pt.x,pt.y,pt.z);}attr.needsUpdate=true;p.trail.geometry.computeBoundingSphere();}
   p.mesh.material.opacity=p.dot.visible?.95:.40;
  }
  this.controls.update();this.group.updateMatrixWorld(true);
  const labelRows=[];const labelWidth=text=>Math.max(64,Math.min(132,Math.round(text.length*7.1+22)));for(const l of this.labels){if(l.el.hidden){l.line.style.display='none';l.dot.style.display='none';continue;}const active=l.kind==='sa'?['sinus','sinus-tachy','sinus-brady','sinus-arrhythmia','pac','pvc','atrial-tachycardia','av1','mobitz1','mobitz2','wpw'].includes(id)&&a<.025:l.kind==='av'?s.paths.his>=0:l.kind==='his'?s.paths.his>=0||s.paths.bundle>=0:l.kind==='accessory'?s.paths.accessory>=0||s.paths.preexcitation>=0:l.kind==='flutter'?id==='flutter':s.paths[l.kind]>=0;l.el.classList.toggle('is-active',active);l.node.scale.setScalar(active?1.35:1);const p=l.node.getWorldPosition(new THREE.Vector3()).project(this.camera);const ax=(p.x*.5+.5)*this.el.clientWidth,ay=(-p.y*.5+.5)*this.el.clientHeight;if(p.z < -1||p.z > 1||ax < 0||ax > this.el.clientWidth||ay < 0||ay > this.el.clientHeight){l.el.style.visibility='hidden';l.line.style.display='none';l.dot.style.display='none';continue;}l.el.style.visibility='';labelRows.push({l,ax,ay,side:ax<this.el.clientWidth*.5?'left':'right',width:labelWidth(l.el.textContent)});}const W=this.el.clientWidth,H=this.el.clientHeight;this.leaderLayer.setAttribute('viewBox','0 0 '+W+' '+H);this.leaderLayer.setAttribute('width',W);this.leaderLayer.setAttribute('height',H);for(const side of ['left','right']){const rows=labelRows.filter(row=>row.side===side).sort((a,b)=>a.ay-b.ay);let previous=8;for(const row of rows){const h=26;let top=Math.max(8,Math.min(H-h-8,row.ay-h/2));top=Math.max(top,previous+4);row.top=top;previous=top+h;}let next=H-8;for(let i=rows.length-1;i>=0;i--){const row=rows[i];row.top=Math.min(row.top,next-30);next=row.top;}for(const row of rows){const left=side==='left'?8:Math.max(8,W-row.width-8);row.l.el.style.width=row.width+'px';row.l.el.style.left=left+'px';row.l.el.style.top=Math.max(8,row.top)+'px';const x1=side==='left'?left+row.width:left,y1=Math.max(8,row.top)+13;row.l.line.setAttribute('x1',x1);row.l.line.setAttribute('y1',y1);row.l.line.setAttribute('x2',row.ax);row.l.line.setAttribute('y2',row.ay);row.l.dot.setAttribute('cx',row.ax);row.l.dot.setAttribute('cy',row.ay);row.l.line.style.display='';row.l.dot.style.display='';}}
  this.renderer.render(this.scene,this.camera);
 }
 dispose(){this.disposed=true;this.observer.disconnect();this.controls.dispose();this.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});this.renderer.dispose();this.renderer.domElement.remove();this.layer.remove();}
}
