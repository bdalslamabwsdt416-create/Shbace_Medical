import {loadAnatomy} from './anatomy-loader.js?v=mobile-load-1';
import * as THREE from '../auscultation/heart/vendor/three.module.js';
import {OrbitControls} from '../auscultation/heart/vendor/controls/OrbitControls.js';
import {POINTS} from './listening-points.js?v=lung-1';
export {POINTS};
export class ThoraxScene {
 constructor(container,labels,callbacks,options={}){this.options=options;this.points=options.points||POINTS;this.disposed=false;this.failed=false;this.active=true;this.loadController=new AbortController();this.container=container;this.labels=labels;this.cb=callbacks;this.system=options.system||'heart';this.selected=options.selected||'aortic';this.currentView='front';this.isBack=false;this.xray=true;this.boneOpacity=.32;this.pointsVisible=true;this.teachingFocus='';this.meshes={};this.markers=[];this.ray=new THREE.Raycaster();this.pointer=new THREE.Vector2();this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(37,1,.1,100);this.camera.position.set(0,.05,7.5);try{this.renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});}catch(e){queueMicrotask(()=>this.fail(e));return;}this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.setClearColor(0,0);this.renderer.localClippingEnabled=true;this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.05;container.appendChild(this.renderer.domElement);this.contextLost=e=>{e.preventDefault();this.fail(Object.assign(new Error('The browser paused the 3D graphics.'),{code:'graphics'}));};this.renderer.domElement.addEventListener('webglcontextlost',this.contextLost);this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.target.set(0,.05,0);this.controls.enableDamping=true;this.controls.dampingFactor=.09;this.controls.enablePan=false;this.controls.minDistance=5.5;this.controls.maxDistance=13;this.controls.minPolarAngle=Math.PI*.23;this.controls.maxPolarAngle=Math.PI*.76;this.controls.rotateSpeed=.65;this.scene.add(new THREE.HemisphereLight(0xf4efe6,0x384252,2));const key=new THREE.DirectionalLight(0xffeddf,2.5);key.position.set(-4,6,6);this.scene.add(key);const fill=new THREE.DirectionalLight(0x9bd1ff,2.2);fill.position.set(4,1,-3);this.scene.add(fill);this.body=new THREE.Group();this.scene.add(this.body);this.detailHeartGroup=new THREE.Group();this.detailHeartGroup.position.set(.214223,.15,.170087);this.body.add(this.detailHeartGroup);this.scope=new THREE.Group();this.scene.add(this.scope);this.makeStethoscope();this.controls.addEventListener('change',()=>{const offset=this.camera.position.clone().sub(this.controls.target);const view=Math.abs(offset.x)>Math.abs(offset.z)*1.15?'side':offset.z<0?'back':'front';if(view!==this.currentView){this.currentView=view;this.isBack=view==='back';this.cb.onView(view);}this.refresh();});this.setupPointer();this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(container);this.resize();this.animate=this.animate.bind(this);this.visibilityObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>this.setActive(Boolean(entries[0]?.isIntersecting)),{threshold:.01}):null;this.visibilityObserver?.observe(container);this.frame=requestAnimationFrame(this.animate);}
 async load(){if(!this.renderer)return;try{const {meta,bytes}=await loadAnatomy({base:this.options.base||'assets/models/thorax',signal:this.loadController.signal,onProgress:(received,total)=>{if(!this.disposed&&!this.failed)this.cb.onProgress?.(received,total);}});if(this.disposed||this.failed)return;const styles={skin:{color:0x8cbdca,transparent:true,opacity:.18,depthWrite:false,side:THREE.FrontSide,roughness:.3},bones:{color:0xc0c4bd,roughness:.65,transparent:true,opacity:.32,depthWrite:false},heart:{color:0xd34435,roughness:.4},arteries:{color:0xe74935,roughness:.45},veins:{color:0x4b8bd2,roughness:.4},airways:{color:0xe1d1ae,roughness:.65},diaphragm:{color:0xb87868,transparent:true,opacity:.15,depthWrite:false},lungRight:{color:0xe19b78,transparent:true,opacity:.2,depthWrite:false,roughness:.65},lungLeft:{color:0xdf9e82,transparent:true,opacity:.2,depthWrite:false,roughness:.65}};
 for(const m of meta.meshes){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bytes,m.positionOffset,m.positionCount),3));geo.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes,m.indexOffset,m.indexCount),1));geo.computeVertexNormals();geo.computeBoundingSphere();const material=new THREE.MeshStandardMaterial(styles[m.name]||(this.options.skinOnly?{color:0xc9b6a2,roughness:.7}:{color:0xffffff}));const mesh=new THREE.Mesh(geo,material);mesh.name=m.name;if(this.options.skinOnly)material.roughness=.7;material.clippingPlanes=this.options.skinOnly?[new THREE.Plane(new THREE.Vector3(0,1,0),2.1),new THREE.Plane(new THREE.Vector3(0,-1,0),3.1)]:[new THREE.Plane(new THREE.Vector3(0,1,0),2.08),new THREE.Plane(new THREE.Vector3(0,-1,0),2.22)];if(m.name==='bones')mesh.renderOrder=2;if(m.name==='skin')mesh.renderOrder=5;else if(m.name.startsWith('lung'))mesh.renderOrder=3;this.body.add(mesh);this.meshes[m.name]=mesh;}
 const detail=await loadAnatomy({base:'assets/models/valve-heart',signal:this.loadController.signal});if(this.disposed||this.failed)return;const detailColors={heart:0xb85f58,leftAtrium:0xc48376,rightAtrium:0xa9655e,coronary:0x8d4b4a,pulmonary:0x5c91b4,anatomicalAorta:0xc76b4f};for(const m of detail.meta.meshes){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(detail.bytes,m.positionOffset,m.positionCount),3));geo.setIndex(new THREE.BufferAttribute(new Uint32Array(detail.bytes,m.indexOffset,m.indexCount),1));geo.computeVertexNormals();geo.computeBoundingSphere();const material=new THREE.MeshStandardMaterial({color:detailColors[m.name]||0xb87870,roughness:.58,metalness:.01,transparent:false,opacity:1,depthWrite:true});const mesh=new THREE.Mesh(geo,material);mesh.name='detail_'+m.name;mesh.renderOrder=4;this.detailHeartGroup.add(mesh);this.meshes[mesh.name]=mesh;}this.detailHeartGroup.visible=this.system==='heart';
 this.placePoints();this.createMarkers();this.selectPoint(this.selected);this.setXray(this.xray);this.updateMaterials();this.setBoneOpacity(this.boneOpacity);if(this.options.skinOnly){this.reset();this.setXray(false);}this.refresh();if(this.renderer.getContext().isContextLost())throw Object.assign(new Error('3D graphics unavailable'),{code:'graphics'});if(!this.disposed&&!this.failed)this.cb.onReady();}catch(e){this.fail(e);}}
 placePoints(){
  for(const p of this.points){
   const origin=new THREE.Vector3(p.x,p.y,p.back?-5:5),dir=new THREE.Vector3(0,0,p.back?1:-1);
   this.ray.set(origin,dir);
   const hits=this.meshes.skin?this.ray.intersectObject(this.meshes.skin):[];
   if(hits.length){
    p.vector=hits[0].point.clone();
    p.normal=hits[0].face.normal.clone();
    p.surfaceMissing=false;
   }else if(this.options.strictSurfacePoints&&!p.schematicFallback){
    // Precordial leads must intersect the real chest surface; only the four explicitly schematic limb reminders may use a fallback.
    p.vector=null;p.normal=null;p.surfaceMissing=true;
   }else{
    p.vector=new THREE.Vector3(p.x,p.y,p.back?-1:1.2);
    p.normal=new THREE.Vector3(0,0,p.back?-1:1);
    p.surfaceMissing=false;
   }
   if(p.vector&&p.normal)p.vector.addScaledVector(p.normal,.035);
  }
 }
 createMarkers(){this.labels.innerHTML='';this.markers=[];this.leaderLayer=document.createElementNS('http://www.w3.org/2000/svg','svg');this.leaderLayer.classList.add('thorax-leaders');this.leaderLayer.setAttribute('aria-hidden','true');this.labels.appendChild(this.leaderLayer);for(const p of this.points){const b=document.createElement('button');b.className=`body-marker ${p.system==='lung'?'lung':''} ${p.placement==='limb'?'limb-electrode':''}`;b.textContent=p.code;b.setAttribute('aria-label',`${p.name}: ${p.position}`);b.dataset.title=p.name;b.onclick=e=>{e.stopPropagation();this.cb.onPoint(p.id);};this.labels.appendChild(b);const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.classList.add('thorax-leader-line');const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('r','2.2');dot.classList.add('thorax-leader-dot');this.leaderLayer.append(line,dot);this.markers.push({point:p,el:b,line,dot});}}
 makeStethoscope(){const metal=new THREE.MeshStandardMaterial({color:0xc9d5ce,metalness:.8,roughness:.23});const dark=new THREE.MeshStandardMaterial({color:0x14282a,roughness:.65});this.chest=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(.155,.155,.065,48),metal);base.rotation.x=Math.PI/2;this.chest.add(base);const diaphragm=new THREE.Mesh(new THREE.CircleGeometry(.125,48),new THREE.MeshStandardMaterial({color:0x3b5557,metalness:.3,roughness:.4}));diaphragm.position.z=.035;this.chest.add(diaphragm);const ring=new THREE.Mesh(new THREE.TorusGeometry(.145,.016,10,48),metal);ring.position.z=.034;this.chest.add(ring);const tiny=new THREE.Mesh(new THREE.CircleGeometry(.04,24),new THREE.MeshStandardMaterial({color:0x87b8a3}));tiny.position.z=.038;this.chest.add(tiny);this.scope.add(this.chest);this.tubeMaterial=dark;this.scope.visible=false;}
 updateTube(){const start=new THREE.Vector3(0,.11,.015).applyQuaternion(this.chest.quaternion).add(this.chest.position);const sign=this.chest.position.z>0?1:-1;const curve=new THREE.CatmullRomCurve3([start,start.clone().add(new THREE.Vector3(.1,.35,.14*sign)),new THREE.Vector3(.9,1.8,2.2*sign),new THREE.Vector3(.85,3.4,2.3*sign)]);const geometry=new THREE.TubeGeometry(curve,40,.035,8,false);if(this.tube){this.tube.geometry.dispose();this.tube.geometry=geometry;}else{this.tube=new THREE.Mesh(geometry,this.tubeMaterial);this.scope.add(this.tube);}}
 selectPoint(id){this.selected=id;this.markers.forEach(m=>{m.el.classList.toggle('active',m.point.id===id);m.el.setAttribute('aria-pressed',String(m.point.id===id));});const p=this.points.find(p=>p.id===id);if(p?.vector&&this.chest){this.chest.position.copy(p.vector).addScaledVector(p.normal,.055);this.chest.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),p.normal);this.scope.visible=true;this.updateTube();}this.updateMaterials();this.refresh();}
 setSystem(system){this.system=system;this.updateMaterials();this.refresh();}
 setTeachingFocus(focus){this.teachingFocus=focus||'';this.updateMaterials();this.refresh();}
 updateMaterials(){
  if(!this.meshes.lungLeft)return;
  const lungOpacity=this.system==='lung'?.66:.16;
  this.meshes.lungLeft.material.opacity=this.meshes.lungRight.material.opacity=lungOpacity;
  this.meshes.heart.material.color.set(this.system==='heart'?0xc85d50:0xb77c70);
  const heartActive=this.system==='heart'&&this.teachingFocus==='heart';
  if(this.meshes.heart.material.emissive){
    this.meshes.heart.material.emissive.set(heartActive?0x35120f:0x000000);
    this.meshes.heart.material.emissiveIntensity=heartActive?.10:0;
  }
  if(this.detailHeartGroup)this.detailHeartGroup.visible=this.system==='heart';
  const focusMap={
    'heart-aortic':['detail_heart','detail_anatomicalAorta'],
    'heart-pulmonary':['detail_heart','detail_pulmonary'],
    'heart-mitral':['detail_heart','detail_leftAtrium'],
    'heart-tricuspid':['detail_heart','detail_rightAtrium'],
    'heart-septum':['detail_heart'],
    'heart':['detail_heart']
  };
  const activeParts=focusMap[this.teachingFocus]||[];
  const detailColors={
    detail_heart:0xb85f58,
    detail_leftAtrium:0xc48376,
    detail_rightAtrium:0xa9655e,
    detail_coronary:0x8d4b4a,
    detail_pulmonary:0x5c91b4,
    detail_anatomicalAorta:0xc76b4f
  };
  for(const name of Object.keys(detailColors)){
    const mesh=this.meshes[name];if(!mesh)continue;
    const active=this.system==='heart'&&activeParts.includes(name);
    mesh.material.color.set(detailColors[name]);
    mesh.material.emissive.set(active?0x35120f:0x000000);
    mesh.material.emissiveIntensity=active?.12:0;
    mesh.material.transparent=false;
    mesh.material.opacity=1;
    mesh.material.depthWrite=true;
    mesh.material.needsUpdate=true;
  }
  if(this.meshes.airways?.material.emissive){
    const airway=this.system==='lung'&&this.teachingFocus==='airway';
    this.meshes.airways.material.emissive.set(airway?0x735027:0x000000);
    this.meshes.airways.material.emissiveIntensity=airway?.65:0;
  }
  for(const side of ['Left','Right']){
    const material=this.meshes['lung'+side].material;
    const selected=this.system==='lung'&&this.selected.includes(side.toLowerCase());
    const tissue=this.system==='lung'&&['alveolar','pleura'].includes(this.teachingFocus)&&selected;
    material.emissive.set(tissue?0x56301c:0x000000);
    material.emissiveIntensity=tissue?.58:.10;
  }
 }
 setBoneOpacity(value){this.boneOpacity=value;if(this.meshes.bones)this.meshes.bones.material.opacity=value;this.refresh();}
 setXray(value){this.xray=value;if(this.meshes.skin){this.meshes.skin.material.opacity=value?.105:1;this.meshes.skin.material.color.set(value?0x8cbdca:0xc9b6a2);this.meshes.skin.material.depthWrite=!value;this.meshes.skin.material.transparent=value;this.meshes.skin.material.needsUpdate=true;}this.refresh();}
 showPoints(value){this.pointsVisible=value;this.refresh();}
 setView(view){if(!this.controls)return;const next=['back','side'].includes(view)?view:'front';const d=this.camera.position.distanceTo(this.controls.target);this.currentView=next;this.isBack=next==='back';if(next==='side')this.camera.position.set(d,.05,0);else this.camera.position.set(0,.05,(this.isBack?-1:1)*d);this.controls.target.set(0,.05,0);this.controls.update();this.refresh();this.cb.onView(next);}
 reset(){if(!this.controls)return;const y=this.options.centerY??.05;this.currentView='front';this.isBack=false;this.camera.position.set(0,y,this.options.distance||7.5);this.controls.target.set(0,y,0);this.controls.update();this.refresh();this.cb.onView('front');}
 zoom(scale){if(!this.controls)return;const offset=this.camera.position.clone().sub(this.controls.target);offset.setLength(THREE.MathUtils.clamp(offset.length()*scale,5.5,13));this.camera.position.copy(this.controls.target).add(offset);this.controls.update();this.refresh();}
 setupPointer(){const canvas=this.renderer.domElement;const locate=e=>{const r=canvas.getBoundingClientRect();this.pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);this.ray.setFromCamera(this.pointer,this.camera);};canvas.addEventListener('pointerdown',e=>{locate(e);if(this.scope.visible&&this.ray.intersectObjects(this.chest.children).length){this.dragging=true;this.controls.enabled=false;canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';}});canvas.addEventListener('pointermove',e=>{if(!this.meshes.skin)return;locate(e);if(this.dragging){const hit=this.ray.intersectObject(this.meshes.skin)[0];if(hit){this.chest.position.copy(hit.point).addScaledVector(hit.face.normal,.065);this.chest.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),hit.face.normal);this.updateTube();this.refresh();const options=this.points.filter(p=>p.system===this.system&&Boolean(p.back)===Boolean(this.isBack));const nearest=options.sort((a,b)=>a.vector.distanceTo(hit.point)-b.vector.distanceTo(hit.point))[0];if(nearest&&nearest.id!==this.selected&&nearest.vector.distanceTo(hit.point)<.5)this.cb.onPoint(nearest.id);}}else{canvas.style.cursor=this.ray.intersectObjects(this.chest.children).length?'grab':'default';}});const release=()=>{if(this.dragging){this.dragging=false;this.controls.enabled=true;canvas.style.cursor='default';this.selectPoint(this.selected);}};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);}
 resize(){if(!this.renderer||this.disposed||this.failed)return;const w=this.container.clientWidth,h=this.container.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h);this.refresh();}
 refresh(){if(!this.renderer||this.disposed||this.failed)return;this.camera.updateMatrixWorld(true);const w=this.container.clientWidth,h=this.container.clientHeight;if(!w||!h)return;this.leaderLayer?.setAttribute('viewBox','0 0 '+w+' '+h);this.leaderLayer?.setAttribute('width',w);this.leaderLayer?.setAttribute('height',h);const rows=[];const labelWidth=text=>Math.max(34,Math.min(54,Math.round(text.length*7.2+16)));for(const {point:p,el,line,dot} of this.markers){if(!p.vector){el.hidden=true;line.style.display='none';dot.style.display='none';continue;}const vector=p.vector.clone().project(this.camera);const direction=this.camera.position.clone().sub(p.vector).normalize();const facing=direction.dot(p.normal)>.2;const x=(vector.x*.5+.5)*w,y=(-vector.y*.5+.5)*h;const visible=p.system===this.system&&this.pointsVisible&&facing&&vector.z<1&&vector.z>-1&&x>=0&&x<=w&&y>=0&&y<=h;el.hidden=!visible;if(!visible){line.style.display='none';dot.style.display='none';continue;}const onModel=Boolean(this.options.labelsOnModel);rows.push({point:p,el,line,dot,x,y,width:onModel?32:labelWidth(p.code),onModel,side:x<w*.5?'left':'right'});}for(const row of rows.filter(r=>r.onModel)){const halfWidth=row.width/2,halfHeight=16;const centerX=Math.max(halfWidth+4,Math.min(w-halfWidth-4,row.x)),centerY=Math.max(halfHeight+4,Math.min(h-halfHeight-4,row.y));row.el.style.width=row.width+'px';row.el.style.height='32px';row.el.style.left=centerX+'px';row.el.style.top=centerY+'px';row.line.style.display='none';row.dot.style.display='none';}for(const side of ['left','right']){const sideRows=rows.filter(row=>row.side===side&&!row.onModel).sort((a,b)=>a.y-b.y);let previous=7;for(const row of sideRows){row.top=Math.max(Math.min(h-31,row.y-12),previous+4);previous=row.top+28;}let next=h-7;for(let i=sideRows.length-1;i>=0;i--){const row=sideRows[i];row.top=Math.min(row.top,next-28);next=row.top;}for(const row of sideRows){row.top=Math.max(7,row.top);const left=side==='left'?7:Math.max(7,w-row.width-7);row.el.style.width=row.width+'px';row.el.style.left=left+'px';row.el.style.top=row.top+'px';const x1=side==='left'?left+row.width:left,y1=row.top+12;row.line.setAttribute('x1',x1);row.line.setAttribute('y1',y1);row.line.setAttribute('x2',row.x);row.line.setAttribute('y2',row.y);row.dot.setAttribute('cx',row.x);row.dot.setAttribute('cy',row.y);row.line.style.display='';row.dot.style.display='';}}try{this.renderer.render(this.scene,this.camera);}catch(e){this.fail(e);}}animate(){if(this.disposed||this.failed||!this.active)return;this.frame=requestAnimationFrame(this.animate);this.controls.update();this.refresh();}
setActive(active){this.active=Boolean(active);if(!this.active){cancelAnimationFrame(this.frame);this.frame=0;return;}if(!this.disposed&&!this.failed&&!this.frame)this.frame=requestAnimationFrame(this.animate);}
 fail(error){if(this.disposed||this.failed)return;this.failed=true;this.loadController.abort();cancelAnimationFrame(this.frame);this.labels.innerHTML='';this.cb.onError(error);}
 dispose(){this.disposed=true;this.active=false;this.loadController.abort();cancelAnimationFrame(this.frame);this.observer?.disconnect();this.visibilityObserver?.disconnect();this.controls?.dispose();this.scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});if(this.renderer){this.renderer.domElement.removeEventListener('webglcontextlost',this.contextLost);this.renderer.dispose();this.renderer.forceContextLoss();this.renderer.domElement.remove();}this.labels.innerHTML='';}
}
