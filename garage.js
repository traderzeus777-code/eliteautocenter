// The shop around the car, modelled on photos of the real garage. Local axes: +z faces the opening camera view, x runs left to right, metres.
import * as T from 'three';
const SLATE='#44474c';
const rnd=(s=>()=>(s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296))(7);
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const grime=(x,w,h,n=900)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'190,200,210'},${rnd()*.035})`;x.fillRect(rnd()*w,rnd()*h,10+rnd()*90,2+rnd()*26)}};
const pool=(x,cx,cy,r,a,c='255,244,226')=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r)};
const shade=(x,w,h,top,bot)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(0,0,0,${top})`);g.addColorStop(.45,'rgba(0,0,0,.12)');g.addColorStop(1,`rgba(0,0,0,${bot})`);x.fillStyle=g;x.fillRect(0,0,w,h)};
const ribs=(x,px,py,w,h,c,step)=>{x.fillStyle=c;x.fillRect(px,py,w,h);for(let i=0;i<w;i+=step){x.fillStyle='rgba(0,0,0,.42)';x.fillRect(px+i,py,step*.22,h);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(px+i+step*.3,py,step*.14,h)}};

export function garage({logo,ghost,small}){
 const G=new T.Group(),basic=(map,o={})=>new T.MeshBasicMaterial({map,...o});
 const add=(geo,mat,x,y,z,ry=0,rx=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');G.add(m);return m};
 const P=(w,h)=>new T.PlaneGeometry(w,h),B=(w,h,d)=>new T.BoxGeometry(w,h,d);

 // Left wall: breeze blocks letting daylight through, and the red stripe.
 const left=canvas(2048,400,(x,w,h)=>{const k=w/32;x.fillStyle=SLATE;x.fillRect(0,0,w,h);grime(x,w,h);
  for(let X=.6;X<31.4;X+=.36){if(Math.abs((X+2)%4-2)>1.8)continue;for(let Y=.95;Y<3.3;Y+=.36){x.fillStyle='#2b3036';x.fillRect(X*k,Y*k,.34*k,.34*k);x.fillStyle=`rgba(205,221,233,${.66+rnd()*.34})`;x.beginPath();x.arc((X+.17)*k,(Y+.17)*k,.105*k,0,7);x.fill()}}
  for(let i=0;i<8;i++)pool(x,(2+i*4)*k,2.9*k,2.6*k,.22);
  shade(x,w,h,.62,.42);x.fillStyle='#a30f1a';x.fillRect(0,4.55*k,w,.2*k);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,4.55*k,w,.03*k)});
 add(P(32,6.25),basic(left),-9,3.125,-4,Math.PI/2);
 // Back wall with the lit badge.
 const back=canvas(1152,512,(x,w,h)=>{x.fillStyle=SLATE;x.fillRect(0,0,w,h);const k=w/18;ribs(x,0,h-3.3*k,4.6*k,3.3*k,'#74101a',.22*k);ribs(x,12.6*k,h-3.3*k,5.4*k,3.3*k,'#74101a',.22*k);grime(x,w,h,400);shade(x,w,h,.72,.5);pool(x,7.7*k,h-4*k,4.6*k,.42);pool(x,2.5*k,h-3*k,3*k,.14)});
 add(P(18,8),basic(back),0,4,-20);
 add(P(3.5,2.57),new T.MeshBasicMaterial({map:logo,transparent:true,fog:false}),-1.3,4.05,-19.8);
 // Right and entrance walls.
 const side=(door)=>canvas(1024,256,(x,w,h)=>{x.fillStyle=SLATE;x.fillRect(0,0,w,h);ribs(x,w*.3,h*.42,w*.4,h*.58,'#74101a',11);if(door){const g=x.createLinearGradient(0,h*.72,0,h);g.addColorStop(0,'#eaf2f7');g.addColorStop(1,'#b9c6cd');x.fillStyle=g;x.fillRect(w*.3,h*.72,w*.4,h*.28)}grime(x,w,h,300);shade(x,w,h,.6,.3)});
 add(P(32,6.25),basic(side(false)),9,3.125,-4,-Math.PI/2);add(P(18,8),basic(side(true)),0,4,12,Math.PI);

 // Pitched steel roof, skylights and trusses.
 const ridge=[1.5,7.9],roof=canvas(1024,256,(x,w,h)=>{x.fillStyle='#23272b';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(i,0,3,h);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(i+4,0,2,h)}for(let i=0;i<4;i++){const X=(5+i*7)/32*w;x.fillStyle='#f2f7fa';x.fillRect(X,h*.36,26,h*.34);pool(x,X+13,h*.52,120,.2,'215,228,238')}});
 for(const[x0,y0]of[[-9,6.2],[9,6.2]]){const dx=ridge[0]-x0,dy=ridge[1]-y0,l=Math.hypot(dx,dy),g=P(32,l),m=new T.Mesh(g,basic(roof,{side:T.DoubleSide}));const e=new T.Matrix4().makeBasis(new T.Vector3(0,0,-1),new T.Vector3(dx/l,dy/l,0),new T.Vector3(0,0,-1).cross(new T.Vector3(dx/l,dy/l,0)));m.quaternion.setFromRotationMatrix(e);m.position.set((x0+ridge[0])/2,(y0+ridge[1])/2,-4);G.add(m)}
 const bars=[],bar=(a,b,t=.07)=>bars.push([a,b,t]);
 for(let z=9;z>=-19;z-=4){const top=x=>x<ridge[0]?6.1+(x+9)/(ridge[0]+9)*1.65:7.75-(x-ridge[0])/(9-ridge[0])*1.65;
  bar([-9,5.75,z],[9,5.75,z],.1);bar([-9,6.05,z],[1.5,7.7,z],.1);bar([1.5,7.7,z],[9,6.05,z],.1);
  for(let x=-9;x<9;x+=1.5){bar([x,5.75,z],[x+.75,top(x+.75),z],.05);bar([x+.75,top(x+.75),z],[x+1.5,5.75,z],.05)}
  bar([-8.85,0,z],[-8.85,5.75,z],.12);bar([-8.45,0,z],[-8.45,5.75,z],.08);for(let y=0;y<5.4;y+=.9){bar([-8.85,y,z],[-8.45,y+.45,z],.04);bar([-8.45,y+.45,z],[-8.85,y+.9,z],.04)}}
 for(const x of[-5.5,-2,5])bar([x,6.1+(x<1.5?(x+9)/10.5*1.65:1.65-(x-1.5)/7.5*1.65),-20],[x,6.1+(x<1.5?(x+9)/10.5*1.65:1.65-(x-1.5)/7.5*1.65),12],.08);
 const im=new T.InstancedMesh(B(1,1,1),new T.MeshStandardMaterial({color:'#2e343a',roughness:.55,metalness:.5}),bars.length),o=new T.Object3D();
 bars.forEach(([a,b,t],i)=>{const A=new T.Vector3(...a),C=new T.Vector3(...b);o.position.copy(A).add(C).multiplyScalar(.5);o.up.set(0,1,0);if(Math.abs(C.y-A.y)>A.distanceTo(C)*.99)o.up.set(1,0,0);o.lookAt(C.clone().add(new T.Vector3()));o.scale.set(t,t,A.distanceTo(C));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;G.add(im);
 // Note: lookAt on an unparented object uses world axes, which match the group's local ones here.
 const tube=new T.MeshBasicMaterial({color:new T.Color('#fff6e8').multiplyScalar(2.6),fog:false}),cap=new T.MeshStandardMaterial({color:'#1b1d1f',roughness:.6});
 for(const x of[-5.6,-.4])for(let z=6;z>-19;z-=4.2){add(B(.1,.05,1.7),tube,x,5.2,z);add(B(.2,.07,1.8),cap,x,5.26,z)}

 // Upstairs glass showroom, lit warm, with a car on display.
 const X0=1.9,X1=9,Z0=-6,Z1=-15,Y0=3.05,Y1=5.6,W=X1-X0,D=Z0-Z1;
 const slate=canvas(256,64,(x,w,h)=>{x.fillStyle='#3a3d42';x.fillRect(0,0,w,h);grime(x,w,h,120);shade(x,w,h,.1,.45)});
 const box=(w,h,d,x,y,z,m)=>add(B(w,h,d),m,x,y,z);
 const sl=basic(slate);
 box(W,.62,.2,X0+W/2,Y0-.3,Z0,sl);box(.2,.62,D,X0,Y0-.3,Z0-D/2,sl);
 box(W+.1,2.1,.12,X0+W/2,Y1+1.05,Z0+.02,sl);box(.12,1.8,D,X0-.02,Y1+.9,Z0-D/2,sl);
 const warmFloor=canvas(512,512,(x,w,h)=>{x.fillStyle='#7a5a38';x.fillRect(0,0,w,h);pool(x,w*.5,h*.45,w*.5,.75,'255,214,150');grime(x,w,h,200)});
 add(P(W,D),basic(warmFloor),X0+W/2,Y0+.01,Z0-D/2,0,-Math.PI/2);
 const under=new T.MeshBasicMaterial({color:'#15171a'});add(P(W,D),under,X0+W/2,Y0-.6,Z0-D/2,0,Math.PI/2);
 const warmWall=canvas(512,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f3cf95');g.addColorStop(.35,'#b98d56');g.addColorStop(1,'#6b4c2e');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<6;i++)pool(x,w*(.08+i*.17),18,90,.55,'255,236,200');x.strokeStyle='rgba(40,25,12,.28)';for(let i=1;i<6;i++){x.beginPath();x.moveTo(w*i/6,0);x.lineTo(w*i/6,h);x.stroke()}});
 add(P(W,Y1-Y0),basic(warmWall),X0+W/2,(Y0+Y1)/2,Z1+.02);add(P(D,Y1-Y0),basic(warmWall),X1-.02,(Y0+Y1)/2,Z0-D/2,-Math.PI/2);
 add(P(W,D),new T.MeshBasicMaterial({color:'#8c6a43'}),X0+W/2,Y1,Z0-D/2,0,Math.PI/2);
 const spot=new T.MeshBasicMaterial({color:new T.Color('#ffe4b4').multiplyScalar(3)});for(let i=0;i<5;i++)for(const z of[-7.4,-10])box(.34,.04,.1,X0+.9+i*1.35,Y1-.03,z,spot);
 const pane=new T.MeshPhysicalMaterial({color:'#dfe8ea',transparent:true,opacity:.09,roughness:.03,metalness:0,depthWrite:false,side:T.DoubleSide});
 add(P(W,Y1-Y0),pane,X0+W/2,(Y0+Y1)/2,Z0+.02);add(P(D,Y1-Y0),pane,X0,(Y0+Y1)/2,Z0-D/2,Math.PI/2);
 const steel=new T.MeshStandardMaterial({color:'#30363c',roughness:.4,metalness:.7});
 for(let x=X0;x<=X1;x+=1.78)box(.05,Y1-Y0,.05,x,(Y0+Y1)/2,Z0,steel);for(let z=Z0;z>=Z1;z-=1.8)box(.05,Y1-Y0,.05,X0,(Y0+Y1)/2,z,steel);
 for(const z of[-6.1,-10.5,-14.9])box(.28,Y0,.28,X0+.1,Y0/2,z,steel);
 const glow=new T.PointLight('#ffce8c',26,11,1.5);glow.position.set(5.4,5.1,-8.2);G.add(glow);
 const red=ghost('#c10f1d');red.position.set(5.2,Y0+.02,-8.9);red.rotation.y=Math.PI/2-.16;G.add(red);

 // Work bay under the showroom.
 const bay=canvas(512,192,(x,w,h)=>{x.fillStyle='#2a2f35';x.fillRect(0,0,w,h);grime(x,w,h,150);for(let i=0;i<4;i++){const X=24+i*122;x.fillStyle=i%2?'#6d1018':'#1b1e21';x.fillRect(X,74,104,118);for(let j=0;j<5;j++){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X+6,82+j*22,92,2);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(X+30,88+j*22,44,3)}}pool(x,256,50,200,.2);shade(x,w,h,.4,.3)});
 add(P(W,2.45),basic(bay),X0+W/2,1.22,-11);

 // Blue two-post lifts; one holds a car.
 const blue=new T.MeshStandardMaterial({color:'#173c80',roughness:.42,metalness:.35}),dark=new T.MeshStandardMaterial({color:'#15171a',roughness:.7}),sh=canvas(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}),shm=new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false});
 const shadow=(w,d,x,z)=>{const m=add(P(w,d),shm,x,.012,z,0,-Math.PI/2);m.renderOrder=1};
 const lift=(x,z)=>{for(const s of[-1,1]){box(.26,3.5,.34,x+s*1.62,1.75,z,blue);box(.5,.05,.6,x+s*1.62,.03,z,blue);box(.32,.3,.4,x+s*1.55,1.42,z,dark);for(const d of[-1,1]){const a=box(1,.08,.1,x+s*1.1,1.34,z+d*.42,dark);a.rotation.y=s*d*.9}}box(3.5,.16,.2,x,3.55,z,blue);shadow(4.6,5.4,x,z)};
 lift(-5.6,-9.5);lift(-5.6,-15.6);
 const up=ghost('#1546a6');up.position.set(-5.6,1.38,-9.5);up.rotation.y=Math.PI+.02;G.add(up);
 // Red drive-on ramps, tool chests, tire stacks.
 const redM=new T.MeshStandardMaterial({color:'#6f0d14',roughness:.32,metalness:.3});
 for(const x of[-7.3,-5.5]){box(.55,.1,4.6,x,.42,-1.8,dark);box(.5,.14,4.5,x,.31,-1.8,redM);box(.3,.24,3,x,.12,-1.8,redM)}shadow(4,6.4,-6.4,-1.8);
 for(const[z,h]of[[2.6,1.1],[-5.4,1.35],[-6.5,1.1]]){box(.62,h,.95,-8.1,h/2+.08,z,redM);for(let j=1;j<6;j++)box(.02,.015,.8,-7.78,.1+h*j/6,z,steel);box(.66,.05,1,-8.1,h+.1,z,dark);shadow(1.5,1.8,-8,z)}
 const tire=new T.TorusGeometry(.24,.115,10,24);for(const[x,z,n]of[[-7.9,-12.2,4],[-7.9,-13,3],[1.2,-16.6,5],[8.1,-3.2,4]])for(let i=0;i<n;i++)add(tire,dark,x,.12+i*.225,z,0,-Math.PI/2);

 // Steel stair up to the showroom.
 const tread=new T.MeshStandardMaterial({color:'#5d7386',roughness:.5,metalness:.4});
 for(let i=0;i<13;i++)box(1.3,.06,.3,7.9,.24+i*.235,-1.4-i*.35,tread);
 for(const x of[7.22,8.58]){const r=box(.08,.2,5.5,x,1.6,-3.5,tread);r.rotation.x=.59;const h=box(.05,.05,5.5,x,2.65,-3.5,steel);h.rotation.x=.59;for(let i=0;i<5;i++)box(.04,1,.04,x,.75+i*.7,-1.6-i*1.05,steel)}
 if(small){red.traverse(o=>o.layers.set(1));up.traverse(o=>o.layers.set(1))}
 return G}
