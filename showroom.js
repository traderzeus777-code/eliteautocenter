// 3D showroom: loads car.json and changes it to match the chosen services.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {garage} from './garage.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

const lerp=T.MathUtils.lerp;
export async function showroom(box,{onProgress=()=>{},still=false}={}){
 const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:still});
 R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;
 box.append(R.domElement);
 const S=new T.Scene();S.background=new T.Color('#0f1114');S.fog=new T.Fog('#14171b',12,46);
 const cam=new T.PerspectiveCamera(30,1,.1,60);
 const small=matchMedia('(max-width:760px)').matches;

 // Studio light: softboxes drawn into an environment map.
 const env=new T.Scene();
 const room=new T.Mesh(new T.BoxGeometry(24,10,24),new T.MeshBasicMaterial({color:'#0d0e10',side:T.BackSide}));room.position.y=4.5;env.add(room);
 const lamp=(w,h,x,y,z,i,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,.6,0);env.add(m)};
 lamp(3.2,13,0,8.6,0,7);lamp(.7,13,-4.6,7,0,9);lamp(.7,13,4.6,7,0,9);
 lamp(12,1.5,0,3.2,11,5);lamp(12,1.2,0,3,-11,4,'#ffe3b0');
 lamp(1.3,4.5,-11,3,5,7);lamp(1.3,4.5,11,3,-4,7,'#ffe8c4');lamp(9,.5,-11,1.2,-2,3);lamp(9,.5,11,1.2,2,3);
 const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(env,.012).texture;S.environmentIntensity=1;
 const key=new T.SpotLight('#fff',60,18,.6,.9);key.position.set(3,7,5);key.target.position.set(0,0,0);S.add(key,key.target);

 const tex=new T.TextureLoader();
 const logo=await tex.loadAsync('logo.png');logo.colorSpace=T.SRGBColorSpace;logo.anisotropy=8;

 // Polished floor: blurred mirror that fades with distance.
 const mirror=new Reflector(new T.PlaneGeometry(40,40),{textureWidth:small?512:1024,textureHeight:small?512:1024,clipBias:.002,shader:{name:'Floor',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},turn:{value:new T.Vector2(1,0)}},
 vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;varying vec4 u;varying vec3 w;
 uniform vec2 turn;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float box(float x,float a,float b){float e=fwidth(x)+.002;return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
 void main(){vec2 L=vec2(w.x*turn.x-w.z*turn.y,w.x*turn.y+w.z*turn.x);
 float st=noise(L*1.3)*.5+noise(L*4.)*.3+noise(L*17.)*.2;
 vec2 p=u.xy/u.w;float jt=hash(gl_FragCoord.xy)-.5;vec3 c=vec3(0.);float n=0.;float sp=.0015+st*.0009;
 for(int x=-KN;x<=KN;x++)for(int y=-KN;y<=KN;y++){float k=1./(1.+float(x*x+y*y)*.18);c+=texture2D(tDiffuse,p+vec2(float(x)+jt,(float(y)+jt)*1.5)*sp).rgb*k;n+=k;}c=min(c/n,vec3(1.8));
 vec3 epoxy=vec3(.108,.112,.118),raw=vec3(.105,.1,.093)*(.6+st*.85);
 float right=smoothstep(-3.05,-3.0,L.x);vec3 base=mix(epoxy*(.86+st*.28),raw,right);
 float bays=box(L.x,2.3,8.6)*box(L.y,-11.,-6.2);vec2 tl=floor(L*2.2);base=mix(base,mix(vec3(.012),vec3(.2,.012,.016),step(.8,hash(tl))),bays*.9);
 float seam=box(abs(fract(L.y/4.2)-.5),.4975,.6)*(1.-bays);base*=1.-.45*seam;
 float yl=box(L.x,-3.42,-3.0),slot=box(L.x,-3.33,-3.09)*mix(step(.45,fract(L.y*9.)),.55,smoothstep(.25,.7,fwidth(L.y*9.)));
 base=mix(base,vec3(.40,.255,.02)*(.5+st*.6),yl);base=mix(base,vec3(.012),slot*yl);
 float lamps=0.;for(int i=0;i<6;i++){float z=6.-4.2*float(i);lamps+=exp(-dot(L-vec2(-5.6,z),L-vec2(-5.6,z))*.12)+exp(-dot(L-vec2(-.4,z),L-vec2(-.4,z))*.12);}
 base*=.2+.62*lamps;base+=vec3(.05,.03,.012)*exp(-length(L-vec2(1.,-5.))*.45);
 vec2 q=abs(w.xz*vec2(1.,.45));float sh=smoothstep(.5,1.32,max(q.x,q.y));base*=mix(.06,1.,sh);
 float fres=.2+.3*(1.-st);
 gl_FragColor=vec4(base+c*fres*(1.-yl*.6)+(hash(gl_FragCoord.xy)-.5)*.002,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}});
mirror.rotation.x=-Math.PI/2;S.add(mirror);

 // car.json holds the binary glTF model as base64.
 const res=await fetch('car.json');if(!res.ok)throw Error('car.json '+res.status);
 const rd=res.body.getReader(),parts=[];let got=0;
 for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProgress(got)}
 const raw=atob(JSON.parse(await new Blob(parts).text()).data),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const gl=await new GLTFLoader().parseAsync(bytes.buffer,'');
 const car=gl.scene;const m={};
 car.traverse(o=>{if(o.isMesh)m[o.material.name]??=o.material});
 const rig=new T.Group();rig.add(car);S.add(rig);
 const bb=new T.Box3().setFromObject(car,true);car.position.y-=bb.min.y;car.position.z-=(bb.min.z+bb.max.z)/2;car.position.x-=(bb.min.x+bb.max.x)/2;
 car.updateMatrixWorld(true);
 const get=n=>car.getObjectByName(n);
 const hood=get('BodyHood'),rear=get('BodyRearPanelsColor1'),dr=get('BodyDoorRColor1'),dl=get('BodyDoorLColor1');
 const hoodBox=new T.Box3().setFromObject(hood),front=hoodBox.getCenter(new T.Vector3()).z>0?1:-1;
 const rest=new Map([hood,rear,dr,dl].map(o=>[o,o.quaternion.clone()]));
 const wheels=['WheelFrontL','WheelFrontR','WheelRearL','WheelRearR'].map(get);
 const wheelY=wheels.map(w=>w.position.clone());
 const rims=[];
 // Each wheel gets pivots at its hub, so rims can be resized and everything but the caliper can spin.
 const spinners=[];
 wheels.forEach(w=>{const turn=new T.Group(),rim=new T.Group();[...w.children].forEach(c=>{if(/Pad/.test(c.name))return;(/Rim/.test(c.name)?rim:turn).add(c)});turn.add(rim);w.add(turn);rims.push(rim);spinners.push(turn)});

 // Materials
 const phys=(name,o)=>{const a=m[name],b=new T.MeshPhysicalMaterial();T.MeshStandardMaterial.prototype.copy.call(b,a);b.defines={STANDARD:'',PHYSICAL:''};b.name=name;Object.assign(b,o);car.traverse(x=>{if(x.isMesh&&x.material===a)x.material=b});m[name]=b;return b};
 const paint=phys('Paint 1 Carmine',{clearcoat:1,clearcoatRoughness:.03,metalness:.75,roughness:.34,envMapIntensity:1.15});
 const trim=phys('Paint 2 Carmine',{clearcoat:.6,clearcoatRoughness:.08,metalness:.4,roughness:.4});
 const glass=phys('Glass',{transmission:0,transparent:true,opacity:.22,color:new T.Color('#0c1113'),metalness:0,roughness:.02,envMapIntensity:1.5,depthWrite:false});
 paint.normalScale?.setScalar(.12);trim.normalMap=null;
 const flakes=paint.normalMap;
 const weave=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(i+j)%4<2,g=x.createLinearGradient(i*16,j*16,v?i*16+16:i*16,v?j*16:j*16+16);g.addColorStop(0,v?'#3b3d40':'#0c0d0e');g.addColorStop(.5,v?'#5a5d61':'#1a1b1d');g.addColorStop(1,v?'#34363a':'#0a0b0c');x.fillStyle=g;x.fillRect(i*16,j*16,16,16)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
 // Carbon weave and the custom stripe are projected from the car's own axes, so panels line up.
 const inv={value:new T.Matrix4()},cf={value:0},stripe={value:0},gold={value:new T.Color('#c79a4b')},wv={value:weave};
 const project=(mat,isTrim)=>{mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{inv,cf,stripe,gold,wv});
  s.vertexShader='uniform mat4 inv;varying vec3 vC;varying vec3 vN2;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nmat4 q=inv*modelMatrix;vC=(q*vec4(transformed,1.)).xyz;vN2=normalize(mat3(q)*objectNormal);');
  s.fragmentShader='uniform float cf,stripe;uniform vec3 gold;uniform sampler2D wv;varying vec3 vC;varying vec3 vN2;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  ${isTrim?`vec3 an=abs(vN2);vec2 uvC=an.y>an.x&&an.y>an.z?vC.xz:an.x>an.z?vC.zy:vC.xy;diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(wv,uvC*13.).rgb*.9,cf);`:''}
  float ax=abs(vC.x);float aa=fwidth(ax)+.0006;float band=smoothstep(.10-aa,.10+aa,ax)*(1.-smoothstep(.30-aa,.30+aa,ax))+smoothstep(.33-aa,.33+aa,ax)*(1.-smoothstep(.35-aa,.35+aa,ax));
  diffuseColor.rgb=mix(diffuseColor.rgb,gold,band*stripe*step(.5,vC.y));`)};mat.customProgramCacheKey=()=>'p'+isTrim;mat.needsUpdate=true};
 project(paint,false);project(trim,true);
 m.Brake.metalness=.3;m.Rim1.roughness=.28;m.Rim1.metalness=1;m.Rim2.metalness=1;
 m.Disc.emissive=new T.Color('#ff4a12');m.Disc.emissiveIntensity=0;
 const seat=m['Interior 3 Carmine'];

 // Plate and nose badge
 const plateTex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=142;const x=c.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,512,142);x.drawImage(logo.image,24,24,128,94);x.fillStyle='#e9e6df';x.font='700 84px Arial';x.textBaseline='middle';x.fillText('ELITE',190,76);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})();
 const lp=get('License_Plate');if(lp){const b=new T.Box3().setFromObject(lp),c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());lp.userData.b=[c,s];m.License.color.set('#111');
  const p=new T.Mesh(new T.PlaneGeometry(s.x*.96,s.y*.96),new T.MeshStandardMaterial({map:plateTex,roughness:.4}));p.position.set(c.x,c.y,c.z+Math.sign(c.z)*(s.z/2+.006));if(c.z<0)p.rotation.y=Math.PI;const body=new T.Group();car.attach(p)}

 {const z=hoodBox.max.z*front>hoodBox.min.z*front?hoodBox.max.z:hoodBox.min.z,rc=new T.Raycaster(new T.Vector3(0,.64,z+front*1),new T.Vector3(0,0,-front));
  const hit=rc.intersectObject(hood,true)[0];if(hit){const nrm=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);if(nrm.z*front<0)nrm.negate();
   const b=new T.Mesh(new T.PlaneGeometry(.2,.147),new T.MeshPhysicalMaterial({map:logo,transparent:true,roughness:.25,metalness:.3,clearcoat:1,polygonOffset:true,polygonOffsetFactor:-4}));b.position.copy(hit.point).addScaledVector(nrm,.008);b.lookAt(b.position.clone().add(nrm));S.add(b);hood.attach(b)}}

 // The garage, turned so the opening view looks down the hall. Its other cars are lighter copies of this one.
 const yaw=(front>0?0:Math.PI)-.66+.06;
 const ghost=color=>{const c=car.clone(true),wrap=new T.Group(),coat=new T.MeshPhysicalMaterial({color,metalness:.55,roughness:.32,clearcoat:1,clearcoatRoughness:.04}),blk=new T.MeshStandardMaterial({color:'#0c0d0e',roughness:.45}),gls=new T.MeshStandardMaterial({color:'#0a0d0f',roughness:.06,metalness:.4});
  const drop=[];c.traverse(o=>{if(/^Interior|Engine|Wipers|HoodInterior|Pedal/.test(o.name)&&!/BodyInt/.test(o.name)){drop.push(o);return}if(!o.isMesh)return;const n=o.material.name;if(n===paint.name)o.material=coat;else if(n===trim.name)o.material=blk;else if(n===glass.name)o.material=gls;else if(n==='Rim1'||n==='Rim2')o.material=new T.MeshStandardMaterial({color:'#9a9ea2',metalness:1,roughness:.3})});
  drop.forEach(o=>o.removeFromParent());if(front<0)c.rotation.y+=0;wrap.add(c);return wrap};
 const G=garage({logo,ghost,small});G.rotation.y=yaw;S.add(G);mirror.material.defines={KN:small?2:3};mirror.material.needsUpdate=true;mirror.material.uniforms.turn.value.set(Math.cos(yaw),Math.sin(yaw));
 S.add(new T.HemisphereLight('#d9dee4','#3b3733',.4));cam.layers.enable(1);
 const controls=new OrbitControls(cam,R.domElement);
 Object.assign(controls,{enableDamping:true,dampingFactor:.07,enablePan:false,enableZoom:false,minPolarAngle:1.08,maxPolarAngle:1.53,rotateSpeed:.6});
 R.domElement.style.touchAction='pan-y';

 const VIEW={hero:[-.66,1.49],pms:[-.9,1.43],ppf:[-1.1,1.42],det:[-.52,1.42],cf:[-1.1,1.4],mod:[-.8,1.46],whl:[-1.2,1.46],perf:[-2.35,1.45],cus:[-.4,1.2],sus:[-1.45,1.47]};
 const st={on:[],tint:.22,dull:1,cf:0,open:0,hood:0,glow:0,stripe:0,low:0,rim:0,lights:0,speed:0,color:new T.Color('#b3122a')};
 let goal={...st},az=null,pol=null,dirty=90,held=false,vis=true,spin=0;
 const rimStock=new T.Color('#b9bcc0'),rimGold=new T.Color('#c9a05a'),base=1.0;
 const qx=new T.Quaternion(),X=new T.Vector3(1,0,0);
 function apply(){
  car.updateMatrixWorld(true);inv.value.copy(rig.matrixWorld).invert();
  glass.opacity=lerp(.2,.86,st.tint);
  paint.color.copy(st.color);trim.color.set('#0b0c0d');
  paint.clearcoat=lerp(.35,1,1-st.dull);paint.clearcoatRoughness=lerp(.02,.42,st.dull);paint.roughness=lerp(.28,.56,st.dull);paint.envMapIntensity=lerp(1.3,.85,st.dull);
  cf.value=st.cf;trim.clearcoat=lerp(.25,1,st.cf);trim.clearcoatRoughness=lerp(.3,.03,st.cf);trim.roughness=lerp(.6,.35,st.cf);
  stripe.value=st.stripe;
  m.Rim1.color.copy(rimStock).lerp(rimGold,st.rim);m.Rim2.color.copy(rimStock).lerp(rimGold,st.rim);
  rims.forEach(r=>{const s=lerp(.95,1.08,st.rim);r.scale.set(1,s,s)});
  m.Brake.color.set('#3a3d40').lerp(new T.Color('#b00d1c'),Math.max(st.rim,st.glow));
  m.Disc.emissiveIntensity=st.glow*.9;
  seat.color.set('#101113').lerp(new T.Color('#a8773a'),st.lights);
  m.Headlight.emissiveIntensity=lerp(1.2,16,Math.max(st.lights,st.glow*.6));m.Brakelight.emissiveIntensity=lerp(.8,6,Math.max(st.glow,st.lights));
  const set=(o,a)=>o.quaternion.copy(rest.get(o)).multiply(qx.setFromAxisAngle(X,a));
  set(dr,st.open*.95);set(dl,st.open*.95);set(hood,st.hood*.42);
  const y=-st.low*.062;car.position.y=-bb.min.y+y;
  wheels.forEach((w,i)=>{const v=new T.Vector3(0,-y,0);v.applyQuaternion(car.getWorldQuaternion(new T.Quaternion()).invert());w.position.copy(wheelY[i]).add(car===w.parent?v:w.parent.worldToLocal(w.parent.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,-y,0))))});
 }
 function frame(){
  const p=controls.getAzimuthalAngle(),a=controls.getPolarAngle(),asp=cam.aspect;
  const want=asp<1.25?7.2*Math.min(1.4,1.25/asp):asp<1.9?6.6:6.5;
  cam.fov=34;const w=box.clientWidth,h=box.clientHeight;if(asp>1.6)cam.setViewOffset(w,h,-w*.14,-h*.12,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();
  let az2=p,po2=a;if(az!==null&&!held){let d=((az-p+Math.PI*3)%(Math.PI*2))-Math.PI;az2=p+d*.07;po2=a+(pol-a)*.07;if(Math.abs(d)<.002)az=null;dirty=Math.max(dirty,3)}
  cam.position.setFromSphericalCoords(want,po2,az2).add(controls.target);cam.lookAt(controls.target);
 }
 const KEYS=['tint','dull','cf','open','hood','glow','stripe','low','rim','lights','speed'];
 // Slow devices: if frames take too long, lower the resolution step by step.
 let last=0,pace=[];
 function step(k){let mv=0;for(const x of KEYS){const d=goal[x]-st[x];if(Math.abs(d)>.001){st[x]+=d*k;mv=1}else st[x]=goal[x]}
  const c=goal.color,e=Math.abs(st.color.r-c.r)+Math.abs(st.color.g-c.g)+Math.abs(st.color.b-c.b);if(e>.002){st.color.lerp(c,k);mv=1}
  return mv}
 const listeners=[];
 function render(){frame();apply();R.render(S,cam);listeners.forEach(f=>f(project2))}
 const v3=new T.Vector3();const project2=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x+1)/2,(1-v3.y)/2]};
 function loop(t){requestAnimationFrame(loop);if(!vis)return;const dt=Math.min(.05,(t-last)/1000);last=t;
  const mv=step(1-Math.pow(.002,dt));if(st.speed>.01){spin+=dt*st.speed*9;spinners.forEach(o=>o.rotation.x=spin);dirty=2}
  controls.update();if(mv)dirty=3;if(dirty>0){dirty--;render();pace.push(t);if(pace.length>14){const avg=(t-pace[0])/(pace.length-1);pace=[];if(avg>38&&avg<400&&ratio>.8){ratio=Math.max(.8,ratio*.75);size()}}}else pace=[]}
 controls.addEventListener('start',()=>{held=true;az=null;dirty=60});controls.addEventListener('end',()=>{held=false;dirty=60});controls.addEventListener('change',()=>dirty=Math.max(dirty,2));
 controls.target.set(0,.62,0);
 const face=k=>{const v=VIEW[k]||VIEW.hero;return[(front>0?0:Math.PI)+v[0],v[1]]};
 const h=face('hero');cam.position.setFromSphericalCoords(8,h[1],h[0]).add(controls.target);controls.update();
 let ratio=Math.min(devicePixelRatio,small?1.75:2);
 function size(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setPixelRatio(ratio);R.setSize(w,h);cam.aspect=w/h;dirty=3}
 new ResizeObserver(size).observe(box);size();
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;dirty=3}).observe(box);
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const api={
  set(on,color,view,snap){const h=k=>on.includes(k)?1:0;
   goal={tint:h('ppf'),dull:1-h('det'),cf:h('cf'),open:h('mod'),hood:h('pms'),glow:h('perf'),stripe:h('cus'),low:h('sus'),rim:h('whl'),lights:h('mod'),speed:calm?0:h('perf'),color:new T.Color(color)};
   if(snap||calm){KEYS.forEach(k=>st[k]=goal[k]);st.color.copy(goal.color)}
   if(view){[az,pol]=face(view);if(snap||calm){cam.position.setFromSphericalCoords(8,pol,az).add(controls.target);controls.update();az=null}}dirty=5},
  turn(d){az=(az??controls.getAzimuthalAngle())+d;pol=controls.getPolarAngle();dirty=5},
  onFrame:f=>listeners.push(f),front,render,canvas:R.domElement,get:n=>new T.Box3().setFromObject(get(n)).getCenter(new T.Vector3())};
 if(!still)requestAnimationFrame(loop);
 return api}
