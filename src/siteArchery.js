import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {log,crib,bench,rowboat,peeled,grey,boulder} from './backwoods.js'
import {lathe,hash} from './timbers.js'
import {makeFolk} from './folk.js'
import {has} from './props.js'
import {glowball} from './beacons.js'
import {atmosphere} from './portsAir.js'
import {seeded} from '../shared/rules.js'
import {stand,marks,markById,file,den,hoop,outline,skunk,rivals} from '../shared/archery.js'
import {slate,benches,pavilion as P} from '../shared/siteArchery.js'
const {sin,cos,PI,abs,min,max,round,floor,sqrt,hypot,atan2}=Math
const STRAW=0xd8b05c,CREAM=0xf1e4c4,RED=0xb43a28,TEAL=0x2d6b6a,NAVY=0x2f4763
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
const texture=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Years of weather over whatever was painted: grain, scuffs, and bare wood.
function weather(g,W,H,seed,{bare='rgba(196,160,112,',n=90,boards=0}={}){
 const r=seeded(seed)
 for(let i=0;i<n*2;i++){g.strokeStyle=r()<.6?'rgba(20,10,4,.09)':'rgba(255,240,210,.07)';g.lineWidth=1+r()*2;const y=r()*H,x=r()*W,l=W*(.1+.4*r());g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y+(r()-.5)*8,x+l,y);g.stroke()}
 for(let i=0;i<n;i++){g.fillStyle=bare+(.25+.4*r())+')';const x=r()*W,y=r()*H;g.beginPath();g.ellipse(x,y,2+r()*r()*16,1+r()*2.4,(r()-.5)*.3,0,7);g.fill()}
 for(let i=1;i<=boards;i++){const y=H*i/(boards+1);g.fillStyle='rgba(20,10,5,.6)';g.fillRect(0,y,W,3);g.fillStyle='rgba(255,235,200,.18)';g.fillRect(0,y+3,W,2)}
}
// Straw rope, wound from the middle out, with the rings painted over it.
function strawFace(list,seed){
 const [c,g]=canvas(512,512),r=seeded(seed),R=250;g.translate(256,256)
 g.fillStyle='#c79b4b';g.beginPath();g.arc(0,0,R+4,0,7);g.fill()
 list.forEach((col,i)=>{if(!col)return;const q=R*(list.length-i)/list.length*.985;g.fillStyle=col;g.beginPath();for(let k=0;k<=90;k++){const a=k*tau/90,w=q*(1+.008*sin(a*9+i)+.006*sin(a*23));g.lineTo(w*cos(a),w*sin(a))}g.fill()})
 for(let q=6;q<R;q+=9.4){g.strokeStyle='rgba(40,20,6,.42)';g.lineWidth=2.2;g.beginPath();g.arc(0,0,q,0,7);g.stroke()
  const n=round(q*tau/8);for(let k=0;k<n;k++){const a=(k+r()*.6)*tau/n;g.strokeStyle=r()<.5?'rgba(255,238,190,.26)':'rgba(60,34,10,.22)';g.lineWidth=1.3;g.beginPath();g.moveTo((q+1)*cos(a),(q+1)*sin(a));g.lineTo((q+8.6)*cos(a+.09),(q+8.6)*sin(a+.09));g.stroke()}}
 for(let i=0;i<70;i++){const a=r()*tau,q=R*sqrt(r())*.8;g.fillStyle='rgba(38,20,8,.7)';g.beginPath();g.arc(q*cos(a),q*sin(a),1.6+r()*1.6,0,7);g.fill()}
 return texture(c)
}
const paintRings=['#efe6d0','#23262b','#2f6f96','#b33226','#f2c53a']
function boss(root,x,y,z,r,map){
 const m=new Mason();lathe(m,'canvas',STRAW,0,-.15,0,[[r*.4,0],[r*1.02,.015],[r*1.07,.08],[r*1.08,.15],[r*1.06,.24],[r,.29]],40)
 for(let i=0;i<14;i++){const a=i*tau/14;m.cord([[r*1.09*cos(a),-.1,r*1.09*sin(a)],[r*1.11*cos(a+.05),0,r*1.11*sin(a+.05)],[r*1.09*cos(a+.1),.12,r*1.09*sin(a+.1)]],.014,0x7a5526,5)}
 const o=new T.Group(),b=m.finish(root.userData.palette);b.rotation.x=PI/2;o.add(b)
 const face=new T.Mesh(new T.CircleGeometry(r*1.005,48),new T.MeshStandardMaterial({name:'Straw face',map,roughness:.95}));face.position.z=.146;face.receiveShadow=true;o.add(face)
 o.position.set(x,y,z-.15);root.add(o);return o
}
// A shape sawn out of an inch of pine, and painted by somebody who meant it.
function cutout(points,paint,{s=1,thick=.05,px=460,seed=1,wood=0xa8814f}={}){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x0=min(...xs)-.04,x1=max(...xs)+.04,y0=min(...ys)-.04,y1=max(...ys)+.04,W=round((x1-x0)*px),H=round((y1-y0)*px),[c,g]=canvas(W,H)
 g.setTransform(px,0,0,-px,-x0*px,y1*px);paint(g);g.setTransform(1,0,0,1,0,0);weather(g,W,H,seed,{n:round(W*H/6000)})
 const shape=new T.Shape(new T.SplineCurve([...points,points[0]].map(p=>new T.Vector2(...p))).getPoints(points.length*6)),geo=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:true,bevelSize:.008,bevelThickness:.01,bevelSegments:2,curveSegments:4})
 const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-x0)/(x1-x0),(p.getY(i)-y0)/(y1-y0))
 geo.translate(0,0,-thick-.01)
 const m=new T.Mesh(geo,[new T.MeshStandardMaterial({name:'Painted board',map:texture(c),roughness:.62}),new T.MeshStandardMaterial({name:'Sawn edge',color:wood,roughness:.9})]);m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;return m
}
const trace=(g,p,close=true)=>{const c=new T.SplineCurve([...p,...close?[p[0]]:[]].map(q=>new T.Vector2(...q))).getPoints(p.length*8);g.beginPath();c.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y))}
function pikePaint(g){
 const sky=g.createLinearGradient(0,.2,0,-.2);sky.addColorStop(0,'#24432c');sky.addColorStop(.45,'#5d7f36');sky.addColorStop(.72,'#c9c57a');sky.addColorStop(1,'#efe9cf');g.fillStyle=sky;g.fillRect(-1.2,-.5,2.4,1)
 // Fins first, then the bars, then the spots, every one of them by hand.
 for(const [a,b] of [[[-.3,.17],[-.64,.34]],[[-.38,-.13],[-.66,-.3]],[[-.76,.32],[-1.1,-.34]]]){g.save();g.beginPath();g.rect(min(a[0],b[0]),min(a[1],b[1]),abs(a[0]-b[0]),abs(a[1]-b[1]));g.clip();g.fillStyle='#a8402a';g.fillRect(-1.2,-.5,2.4,1);g.strokeStyle='#5b1c12';g.lineWidth=.008;for(let i=0;i<26;i++){g.beginPath();g.moveTo(-.2-i*.036,0);g.lineTo(-.28-i*.045,i%2?.4:-.4);g.stroke()}g.restore()}
 const r=seeded(4);g.fillStyle='#e6dc8e'
 for(let i=0;i<13;i++)for(let k=0;k<4;k++){const x=.36-i*.083-(k%2)*.04,y=.13-k*.062;if(x<-.72)continue;g.beginPath();g.ellipse(x,y,.026+.008*r(),.012,-.15,0,7);g.fill()}
 g.strokeStyle='#1f2e1c';g.lineWidth=.014;trace(g,[[.42,.17],[.34,.08],[.33,-.02],[.4,-.15]],false);g.stroke();g.lineWidth=.008;trace(g,[[.48,.16],[.41,.07],[.4,-.03],[.46,-.14]],false);g.stroke()
 g.strokeStyle='#7c1d16';g.lineWidth=.016;trace(g,[[1.0,-.015],[.86,-.03],[.7,-.055],[.56,-.04]],false);g.stroke()
 g.fillStyle='#fff7e0';for(let i=0;i<9;i++){const x=.93-i*.042,y=-.024-.0035*i;for(const f of [-1,1]){g.beginPath();g.moveTo(x-.013,y);g.lineTo(x+.013,y);g.lineTo(x,y+f*.03);g.fill()}}
 for(const [q,c] of [[.245,'#1f2e1c'],[.235,'#f0c437'],[.135,'#1f2e1c'],[.128,'#f7f1dd'],[.07,'#14181a']]){g.fillStyle=c;g.beginPath();g.arc(.62,.07,q,0,7);g.fill()}
 g.fillStyle='#fff';g.beginPath();g.arc(.59,.1,.02,0,7);g.fill()
}
function skunkPaint(g,i){
 g.fillStyle='#1b1a1e';g.fillRect(-1,-.6,2,1.4);g.strokeStyle='rgba(120,120,150,.25)';g.lineWidth=.006;const r=seeded(i+3);for(let k=0;k<150;k++){const x=-.9+1.5*r(),y=-.4+1*r();g.beginPath();g.moveTo(x,y);g.lineTo(x-.06,y-.02+.02*r());g.stroke()}
 g.fillStyle='#f3efe2';trace(g,[[.5,-.03],[.36,.07],[.2,.09],[.0,.165],[-.22,.175],[-.36,.26],[-.46,.45],[-.64,.56],[-.77,.48],[-.75,.34],[-.6,.26],[-.46,.12],[-.24,.075],[0,.07],[.2,.02],[.38,.0]]);g.fill()
 g.strokeStyle='#1b1a1e';g.lineWidth=.02;trace(g,[[-.42,.2],[-.54,.38],[-.68,.45]],false);g.stroke()
 g.fillStyle='#c9615d';g.beginPath();g.arc(.545,-.085,.028,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(.4,-.03,.03,0,7);g.fill();g.fillStyle='#000';g.beginPath();g.arc(.41,-.03,.017,0,7);g.fill()
 g.strokeStyle='#f3efe2';g.lineWidth=.012;trace(g,[[.5,-.12],[.44,-.135],[.38,-.12]],false);g.stroke()
 g.fillStyle=['#5b7fa8','#c9963a','#b43a28'][i];g.fillRect(.26,-.13,.075,.2)
}
// Everything that blows about, in one call. They all agree about the wind.
function pennants(list){
 const g=new T.PlaneGeometry(1,1,14,2);g.translate(.5,0,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*(1-.8*p.getX(i)));
 const time={value:0},m=new T.MeshStandardMaterial({name:'Pennants',side:T.DoubleSide,roughness:.85});
 m.onBeforeCompile=s=>{s.uniforms.t=time;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float w=position.x,k=instanceMatrix[3].x*1.7+instanceMatrix[3].z;transformed.z+=w*(.2*sin(t*7.4-w*6.5+k)+.07*sin(t*13.1-w*11.+k));transformed.y+=-.13*w*w+.05*w*sin(t*5.3-w*4.+k);')}
 const o=new T.InstancedMesh(g,m,list.length),c=new T.Color(),d=new T.Object3D();o.name='Pennants';o.frustumCulled=false
 list.forEach((q,i)=>o.setColorAt(i,c.setHex(q.c)))
 return {o,update(t,yaw){time.value=t%1000;list.forEach((q,i)=>{d.position.set(q.x,q.y,q.z);d.rotation.set(0,PI/2-yaw+.16*sin(t*.9+i*2),0);d.scale.set(q.L,q.H,1);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.instanceMatrix.needsUpdate=true}}
}
// The slate, chalked up as it happens.
function board(root){
 const [c,g]=canvas(1024,640),map=texture(c),m=new T.Mesh(new T.PlaneGeometry(2.72,1.7),new T.MeshStandardMaterial({name:'Slate',map,roughness:.8}));m.position.set(0,1.95,.052);root.add(m)
 let last=''
 return {draw(list,at,best){
  const key=JSON.stringify([list,at,best]);if(key===last)return;last=key
  g.fillStyle='#22282a';g.fillRect(0,0,1024,640);const r=seeded(9);for(let i=0;i<60;i++){g.fillStyle='rgba(210,220,215,.018)';g.beginPath();g.ellipse(r()*1024,r()*640,60+r()*160,12+r()*36,r()*3,0,7);g.fill()}
  const chalk=(s,x,y,size,a='left',col='#eee9dc')=>{g.font=size+'px "Kalam","Bradley Hand","Segoe Print",cursive';g.textAlign=a;g.fillStyle=col;g.globalAlpha=.92;g.fillText(s,x,y);g.globalAlpha=.25;g.fillText(s,x+1.5,y+1);g.globalAlpha=1}
  chalk('The Long Shoot',36,66,50);g.strokeStyle='rgba(238,233,220,.7)';g.lineWidth=3;g.beginPath();g.moveTo(34,88);g.bezierCurveTo(300,82,700,95,990,86);g.stroke()
  const names=['Lady','Pike','Three','Cork','Bell','Wand']
  if(!list){
   chalk('Best anybody has done',36,148,36,'left','#d9cba2');(best?.length?best:[]).slice(0,6).forEach((q,i)=>{chalk((i+1)+'.  '+q.name,60,210+i*62,42);chalk(String(q.n),930,210+i*62,46,'right')})
   if(!best?.length){chalk('Peverell',60,214,42);chalk('Peverell',60,276,42);chalk('Peverell (again)',60,338,42);chalk('not Osgood',60,400,42,'left','#c9a89a')}
  }else{
   names.forEach((n,i)=>chalk(n,388+i*90,138,28,'center',i===at?'#ffd98a':'#b9b7a8'));chalk('All',968,138,28,'center','#b9b7a8')
   list.slice(0,7).forEach((q,i)=>{const y=204+i*66;chalk(q.name.slice(0,12),40,y,40,'left',q.npc?'#eee9dc':'#ffe3a0');q.scores.forEach((s,k)=>chalk(s.length?s.join(' '):'–',388+k*90,y,32,'center'));chalk(String(q.total),968,y,42,'center',q.npc?'#eee9dc':'#ffe3a0')})
  }
  map.needsUpdate=true
 },dispose(){map.dispose();m.material.dispose()}}
}

export function* fleche(kit){
 const {b,root,ground:G,palette,lights,g}=kit;root.userData.palette=palette
 const {ceil}=Math,flame=new Mason({},{}),moving=new Map(),flags=[],owned=[],group=(x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);root.add(o);return o}
 // --- the stand
 {
  const x0=-stand.w/2,z0=-15,D=stand.d
  for(let i=0;i<74;i++){const x=x0+(i+.5)*stand.w/74;b.at(x,0,z0+D/2,(hash(i,2)-.5)*.006).box('oak',[0xb79468,0xa78358,0xc2a076,0x9d7c55,0xae8c62][floor(hash(i,1)*5)],0,stand.y-.06,0,stand.w/74-.013,.06,D+.1*(hash(i,4)-.3),.78)}
  for(const z of [z0+.35,z0+D/2,z0+D-.35])log(b,[x0-.2,stand.y-.2,z],[-x0+.2,stand.y-.2,z],.14,{tint:peeled[1]})
  for(let i=0;i<9;i++)for(const z of [z0+.35,z0+D/2]){const x=x0+.6+i*(stand.w-1.2)/8,y=G(x,z);if(y<stand.y-.4)log(b,[x,y-.8,z],[x,stand.y-.25,z],.15,{tint:grey[i%4]})}
  // Waist-high rope between turned posts, with a gap for nobody.
  const posts=[...Array.from({length:10},(_,i)=>[x0+.1+i*(stand.w-.2)/9,-14.75]),[x0+.1,-12.5],[-x0-.1,-12.5],[x0+.1,-10.3],[-x0-.1,-10.3]]
  for(const [x,z] of posts){lathe(b,'oak',0x8a5a35,x,stand.y,z,[[.07,0],[.075,.08],[.05,.16],[.055,.6],[.075,.66],[.05,.72],[.07,.8],[.03,.86],[.001,.87]],12)}
  const rope=(p,q)=>b.cord(Array.from({length:9},(_,i)=>{const u=i/8;return [p[0]+(q[0]-p[0])*u,stand.y+.68-.17*4*u*(1-u),p[1]+(q[1]-p[1])*u]}),.021,0xd9c79c,7)
  for(let i=0;i<9;i++)rope(posts[i],posts[i+1]);for(const [i,j] of [[0,10],[10,12],[9,11],[11,13]])rope(posts[i],posts[j])
  // A brass number let into the boards at every place.
  for(let i=0;i<8;i++){const x=-8.8+i*2.75;b.round('brass',brass,x,stand.y-.002,-12.4,.17,.012,.17,24);b.round('plain',0x2a2522,x,stand.y+.009,-12.4,.13,.004,.13,24);for(let k=0;k<=i%4;k++)b.round('brass',gilt,x-.02*(i%4)+.04*k,stand.y+.013,-12.4,.014,.004,.014,8)}
  b.box('oak',0x9d2f22,0,stand.y-.001,-13.55,stand.w-.6,.012,.09)
  for(const x of [-12.6,1.9])quiver(b,x,stand.y,-8.2,x)
  for(let k=0;k<3;k++)b.box('oak',peeled[k],0,.25+k*.35,-6.1+(2-k)*.42,5.6,.09,.46)
 }
 yield
 // --- flags at the four corners, and a sock that tells the truth
 const mast=(x,z,y,h,c,L=2.4,H=.9)=>{log(b,[x,y-.5,z],[x,y+h,z],.075,{tint:0xe9ddc2,sides:10});lathe(b,'brass',gilt,x,y+h,z,[[.04,0],[.1,.07],[.1,.14],[.03,.22],[.012,.4],[.001,.42]],12);flags.push({x,y:y+h-H*.55,z,c,L,H})}
 mast(-14.4,-7.4,1.1,6.4,RED,3,1.1);mast(14.4,-7.4,1.1,6.4,TEAL,3,1.1);mast(-14.4,-14.9,.4,4.6,0xe8b23a,1.9,.6);mast(14.4,-14.9,.4,4.6,0xe8b23a,1.9,.6)
 for(let k=0;k<2;k++){const p=[[-14.4,6.6,-7.4],[14.4,6.6,-7.4]],n=34;const at=u=>[p[0][0]+(p[1][0]-p[0][0])*u,6.5-1.5*4*u*(1-u),-7.4];if(k)continue;b.cord(Array.from({length:25},(_,i)=>at(i/24)),.012,0xcbb98e,5);for(let i=1;i<n;i++)flags.push({x:at(i/n)[0],y:at(i/n)[1]-.03,z:-7.4,c:[RED,CREAM,TEAL,0xe8b23a][i%4],L:.46,H:.32})}
 // --- the slate
 const sl=group(slate.x,G(slate.x,slate.z),slate.z);sl.rotation.y=slate.a;const tally=board(sl)
 {
  const m=b.at(slate.x,G(slate.x,slate.z),slate.z,slate.a)
  for(const f of [-1,1])log(m,[f*1.46,-.5,0],[f*1.46,3.25,0],.09,{tint:peeled[f>0?1:3]})
  m.box('oak',0x6e4a2c,0,1.04,0,2.94,.09,.12);m.box('oak',0x6e4a2c,0,2.78,0,2.94,.1,.12);for(const f of [-1,1])m.box('oak',0x7a5433,f*1.4,1.1,0,.09,1.7,.11);m.box('oak',0x4b3423,0,1.1,-.02,2.76,1.7,.06);m.box('oak',0x8a6540,0,1.0,.13,2.6,.035,.16)
  for(let i=0;i<13;i++){const x=-1.72+i*.265;m.at(x,3.2,.02,0).box('oak',peeled[i%4],0,0,0,.25,.04,.74)}
  for(let i=0;i<5;i++)m.beam('plain',[0xf5f1e4,0xe8c36a,0xf5f1e4][i%3],[-1+i*.17,1.05,.13],[-.93+i*.17,1.05,.14],.018);m.put('candle',1.05,1.035,.13,0,.8)
 }
 yield
 // --- the pavilion
 {
  const y=G(P.x,P.z)-.03,n=16,R=P.r,H=2.35,top=4.35,m=b.at(P.x,y,P.z,.2)
  for(let i=0;i<n;i++){
   const a=i*tau/n,q=(i+1)*tau/n,c=i%2?CREAM:RED,s=(t,r,h,sag=0)=>[r*sin(t),h-sag,r*cos(t)],open=i>=6&&i<=9
   for(let k=0;k<5;k++){const u=k/5,v=(k+1)/5,r0=R*(1-u)+.12,r1=R*(1-v)+.12*(1-v),h0=H+(top-H)*u**1.18,h1=H+(top-H)*v**1.18,f=[s(a,r0,h0),s(q,r0,h0),s(q,r1,h1),s(a,r1,h1)];m.face('canvas',c,...f,.98);m.face('canvas',c,...f.slice().reverse(),.62)}
   const w=(a+q)/2,sc=[s(a,R+.13,H+.02),s(w,R+.17,H-.3),s(q,R+.13,H+.02)];m.face('canvas',i%2?TEAL:CREAM,sc[0],sc[1],sc[2],null,.96);m.face('canvas',i%2?TEAL:CREAM,sc[2],sc[1],sc[0],null,.7)
   if(!open){const f=[s(a,R+.05,0),s(q,R+.05,0),s(q,R+.1,H),s(a,R+.1,H)];m.face('canvas',c,...f,.86);m.face('canvas',c,...f.slice().reverse(),.5)}
   if(i%2===0){m.cord([s(a,R+.12,H),s(a,R+1.5,.05)],.012,0xcdbb90,5);log(m,[...s(a,R+1.45,-.2)],[...s(a,R+1.6,.24)],.03,{tint:peeled[2],sides:6});log(m,s(a,R+.04,-.2),s(a,R+.04,H+.05),.045,{tint:peeled[1],sides:7})}
  }
  log(m,[0,0,0],[0,top+.25,0],.075,{tint:peeled[0]});lathe(m,'brass',gilt,0,top+.2,0,[[.03,0],[.11,.08],[.11,.16],[.03,.25],[.001,.4]],12);flags.push({x:P.x,y:y+top+.42,z:P.z,c:0xe8b23a,L:1.5,H:.5})
  const t=b.at(P.x,y,P.z+1.2);t.box('oak',0x8f6a43,0,.86,0,3.5,.06,.82);for(const f of [-1,1])for(const e of [-1,1])log(t,[f*1.45,0,e*.34],[f*1.3,.88,e*.2],.045,{tint:peeled[2]})
  ;['ham','loaf','cheese','pie'].forEach((k,i)=>t.put(k,-1.35+i*.62,.92,.1*(i%2),i*1.3));for(let i=0;i<6;i++)t.put('tankard',1.0+.24*(i%3),.92,-.2+.34*floor(i/3),i);t.put('apples',.95,.92,.0,1,.01);t.put('jug',.72,.92,.22,2)
  const k=b.at(P.x+2.1,y,P.z-.6,PI/2);k.box('oak',0x7a5a3a,0,.28,0,2.3,.12,.5);for(let i=0;i<2;i++)k.put('keg',-.55+i*1.1,.4,0,PI/2,1.2);b.put('barrel',P.x-2.2,y,P.z+.9,1);b.put('sack',P.x-2.5,y,P.z-.4,2)
  b.lamp(P.x,y+2.5,P.z-.2,1);lights.push({x:P.x,y:y+2.3,z:P.z-.4,power:20})
 }
 for(const s of benches)bench(b,s.x,G(s.x,s.z)-.02,s.z,s.a,2.5,{r:.17})
 for(const [x,z] of [[-12,-7.6],[-4,-7.3],[5.5,-7.3],[13,-7.6]]){log(b,[x,stand.y,z],[x,stand.y+2.5,z],.05,{tint:peeled[2]});b.lamp(x,stand.y+2.35,z-.16,.9);lights.push({x,y:stand.y+2.2,z:z-.4,power:15})}
 for(const [x,z,a] of [[-17.5,4,.3],[-16.2,5.4,1.2],[23,3,.8]]){const m=b.at(x,G(x,z),z,a);m.box('canvas',0xd8b563,0,0,0,1.25,.52,.62,.8);for(const e of [-.34,.34])m.box('oak',0x7d5c30,e,-.004,0,.03,.532,.632);if(a>1)m.at(.1,.52,0,.35).box('canvas',0xcfa955,0,0,0,1.2,.5,.6,.8)}
 yield
 // --- six marks, each on its own box of logs
 const rock=(x,z,w,d,top=.55)=>{const y=G(x,z);crib(b,x,z,w,d,y-.3,top,{r:.16,seed:round(abs(x)+4)});for(let i=0;i<ceil(w/.24);i++)b.box('oak',grey[i%4],x-w/2+.12+i*w/ceil(w/.24),top,z,.215,.05,d+.35,.8)}
 {
  const m=markById.get('lady');rock(m.x,m.z,2.2,1.6)
  for(const f of [-1,1])log(b,[m.x+f*.86,.5,m.z-.28],[m.x+f*.2,3.75,m.z-.34],.055,{tint:peeled[1]});log(b,[m.x,.5,m.z-1.05],[m.x,3.7,m.z-.36],.055,{tint:peeled[3]});log(b,[m.x-.85,1.66,m.z-.16],[m.x+.85,1.66,m.z-.16],.05,{tint:peeled[2]})
  const face=strawFace(paintRings,11);owned.push(face);boss(root,m.x,m.y,m.z,m.r,face)
  // Her hat, and a shawl against the damp.
  const h=b.at(m.x,m.y+m.r+.02,m.z-.12);lathe(h,'canvas',0xe2c078,0,0,0,[[.62,0],[.6,.03],[.33,.07],[.31,.2],[.25,.3],[.12,.35],[.001,.36]],28);lathe(h,'canvas',RED,0,.07,0,[[.325,0],[.33,.03],[.325,.08]],28);h.put('flowers',.26,.08,.2,0,.4)
  flags.push({x:m.x+1.0,y:3.9,z:m.z,c:0xe8b23a,L:1.1,H:.4});log(b,[m.x+1,.5,m.z],[m.x+1,4.15,m.z],.03,{tint:peeled[0],sides:7})
  fire(m.x-1.45,m.z+.1)
 }
 function fire(x,z,y=.55){log(b,[x,y-1.4,z],[x,y+1.1,z],.06,{tint:grey[1]});if(has('cresset'))b.put('cresset',x,y+1.05,z,0,.9)
  flame.fire(x,y+1.42,z,.34,.62,{smoke:.12,halo:3});lights.push({x,y:y+1.9,z,power:18,colour:0xff9a45,on:q=>(q.day??1)<.6})}
 yield
 {
  const m=markById.get('pike'),top=m.y+m.rope+.45;for(const f of [-1,1]){rock(m.x+f*3.3,m.z-.2,1.7,1.7);log(b,[m.x+f*3.3,.4,m.z-.2],[m.x+f*2.9,top+.2,m.z-.2],.13,{tint:peeled[1]});log(b,[m.x+f*3.05,top-1.3,m.z-.2],[m.x+f*1.8,top,m.z-.2],.07,{tint:peeled[2]});flags.push({x:m.x+f*2.88,y:top+.75,z:m.z-.2,c:f>0?TEAL:RED,L:1.1,H:.4});log(b,[m.x+f*2.88,top,m.z-.2],[m.x+f*2.88,top+1,m.z-.2],.025,{tint:peeled[0],sides:6})}
  log(b,[m.x-3.5,top,m.z-.2],[m.x+3.5,top,m.z-.2],.13,{tint:peeled[0]})
  const o=group(m.x,m.y+m.rope,m.z),f=cutout(outline,pikePaint,{thick:.055,seed:21});f.position.y=-m.rope;o.add(f)
  const r=new Mason();for(const e of [-1,1])r.cord([[0,.42,-.03],[e*.03,-.1,-.03],[e*.42,-m.rope+.17,-.03]],.017,0xd9c79c,6);r.round('plain',iron,0,-.04,-.03,.05,.08,.05,10);o.add(r.finish(palette));moving.set('pike',{o,set:s=>{o.rotation.z=s.roll}})
 }
 yield
 {
  const z=markById.get('file').z,[x0,x1]=den,list=file(0)
  for(const [f,x] of [[-1,x0-1.1],[1,x1+1.1]]){
   rock(x,z,3,1.9)
   // A hollow log, big enough for all three of them.
   const m=b.at(x,1.52,z,0),n=22,L=1.45,shell=(r,c,out)=>{for(let i=0;i<n;i++){const a=i*tau/n,q=(i+1)*tau/n,w=t=>r*(1+.05*sin(t*3+f)+.03*sin(t*7)),p=[[-L,w(a)*sin(a),w(a)*cos(a)],[L,w(a)*sin(a),w(a)*cos(a)],[L,w(q)*sin(q),w(q)*cos(q)],[-L,w(q)*sin(q),w(q)*cos(q)]];m.face('oak',c,...(out?p:p.reverse()),out?.85+.12*sin(a*5):.32)}}
   shell(.92,0x8b7355,true);shell(.74,0x4a3423,false)
   for(const e of [-L,L])for(let i=0;i<n;i++){const a=i*tau/n,q=(i+1)*tau/n,w=(r,t)=>[e,r*(1+.05*sin(t*3+f)+.03*sin(t*7))*sin(t),r*(1+.05*sin(t*3+f)+.03*sin(t*7))*cos(t)],p=[w(.74,a),w(.92,a),w(.92,q),w(.74,q)];m.face('oak',0xc9a26a,...(e>0?p:p.reverse()),.9)}
   m.box('plain',0x0c0908,f*.9,-.6,0,.05,1.2,1.3);for(let i=0;i<4;i++)boulder(m,-1+i*.7,.86,.1*(i%2),.5,.12,.5,{seed:i,m:'moss',moss:1,fine:1,planes:6,tint:0x7f9a4e})
   flags.push({x:x+f*1.2,y:3.85,z:z-.4,c:f>0?RED:TEAL,L:1.1,H:.4});log(b,[x+f*1.2,.4,z-.4],[x+f*1.2,4.1,z-.4],.03,{tint:peeled[0],sides:6})
  }
  for(const e of [-.09,.09])log(b,[x0-.4,1.5,z+e-.02],[x1+.4,1.5,z+e-.02],.06,{tint:peeled[1]});for(let x=x0+4.5;x<x1-1;x+=4.5){log(b,[x,G(x,z)-.5,z-.02],[x,1.48,z-.02],.1,{tint:grey[1]})}
  const o=list.map((s,i)=>{const h=group(s.x,s.y,z),c=cutout(skunk,q=>skunkPaint(q,i),{s:s.size,seed:i+31,px:300});h.add(c);const k=new Mason();k.beam('plain',iron,[0,-.13*s.size,-.05],[0,-.62*s.size,-.05],.03);h.add(k.finish(palette));return h})
  moving.set('file',{list:o,set(all){all.forEach((s,i)=>{o[i].visible=s.out;o[i].position.set(s.x,s.y,z);o[i].rotation.z=s.roll*s.face;o[i].scale.x=s.face})}})
 }
 yield
 {
  // A barrel on its side, and the bung is the mark.
  const m=markById.get('cork'),o=group(m.x,m.y,m.z),k=new Mason(),r=m.r
  lathe(k,'oak',0x9a6a3c,0,0,0,[[r*.98,0],[r*1.02,.02],[r*1.17,.3],[r*1.2,.5],[r*1.17,.7],[r*1.02,.98],[r*.98,1]],28);for(const y of [.07,.24,.72,.89])lathe(k,'plain',0x3b3836,0,y,0,[[r*(y>.2&&y<.8?1.165:1.06),0],[r*(y>.2&&y<.8?1.175:1.07),.03],[r*(y>.2&&y<.8?1.165:1.06),.07]],28)
  const n=k.finish(palette);n.rotation.x=PI/2;n.position.z=-1.01;o.add(n)
  const [c,q]=canvas(256,256);q.fillStyle='#a97b48';q.fillRect(0,0,256,256);q.save();q.translate(128,128);for(const [w,col] of [[124,'#efe6d0'],[84,'#b33226'],[42,'#f2c53a']]){q.fillStyle=col;q.beginPath();q.arc(0,0,w,0,7);q.fill()}q.restore();q.strokeStyle='rgba(40,20,8,.6)';q.lineWidth=2.5;for(let i=1;i<6;i++){q.beginPath();q.moveTo(i*43,0);q.lineTo(i*43,256);q.stroke()}weather(q,256,256,77,{n:26})
  const map=texture(c);owned.push(map);const d=new T.Mesh(new T.CircleGeometry(r*.985,32),new T.MeshStandardMaterial({name:'Bung',map,roughness:.6}));d.position.z=-.004;o.add(d)
  const f=new Mason();log(f,[0,r,-.5],[0,1.7,-.5],.022,{tint:peeled[0],sides:6});o.add(f.finish(palette));flags.push({x:m.x,y:m.y+1.62,z:m.z-.5,c:0xe8b23a,L:.8,H:.3,rides:'cork'})
  moving.set('cork',{o,set:s=>{o.position.set(s.x,s.y,m.z);o.rotation.z=s.roll}})
 }
 {
  const m=markById.get('bell');rock(m.x,m.z,3.4,2);const top=4.6
  for(const f of [-1,1]){log(b,[m.x+f*1.45,.4,m.z+.0],[m.x+f*1.2,top+.1,m.z],.11,{tint:peeled[1]});log(b,[m.x+f*1.1,.4,hoop.z],[m.x+f*1.1,top+.1,hoop.z],.07,{tint:peeled[2]});log(b,[m.x+f*1.1,G(m.x+f,hoop.z)-.4,hoop.z],[m.x+f*1.1,.6,hoop.z],.1,{tint:grey[2]});log(b,[m.x+f*1.1,1.1,hoop.z],[m.x+f*1.4,1.1,m.z],.06,{tint:peeled[3]})}
  log(b,[m.x-1.6,top,m.z],[m.x+1.6,top,m.z],.12,{tint:peeled[0]});log(b,[m.x-1.4,top,hoop.z],[m.x+1.4,top,hoop.z],.08,{tint:peeled[1]})
  const o=group(m.x,top-.15,m.z),k=new Mason(),y=m.y-(top-.15);lathe(k,'brass',0xb98a3e,0,y-.5,0,[[.47,0],[.5,.02],[.46,.1],[.39,.3],[.34,.6],[.3,.8],[.2,.92],[.001,.97]],34);lathe(k,'brass',0xd9a94e,0,y-.42,0,[[.475,0],[.482,.02],[.465,.04]],34);lathe(k,'brass',0xd9a94e,0,y+.2,0,[[.315,0],[.33,.02],[.31,.04]],34);k.round('plain',iron,0,y-.62,0,.07,.16,.07,12);k.beam('plain',iron,[0,y+.45,0],[0,.05,0],.05);o.add(k.finish(palette))
  moving.set('bell',{o,ring:0,set(s,t){const a=t-this.ring;o.rotation.x=a>=0&&a<7?.34*sin(a*5.2)*Math.exp(-a*.55):0}})
  const h=group(hoop.x,hoop.y,hoop.z),i=new T.Mesh(new T.TorusGeometry(hoop.r+.028,.028,12,48),new T.MeshStandardMaterial({name:'Ring',color:0xb8412e,roughness:.45,metalness:.35}));i.castShadow=true;h.add(i);const w=new Mason();w.cord([[0,hoop.r+.05,0],[0,top-hoop.y-.05,0]],.018,0x39342f,6);h.add(w.finish(palette));moving.set('hoop',{o:h,set:(s,t)=>{h.rotation.y=hoop.turn(t)}})
  flags.push({x:m.x+1.2,y:top+.75,z:m.z,c:TEAL,L:1.2,H:.42});log(b,[m.x+1.2,top,m.z],[m.x+1.2,top+1,m.z],.026,{tint:peeled[0],sides:6});fire(m.x-2.1,m.z)
 }
 yield
 {
  const m=markById.get('wand');rock(m.x,m.z,3,2)
  for(const f of [-1,1])log(b,[m.x+f*1.2,.5,m.z-.35],[m.x+f*.3,4.3,m.z-.4],.07,{tint:peeled[1]});log(b,[m.x,.5,m.z-1.3],[m.x,4.2,m.z-.4],.07,{tint:peeled[3]});log(b,[m.x-1.15,1.58,m.z-.2],[m.x+1.15,1.58,m.z-.2],.06,{tint:peeled[2]})
  const face=strawFace([null,null,null],12);owned.push(face);boss(root,m.x,m.y,m.z-.05,m.r,face)
  const half=[-1,1].map(f=>{const o=group(m.x,.56,m.z+.16),k=new Mason();k.tube('plain',0xf6efda,[[f*.026,0,0],[f*.027,1.1,.004],[f*.024,2.0,-.004],[f*.02,2.84,0]],.03,8);for(const y of [.5,1.2,1.9])k.round('plain',0xb9a274,f*.03,y,0,.033,.03,.033,8);o.add(k.finish(palette));return o})
  moving.set('wand',{split:-99,set(s,t){const a=t-this.split,k=a<0?0:min(1,a*3.2)*(a<30?1:0);half.forEach((o,i)=>{const f=i?1:-1;o.rotation.z=-f*k*(.42+.05*sin(a*9)*Math.exp(-a*1.6))})}})
  flags.push({x:m.x-1.4,y:4.7,z:m.z,c:RED,L:1.5,H:.5});log(b,[m.x-1.4,.4,m.z],[m.x-1.4,5,m.z],.035,{tint:peeled[0],sides:6});fire(m.x+1.9,m.z)
 }
 yield
 // --- boats that brought everybody
 const boats=[[-20,-8,1.9],[-22.5,-4.5,1.7],[21,-6,-2.2]].map(([x,z,a],i)=>{b.cord([[x-1.9*sin(a),.4,z-1.9*cos(a)],[x-4*sin(a),.35,z-4*cos(a)]],.013,0xb9a983,5);return rowboat(kit,x,z,a,{paint:[0x2f6d5e,0x27536f,0xb58a34][i],load:i===1?m=>m.put('basket',0,.1,1.2,1):undefined})})
 const kinds=['goodwife','merchant','elder','docker','maid','crone','clerk','sailor','smith','cook','rover'],dyes=[0x7a3f2c,0x2f5d6b,0x4d6b3a,null,0x5a3a5e,0xa57a2f,null],crowd=[]
 for(const [i,s] of benches.entries())for(const e of [-.7,.62]){if(hash(i*3+e*9,7)<.36)continue;const x=s.x+cos(s.a)*e,z=s.z-sin(s.a)*e;crowd.push({id:'c'+crowd.length,x,z,y:G(x,z)-.06,a:PI,as:kinds[(i*3+(e>0?1:0))%11],dye:dyes[(i*2+(e>0?1:0))%7]||undefined,pose:'sit',far:75,rest:'sit'})}
 const folk=makeFolk(kit,[
  {id:'dibble',x:-11.6,z:-9.9,y:stand.y,a:-.9,as:'clerk',dye:0x7b3b2c,far:120},
  ...rivals.map((r,i)=>({id:r.id,kind:'archer',x:r.x,z:r.z,y:stand.y,a:PI,as:['elder','maid','archer'][i],dye:[0xa57a2f,0x4d7a4a,undefined][i],size:[1,.92,1.04][i],pose:'aim',far:160})),
  ...crowd,{id:'pour',x:P.x+.2,z:P.z+2,y:G(P.x,P.z+2),a:PI,as:'cook'}])
 const cloth=pennants(flags);root.add(cloth.o)
 const spot=glowball(0xffd27a,2.6);root.add(spot);spot.visible=false
 const archers=new Map(folk.all.filter(q=>q.o.kind==='archer').map(q=>[q.o.id,q]))
 g.range={moving,flags,archers,crowd:folk.all.filter(q=>q.o.rest),tally,spot,root,
  // Pleasure goes round a crowd in about a second.
  cheer(k){this.joy=max(this.joy||0,k)}}
 function quiver(m,x,y,z,seed){
  lathe(m,'oak',0x8a5f38,x,y,z,[[.27,0],[.3,.05],[.35,.35],[.34,.6],[.29,.86],[.27,.87],[.27,.8]],22);for(const h of [.12,.62])lathe(m,'plain',0x3b3836,x,y+h,z,[[h>.5?.345:.325,0],[h>.5?.35:.335,.03],[h>.5?.34:.34,.07]],22);m.round('plain',0x1c1510,x,y+.76,z,.27,.02,.27,18)
  for(let i=0;i<22;i++){const a=hash(i,seed)*tau,r=.22*sqrt(hash(i,seed+1)),l=1.18+.1*hash(i,3),p=[x+r*cos(a),y+.6,z+r*sin(a)],q=[x+r*1.5*cos(a),y+l,z+r*1.5*sin(a)];m.beam('oak',0xd9bf8d,p,q,.011);const c=[0xc8963a,0x58a06a,0xe9e4d6,0xb43a28,0x3a6a94][i%5];for(let k=0;k<3;k++){const w=k*tau/3+a,d=[.026*cos(w),0,.026*sin(w)],u=t=>p.map((v,j)=>v+(q[j]-v)*t),A=u(.76),B=u(.95),C=u(.98),D=u(.83);const f=[A,B,B.map((v,j)=>v+d[j]),D.map((v,j)=>v+d[j])];m.face('canvas',c,...f,1);m.face('canvas',c,...f.slice().reverse(),.8)}}
 }
 const night=atmosphere(flame.fx);for(const a of night)root.add(a)
 return {
  update(o){
   const now=g.butts?.now??o.t,R=g.range
   for(const m of marks){const q=moving.get(m.id);if(q)q.set(m.many?file(now):m.at(now),now)}
   moving.get('hoop').set(null,now);const c=markById.get('cork').at(now);for(const f of flags)if(f.rides){f.x=c.x-1.1*sin(c.roll);f.y=c.y+1.55}
   if(o.d<900)cloth.update(o.t,g.butts?.wind??0)
   for(const f of night)f.visible=o.night>.35
   R.joy=max(0,(R.joy||0)-o.dt*.42);for(const [i,q] of R.crowd.entries()){const up=R.joy>.12+.5*hash(i,3);q.o.pose=up?(hash(i,4)<.5&&R.joy>.5?'cheer':'clap'):'sit';const w=up&&q.o.pose==='cheer'?.42:0;q.group.position.y=q.o.y+w*.0}
   for(const k of boats)k.bob(o.t);folk.update(o)
   g.butts?.stage(o)
  },
  dispose(){folk.dispose();tally.dispose();owned.forEach(t=>t.dispose());root.traverse(m=>{for(const q of [m.material].flat())if(['Painted board','Sawn edge','Straw face','Bung','Ring','Pennants'].includes(q?.name)){q.map?.dispose();q.dispose()}});if(g.range?.root===root)g.range=null}
 }
}
