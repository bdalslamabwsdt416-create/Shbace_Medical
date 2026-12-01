import * as THREE from '../auscultation/heart/vendor/three.module.js';
import {OrbitControls} from '../auscultation/heart/vendor/controls/OrbitControls.js';
import {timing} from './ecg-model.js?v=integrated-5';
import {CONDUCTION_COLORS as C,conductionWindows,pathwayProgress} from './conduction-timing.js?v=live-follow-4';
const V=p=>new THREE.Vector3(...p);
const phasePulse=(time,start,end)=>{const duration=end-start;if(duration<=0||time<start||time>end)return 0;return Math.sin(Math.PI*(time-start)/duration);};
// Schematic conduction overlay registered to the segmented BodyParts3D 4.3 heart.
const SA=[-.43,.27,.015],AV=[-.18,-.015,.07],HIS=[-.10,-.13,.10];
export class ECGHeart{
 constructor(container,onSelect){
  this.container=container;this.onSelect=onSelect;this.nodes=[];this.paths=[];this.materials=[];this.disposed=false;this.renderedOnce=false;this.active=true;
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;const ctx=glowCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'rgba(255,255,255,1)');gradient.addColorStop(.25,'rgba(255,255,255,.7)');gradient.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);this.glowTexture=new THREE.CanvasTexture(glowCanvas);
  this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(37,1,.05,40);this.camera.position.set(.35,.25,6.1);
  this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.renderer.setClearColor(0,0);this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.1;container.append(this.renderer.domElement);
  this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enablePan=false;this.controls.enableDamping=true;this.controls.minDistance=3.2;this.controls.maxDistance=10;this.controls.target.set(0,-.10,0);
  this.scene.add(new THREE.HemisphereLight(0xf5f7ff,0x303746,1.6));const key=new THREE.DirectionalLight(0xffffff,2.7);key.position.set(-3,5,6);this.scene.add(key);const rim=new THREE.DirectionalLight(0xc6dcf5,1.5);rim.position.set(4,2,-4);this.scene.add(rim);
  this.anatomy=new THREE.Group();this.anatomy.scale.setScalar(2.6);this.scene.add(this.anatomy);
  this.labelLayer=document.createElement('div');this.labelLayer.className='heart-labels';container.append(this.labelLayer);
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(container);this.resize();
  this.visibilityObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>this.setActive(Boolean(entries[0]?.isIntersecting)),{threshold:.01}):null;this.visibilityObserver?.observe(container);
  this.lost=e=>{e.preventDefault();this.onError?.('The 3D view was interrupted. Reload this page to retry. The ECG controls remain available.');};this.renderer.domElement.addEventListener('webglcontextlost',this.lost);
 }
 async load(){
  const [metaResponse,response]=await Promise.all([(window.__shbEcgFetch||fetch)('assets/models/valve-heart.json'),(window.__shbEcgFetch||fetch)('assets/models/valve-heart.bin')]);if(!metaResponse.ok||!response.ok)throw Error('Heart asset unavailable');const meta=await metaResponse.json(),bytes=await response.arrayBuffer();if(bytes.byteLength!==meta.bytes)throw Error('Incomplete heart asset');if(!Array.isArray(meta.meshes)||meta.meshes.length===0)throw Error('Heart asset contains no anatomical meshes');if(this.disposed)return;
  const colors={heart:0x874752,leftAtrium:0x9b5d66,rightAtrium:0x9b5d66,coronary:0xc6a6a0,anatomicalAorta:0xa7656c,pulmonary:0x58778e};
  for(const part of meta.meshes){
   const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bytes,part.positionOffset,part.positionCount),3));geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes,part.indexOffset,part.indexCount),1));geometry.computeVertexNormals();
   const material=new THREE.MeshStandardMaterial({color:colors[part.name],roughness:.78,metalness:0,side:THREE.FrontSide,emissive:0x000000,emissiveIntensity:0});const mesh=new THREE.Mesh(geometry,material);mesh.renderOrder=1;mesh.name=part.name;this.anatomy.add(mesh);this.materials.push({material,part:part.name});
  }
  this.addNode(SA,'SA node',0,'sa',[-83,-27]);this.addNode(AV,'AV node',2,'av',[-108,0]);this.addNode(HIS,'His bundle',3,'his',[20,2]);
  this.addPath([SA,[-.40,.12,.17],[-.30,.03,.15],AV],'atrial',0,.055);
  this.addPath([SA,[-.23,.26,-.15],[.02,.20,-.28],[.16,.03,-.31]],'atrial');
  this.addPath([SA,[-.54,.11,.10],[-.48,-.02,.17],[-.36,-.10,.20]],'atrial');
  this.addPath([AV,[-.14,-.07,.09],HIS],'his');
  this.addPath([HIS,[-.08,-.16,.08],[.035,-.26,-.12],[.19,-.38,.04]],'bundle');
  this.addPath([HIS,[-.12,-.21,.13],[-.20,-.28,.18],[-.10,-.43,.28]],'bundle');
  const right=[-.10,-.43,.28],left=[.19,-.38,.04];
  const tips=[[-.30,-.18,.32],[-.26,-.04,.25],[-.12,-.05,.38],[.09,-.20,.43],[.11,-.53,.33],[.29,-.61,.28],[.47,-.22,.28],[.38,-.08,.17],[.24,-.16,-.30],[.34,-.42,-.16],[.10,-.13,-.20],[.42,-.44,.28]];
  tips.forEach((tip,i)=>{const start=i<5?right:left,mid=[(start[0]+tip[0])*.5,(start[1]+tip[1])*.5-.035,(start[2]+tip[2])*.5+.025];this.addPath([start,mid,tip],'purkinje',.22+(i%3)*.025);});
  this.ready=true;
 }
 addNode(p,label,stage,kind,offset){const mesh=new THREE.Mesh(new THREE.SphereGeometry(.022,20,14),new THREE.MeshBasicMaterial({color:C[kind],transparent:true,depthTest:false,depthWrite:false}));mesh.position.copy(V(p));mesh.renderOrder=5;this.anatomy.add(mesh);const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:this.glowTexture,color:C[kind],transparent:true,opacity:.35,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.setScalar(.095);halo.position.copy(V(p));halo.renderOrder=4;this.anatomy.add(halo);const el=document.createElement('button');el.textContent=label;el.className='heart-node';el.style.setProperty('--signal',C[kind]);el.onclick=()=>this.onSelect(stage);el.setAttribute('aria-label','Explain '+label);this.labelLayer.append(el);this.nodes.push({mesh,halo,el,stage,kind,offset});}
 addPath(points,kind,delay=0,endOverride=null){
  const curve=new THREE.CatmullRomCurve3(points.map(V));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,96,.007,8,false),new THREE.MeshBasicMaterial({color:C[kind],transparent:true,opacity:.27,depthTest:false,depthWrite:false}));mesh.renderOrder=3;this.anatomy.add(mesh);
  const uniforms={head:{value:-1},color:{value:new THREE.Color(C[kind])},enabled:{value:0}};
  const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying float along; void main(){along=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying float along; uniform float head; uniform vec3 color; uniform float enabled; void main(){float behind=head-along;float tail=smoothstep(-.035,.018,behind)*(1.0-smoothstep(.035,.34,behind));gl_FragColor=vec4(color,tail*.9*enabled);}' });
  const trail=new THREE.Mesh(new THREE.TubeGeometry(curve,96,.018,10,false),material);trail.renderOrder=4;this.anatomy.add(trail);
  const dot=new THREE.Mesh(new THREE.SphereGeometry(.020,18,12),new THREE.MeshBasicMaterial({color:C[kind],transparent:true,depthTest:false,depthWrite:false}));dot.renderOrder=6;this.anatomy.add(dot);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:this.glowTexture,color:C[kind],transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false}));halo.scale.setScalar(.11);halo.renderOrder=5;this.anatomy.add(halo);
  this.paths.push({curve,mesh,dot,halo,trail,uniforms,kind,delay,endOverride});
 }
 setGhost(ghost){for(const {material,part} of this.materials){material.transparent=ghost;material.opacity=ghost?(part==='coronary'?.20:.30):1;material.depthWrite=!ghost;material.needsUpdate=true;}}
 setView(view){this.camera.position.set(view==='side'?6:0,.15,view==='back'?-6.5:view==='side'?1:6.5);this.controls.target.set(0,-.10,0);this.controls.update();}
 resize(){const w=this.container.clientWidth,h=this.container.clientHeight;if(!w||!h)return;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h);}
 setActive(active){this.active=Boolean(active);if(this.active)this.resize();}
 update(time,settings){if(!this.ready||this.disposed||!this.active)return;const s=timing(settings),w=conductionWindows(settings),clock=((time%s.rr)+s.rr)%s.rr;this.controls.update();
  const atrialGlow=phasePulse(clock,0,s.pEnd);
  const ventricularProgress=pathwayProgress('purkinje',clock,settings);
  const recoveryProgress=pathwayProgress('recovery',clock,settings);
  for(const {material,part} of this.materials){
   let colour=0x000000,intensity=0;
   if(part==='leftAtrium'||part==='rightAtrium'){colour=0x45e3d5;intensity=atrialGlow*.48;}
   if(part==='heart'){
    if(recoveryProgress>=0){colour=0xd9b6ff;intensity=(.24+.34*Math.sin(Math.PI*recoveryProgress))*.72;}
    else if(clock>=s.qrsEnd&&clock<s.tStart){colour=0xb8a27a;intensity=.14;}
    else if(ventricularProgress>=0&&ventricularProgress<=1){colour=0x48b6e8;intensity=(.25+.45*Math.sin(Math.PI*ventricularProgress))*.78;}
   }
   material.emissive.set(colour);material.emissiveIntensity=intensity;
  }
  for(const path of this.paths){const progress=path.endOverride?time/path.endOverride:pathwayProgress(path.kind,time,settings,path.delay);path.dot.visible=progress>=0&&progress<=1;path.halo.visible=path.dot.visible;path.uniforms.head.value=progress;path.uniforms.enabled.value=progress>=0&&progress<=1.34?1:0;if(path.dot.visible){path.dot.position.copy(path.curve.getPoint(Math.max(0,Math.min(1,progress))));path.halo.position.copy(path.dot.position);}path.mesh.material.opacity=path.dot.visible?.55:.23;}
  this.anatomy.updateMatrixWorld(true);for(const n of this.nodes){const [a,b]=w[n.kind],active=time>=a&&time<b;n.mesh.scale.setScalar(active?1.2:1);n.halo.material.opacity=active?.35:.07;n.halo.scale.setScalar(active?.12:.095);if(n.kind==='av')n.el.textContent=active?'AV nodal delay':'AV node';const v=n.mesh.getWorldPosition(new THREE.Vector3()).project(this.camera);const left=(v.x*.5+.5)*this.container.clientWidth+n.offset[0],top=(-v.y*.5+.5)*this.container.clientHeight+n.offset[1];n.el.style.left=Math.max(6,Math.min(this.container.clientWidth-n.el.offsetWidth-6,left))+'px';n.el.style.top=Math.max(6,Math.min(this.container.clientHeight-35,top))+'px';n.el.classList.toggle('active',active);}
  this.renderer.render(this.scene,this.camera);this.renderedOnce=true;
 }
 dispose(){this.disposed=true;this.active=false;this.observer.disconnect();this.visibilityObserver?.disconnect();this.controls.dispose();this.scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});this.glowTexture.dispose();this.renderer.dispose();this.renderer.domElement.remove();this.labelLayer.remove();}
}
