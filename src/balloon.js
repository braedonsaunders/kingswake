import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {glowball} from './beacons.js'
import {curve} from './masonry.js'
import {hash} from './timbers.js'
import {has,single} from './props.js'
const {sin,cos,PI,abs,min,max,hypot,floor,round}=Math

// A silk bag, a wicker basket and a great deal of rope. Heights are above the
// floor of the basket.
export const mouth=3.5,crown=mouth+18.2,rim=1.04,wide=1.28,deep=1.02
const side=[[.98,0],[1.32,.85],[2.35,2.75],[3.85,5.1],[5.35,7.6],[6.55,10.2],[7.05,12.6],[6.75,14.8],[5.35,16.6],[3.1,17.8],[1.15,18.15],[.03,18.2]]
const gores=20
function bag(u,v){
 const s=curve(side.map(([r,y])=>[r,y,0]),8),geo=new T.BufferGeometry(),P=[],U=[],I=[]
 const lens=[0];for(let i=1;i<s.length;i++)lens.push(lens[i-1]+hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]))
 const at=t=>{const d=t*lens.at(-1);let i=1;while(i<s.length-1&&lens[i]<d)i++;const f=(d-lens[i-1])/(lens[i]-lens[i-1]||1);return [s[i-1][0]+(s[i][0]-s[i-1][0])*f,s[i-1][1]+(s[i][1]-s[i-1][1])*f]}
 for(let j=0;j<=v;j++){
  const t=j/v,[r,y]=at(t)
  for(let i=0;i<=u;i++){
   // Each strip of silk swells between its seams.
   const a=i/u*tau,puff=abs(sin(a*gores/2))**.7,k=1+(.034*puff-.018)*min(1,t*5)*(1-t**6)
   P.push(r*k*sin(a),y+mouth,r*k*cos(a));U.push(i/u,t)
   if(i&&j){const n=u+1,q=j*n+i;I.push(q-n-1,q-n,q,q-n-1,q,q-1)}
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(I);geo.computeVertexNormals()
 // Close the seam where the sheet meets itself.
 const N=geo.attributes.normal;for(let j=0;j<=v;j++){const p=j*(u+1),q=p+u,x=N.getX(p)+N.getX(q),y=N.getY(p)+N.getY(q),z=N.getZ(p)+N.getZ(q),l=hypot(x,y,z)||1;N.setXYZ(p,x/l,y/l,z/l);N.setXYZ(q,x/l,y/l,z/l)}
 return geo
}
// Painted silk. x runs round the balloon, y down from the crown.
const W=2048,H=1024
const ink=(g,c,f)=>{g.fillStyle=c;g.beginPath();f();g.fill()}
const each=(n,f)=>{for(let i=0;i<n;i++)f(i*W/n,W/n,i)}
const star=(g,x,y,r,n=5,k=.42,squash=1)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n-PI/2,q=i%2?r*k:r;g[i?'lineTo':'moveTo'](x+q*cos(a)*squash,y+q*sin(a))}g.closePath();g.fill()}
const band=(g,c,y,h)=>{g.fillStyle=c;g.fillRect(0,y,W,h)}
const swags=(g,c,line,y,n,drop,h)=>each(n,(x,w)=>{
 ink(g,c,()=>{g.moveTo(x,y);g.quadraticCurveTo(x+w/2,y+drop,x+w,y);g.lineTo(x+w,y+h);g.quadraticCurveTo(x+w/2,y+drop+h*1.7,x,y+h)})
 g.strokeStyle=line;g.lineWidth=4;g.beginPath();g.moveTo(x,y+h);g.quadraticCurveTo(x+w/2,y+drop+h*1.7,x+w,y+h);g.stroke()
 g.fillStyle=line;for(let i=1;i<9;i++){const t=i/9,Y=(1-t)*(1-t)*(y+h)+2*t*(1-t)*(y+drop+h*1.7)+t*t*(y+h);g.fillRect(x+w*t-1.5,Y,3,11)}
 ink(g,line,()=>{g.ellipse(x,y+h*.5,9,13,0,0,tau)});g.fillRect(x-5,y+h*.6,10,h*.8)
})
const sun=(g,x,y,r,face,gold)=>{g.fillStyle=gold;star(g,x,y,r,16,.66);ink(g,face,()=>g.arc(x,y,r*.55,0,tau));g.strokeStyle=gold;g.lineWidth=r*.05;g.beginPath();g.arc(x,y,r*.47,0,tau);g.stroke()
 g.strokeStyle='#7a4a1c';g.lineWidth=r*.045;for(const f of [-1,1]){g.beginPath();g.arc(x+f*r*.18,y-r*.08,r*.08,PI*1.1,PI*1.9);g.stroke()}g.beginPath();g.arc(x,y+r*.05,r*.22,.25,PI-.25);g.stroke()}
const paints={
 // Hobb's. Loud, and mended.
 westair(g){
  each(gores,(x,w,i)=>{g.fillStyle=i%2?'#efdfb6':'#b2301d';g.fillRect(x,0,w+1,H)})
  band(g,'#8d2114',0,70);g.fillStyle='#f0c25a';each(10,(x,w)=>star(g,x+w/2,150,46,8,.4))
  band(g,'#d99a2b',352,92);band(g,'#7d1d12',344,9);band(g,'#7d1d12',443,9);each(20,(x,w)=>ink(g,'#7d1d12',()=>{g.moveTo(x,443);g.lineTo(x+w/2,362);g.lineTo(x+w,443)}));each(20,(x,w)=>ink(g,'#f3e2b4',()=>g.arc(x,374,9,0,tau)))
  each(5,(x,w)=>sun(g,x+w/2,300,86,'#f7d98a','#e2a233'))
  swags(g,'#d99a2b','#7d1d12',560,10,54,34);band(g,'#d99a2b',890,26);each(40,(x,w)=>ink(g,'#d99a2b',()=>{g.moveTo(x,916);g.lineTo(x+w/2,950);g.lineTo(x+w,916)}));band(g,'#8d2114',985,40)
  // Three patches, none of which is anything like the right colour.
  for(const [x,y,w,h,c,a] of [[330,480,120,84,'#4f7a8c',.1],[1290,250,86,110,'#6d8a4a',-.14],[1700,640,96,74,'#c9b0d8',.2]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.fillRect(-w/2,-h/2,w,h);g.strokeStyle='#2c1a12';g.lineWidth=3;g.setLineDash([9,7]);g.strokeRect(-w/2+5,-h/2+5,w-10,h-10);g.restore()}
 },
 // Lucien's. Three hundred and sixty stars, and he has counted.
 roundair(g){
  const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'#0d1c3d');s.addColorStop(.5,'#1c3a6c');s.addColorStop(1,'#2d5b8c');g.fillStyle=s;g.fillRect(0,0,W,H)
  for(let i=0;i<360;i++){const y=60+560*hash(i,3)**.8,x=W*hash(i,1);g.fillStyle=i%7?'#e8ecf2':'#f2cf7a';star(g,x,y,i%9?5+7*hash(i,2):17,i%9?5:8,.36,1+.5*(1-min(1,y/330)))}
  each(5,(x,w)=>{const X=x+w*.5,Y=330;ink(g,'#eef0ee',()=>g.arc(X,Y,74,0,tau));ink(g,'#1a3563',()=>g.arc(X+32,Y-10,66,0,tau));g.fillStyle='#f2cf7a';star(g,X+42,Y-4,24,8,.36)})
  band(g,'#c9ced6',628,8);band(g,'#e9e4d4',648,58);band(g,'#c9ced6',718,8);each(40,(x,w,i)=>ink(g,i%2?'#1f3d6b':'#a9b7c9',()=>{g.moveTo(x+w/2,653);g.lineTo(x+w-6,677);g.lineTo(x+w/2,701);g.lineTo(x+6,677)}))
  swags(g,'#e9e4d4','#9aa5b5',760,20,34,22);band(g,'#e9e4d4',950,14);band(g,'#13284f',985,40)
 },
 // Ozias's. Quiet, and very carefully done.
 eastair(g){
  each(gores,(x,w,i)=>{g.fillStyle=i%2?'#1d5742':'#17483a';g.fillRect(x,0,w+1,H)})
  band(g,'#0f352a',0,60);each(10,(x,w)=>{ink(g,'#efe2bd',()=>{g.moveTo(x+w/2,80);g.quadraticCurveTo(x+w*.9,190,x+w/2,300);g.quadraticCurveTo(x+w*.1,190,x+w/2,80)});ink(g,'#c5732a',()=>{g.moveTo(x+w/2,130);g.quadraticCurveTo(x+w*.7,190,x+w/2,254);g.quadraticCurveTo(x+w*.3,190,x+w/2,130)})})
  band(g,'#c5732a',340,14);band(g,'#efe2bd',362,96);band(g,'#c5732a',466,14)
  // A line of geese, all going the same way.
  each(16,(x,w,i)=>{g.save();g.translate(x+w/2,410+7*sin(i*1.7));g.scale(.95,.95);ink(g,'#1a4a3a',()=>{g.ellipse(0,0,30,8.5,.06,0,tau)});g.strokeStyle='#1a4a3a';g.lineCap='round';g.lineWidth=6;g.beginPath();g.moveTo(-24,0);g.quadraticCurveTo(-40,0,-52,-6);g.stroke();ink(g,'#1a4a3a',()=>g.ellipse(-54,-7,7,5,0,0,tau));ink(g,'#2c6b55',()=>{g.moveTo(-10,-3);g.quadraticCurveTo(-2,-36-6*sin(i),20,-34);g.quadraticCurveTo(10,-14,14,-2)});g.restore()})
  each(20,(x,w)=>{g.fillStyle='#d9b774';g.fillRect(x-1.5,490,3,390)});swags(g,'#c5732a','#efe2bd',600,10,40,24);each(10,(x,w)=>{g.fillStyle='#efe2bd';star(g,x+w/2,560,20,8,.4)})
  band(g,'#efe2bd',880,18);each(40,(x,w)=>ink(g,'#efe2bd',()=>g.arc(x+w/2,898,w/2,0,PI)));band(g,'#0f352a',985,40)
 },
 // And the ones that simply come over, on a Wednesday.
 club0(g){each(gores,(x,w,i)=>{g.fillStyle=['#e6b93f','#d8792c','#efe2bd','#d8792c'][i%4];g.fillRect(x,0,w+1,H)});band(g,'#6d2a1a',470,60);each(20,(x,w)=>{g.fillStyle='#efe2bd';star(g,x+w/2,500,20,6,.45)});band(g,'#6d2a1a',960,64)},
 club1(g){g.fillStyle='#e9e2cf';g.fillRect(0,0,W,H);for(let i=0;i<10;i++)ink(g,i%2?'#4f8f98':'#2f6672',()=>{const x=i*W/5-W*.2;g.moveTo(x,H);g.lineTo(x+W*.7,0);g.lineTo(x+W*.7+W/11,0);g.lineTo(x+W/11,H)});band(g,'#2f6672',960,64)},
 club2(g){each(gores,(x,w,i)=>{g.fillStyle=i%2?'#6b3f73':'#8a5b8e';g.fillRect(x,0,w+1,H)});each(10,(x,w,i)=>{g.fillStyle='#ecd9a6';g.beginPath();for(let k=0;k<9;k++){g.lineTo(x+(k%2?w:0),120+k*95)}for(let k=8;k>=0;k--)g.lineTo(x+(k%2?w:0),160+k*95);g.fill()});band(g,'#43264a',960,64)}
}
const kept=new Map(),shared={}
function silk(id){
 if(kept.has(id))return kept.get(id)
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H
 const g=canvas.getContext('2d');paints[id](g)
 // Sewn, handled, rained on and dried in the sun.
 const r=(i,k)=>hash(i,k+id.length)
 each(gores,x=>{g.fillStyle='rgba(20,10,6,.34)';g.fillRect(x-2,0,4,H);g.fillStyle='rgba(255,240,210,.12)';g.fillRect(x+2,0,3,H)})
 for(let j=1;j<14;j++){g.fillStyle='rgba(20,10,6,.13)';g.fillRect(0,j*H/14,W,2)}
 for(let i=0;i<260;i++){const x=W*r(i,1),y=H*r(i,2),R=20+90*r(i,3),q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,i%2?'rgba(60,34,14,.06)':'rgba(255,238,205,.06)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-R,y-R,2*R,2*R)}
 const soot=g.createLinearGradient(0,H*.86,0,H);soot.addColorStop(0,'rgba(24,14,8,0)');soot.addColorStop(1,'rgba(24,14,8,.5)');g.fillStyle=soot;g.fillRect(0,H*.86,W,H*.14)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.wrapS=T.RepeatWrapping
 kept.set(id,map);return map
}
function creases(){
 if(shared.bump)return shared.bump
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,512,512)
 for(let i=0;i<420;i++){const x=512*hash(i,1),y=512*hash(i,2),l=20+80*hash(i,3),d=hash(i,4)-.5;for(const ox of [-512,0,512]){g.strokeStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.08)';g.lineWidth=2+6*hash(i,5);g.beginPath();g.moveTo(x+ox,y);g.quadraticCurveTo(x+ox+d*40,y+l/2,x+ox+d*18,y+l);g.stroke()}}
 g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,0,9,512);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(9,0,8,512)
 const t=shared.bump=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(gores,3);t.anisotropy=4;return t
}
function wicker(){
 if(shared.wicker)return shared.wicker
 const n=256,c=document.createElement('canvas'),d=document.createElement('canvas');c.width=c.height=d.width=d.height=n;const g=c.getContext('2d'),h=d.getContext('2d')
 g.fillStyle='#2b1a0e';g.fillRect(0,0,n,n);h.fillStyle='#000';h.fillRect(0,0,n,n)
 const rows=16,cols=8,q=n/rows,p=n/cols
 for(let i=0;i<cols;i++){const x=(i+.5)*p;const w=g.createLinearGradient(x-5,0,x+5,0);w.addColorStop(0,'#5d3d1f');w.addColorStop(.5,'#a87a45');w.addColorStop(1,'#5d3d1f');g.fillStyle=w;g.fillRect(x-5,0,10,n);h.fillStyle='#666';h.fillRect(x-5,0,10,n)}
 for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
  if((i+j)%2)continue
  const x=(i+.5)*p,y=(j+.5)*q,k=hash(((i+cols)%cols)+j*9,3),L=p*1.02
  for(const e of [-1,1]){const w=g.createLinearGradient(0,y+e*q*.24-q*.24,0,y+e*q*.24+q*.24),t=['#c99a5c','#b98848','#d8ad70','#a67740'][floor(k*4)];w.addColorStop(0,'#6b4522');w.addColorStop(.4,t);w.addColorStop(1,'#5a3a1c');g.fillStyle=w;g.beginPath();g.ellipse(x,y+e*q*.24,L,q*.235,0,0,tau);g.fill()
   const b=h.createRadialGradient(x,y,2,x,y,L);b.addColorStop(0,'#fff');b.addColorStop(1,'#333');h.fillStyle=b;h.beginPath();h.ellipse(x,y+e*q*.24,L,q*.22,0,0,tau);h.fill()}
 }
 const map=new T.CanvasTexture(c),bump=new T.CanvasTexture(d);map.colorSpace=T.SRGBColorSpace
 for(const t of [map,bump]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}
 return shared.wicker=new T.MeshStandardMaterial({name:'Wicker',map,bumpMap:bump,bumpScale:2.2,roughness:.82,color:0xf2dcc0})
}
// Round-cornered walls, woven inside and out, with a leather roll along the top.
const outline=(w,d,r,n=6)=>{const out=[];for(const [sx,sz,a0] of [[1,1,0],[1,-1,1],[-1,-1,2],[-1,1,3]])for(let i=0;i<=n;i++){const a=(a0+i/n)*PI/2;out.push([sx*(w-r)+r*sin(a+0),sz*(d-r)+r*cos(a+0)])}return out}
function basketShell(){
 if(shared.shell)return shared.shell
 const P=[],N=[],U=[],I=[]
 for(const [f,w,d] of [[1,wide,deep],[-1,wide-.07,deep-.07]]){
  const o=outline(w,d,.3),long=o.reduce((s,p,i)=>{const q=o[(i+1)%o.length];return s+hypot(q[0]-p[0],q[1]-p[1])},0),turns=round(long/.62);let run=0
  for(let i=0;i<=o.length;i++){
   const p=o[i%o.length],q=o[(i-1+o.length)%o.length];if(i)run+=hypot(p[0]-q[0],p[1]-q[1])
   const c=[Math.sign(p[0])*(w-.3),Math.sign(p[1])*(d-.3)],n=[p[0]-c[0],p[1]-c[1]],l=hypot(...n)||1
   for(const [y,b] of [[f>0?-.2:.02,.94],[.5,1.0],[rim,1.035]]){P.push(p[0]*b,y,p[1]*b);N.push(f*n[0]/l,0,f*n[1]/l);U.push(run/long*turns,y/.62)}
   if(i)for(const k of [0,1]){const a=P.length/3-6+k;f>0?I.push(a,a+3,a+4,a,a+4,a+1):I.push(a,a+4,a+3,a,a+1,a+4)}
  }
 }
 const g=shared.shell=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
 return g
}
// What comes out of the burner. Blue where it starts and gold where it ends.
function flameMesh(){
 const m=new T.ShaderMaterial({name:'Burner',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{power:{value:0},time:{value:0}},
  vertexShader:`uniform float power;varying vec2 q;void main(){q=vec2(position.x*2.,position.y);vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,e=o-cameraPosition;vec3 r=normalize(cross(vec3(0.,1.,0.),vec3(e.x,.001,e.z)));vec3 p=o+vec3(0.,position.y*(1.1+2.3*power),0.)+r*position.x*1.15;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float power,time;varying vec2 q;
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    #define H(a) fract(sin(dot(a,vec2(127.1,311.7)))*43758.5)
    return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}
   void main(){float y=q.y,w=.42*pow(y+.02,.35)*(1.-y*.62),k=n(vec2(q.x*3.,y*4.-time*9.))*.6+n(vec2(q.x*7.,y*9.-time*17.))*.4;
    float d=abs(q.x+.16*(k-.5)*y)/max(w,.01),a=smoothstep(1.,.2,d+(k-.42)*1.5*y)*smoothstep(1.,.45,y+(k-.5)*.6);
    vec3 c=mix(vec3(.25,.55,1.9),vec3(3.4,1.65,.42),smoothstep(.02,.24,y+.1*(1.-d)));c+=vec3(1.6,1.3,.8)*smoothstep(.6,0.,d)*(1.-y);
    gl_FragColor=vec4(c*a*power*1.25,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const o=new T.Mesh(new T.PlaneGeometry(1,1,1,1).translate(0,.5,0),m);o.frustumCulled=false;o.renderOrder=7;return o
}
export const burnerY=2.5
const corners=[[1,1],[1,-1],[-1,-1],[-1,1]]
function rigging(b){
 const px=wide-.16,pz=deep-.16,X=.62,Z=.52
 // Floor boards, skids and the leather round the rail.
 for(let i=0;i<9;i++)b.box('oak',[0x9a7348,0x8a6540,0xa57d50][i%3],-wide+.17+i*(2*wide-.34)/8,-.03,0,(2*wide-.34)/8-.01,.05,2*deep-.18)
 for(const f of [-1,0,1])b.box('oak',0x5d4128,f*.8,-.26,0,.13,.1,2*deep+.06)
 const o=outline(wide*1.035,deep*1.035,.3,7);b.tube('oak',0x4b2b18,[...o,o[0]].map(([x,z])=>[x,rim,z]),.05,9);b.tube('oak',0x5a3820,[...outline(wide*.965,deep*.965,.3,7),outline(wide*.965,deep*.965,.3,7)[0]].map(([x,z])=>[x,.0,z]),.045,7)
 for(const f of [-1,1]){for(const x of [-.75,0,.75])b.box('oak',0x7a4a28,x,rim-.13,f*(deep*1.035),.07,.185,.115);for(const z of [-.42,.42])b.box('oak',0x7a4a28,f*(wide*1.035),rim-.13,z,.115,.185,.07)}
 // Four hide-bound posts up to an iron ring that carries the burner.
 for(const [f,k] of corners){b.tube('oak',0x6b4327,[[f*px,0,k*pz],[f*px*.98,rim,k*pz*.98],[f*X,burnerY-.12,k*Z]],.032,8);for(let i=0;i<5;i++){const t=.2+i*.16;b.round('brass',0xb98a4a,f*(px+(X-px)*max(0,t-.45)/.55),t*(burnerY-.1),k*(pz+(Z-pz)*max(0,t-.45)/.55),.037,.03,.037,9)}}
 for(const f of [-1,1]){b.tube('plain',0x2f2b2b,[[-X,burnerY-.1,f*Z],[X,burnerY-.1,f*Z]],.028,8);b.tube('plain',0x2f2b2b,[[f*X,burnerY-.1,-Z],[f*X,burnerY-.1,Z]],.028,8);b.tube('plain',0x2f2b2b,[[f*X,burnerY-.1,0],[f*.2,burnerY-.06,0]],.022,7)}
 // Copper: a coil, a pan, two valves with wooden grips, and the pipes to them.
 b.round('brass',0xd98a55,0,burnerY-.2,0,.2,.16,.27,22);b.round('brass',0x8a5533,0,burnerY-.045,0,.24,.02,.22,22);b.tube('brass',0xe59a62,Array.from({length:73},(_,i)=>{const a=i*tau/18,r=.285-.0006*i;return [r*sin(a),burnerY-.06+i*.0047,r*cos(a)]}),.019,7)
 for(const f of [-1,1]){b.tube('brass',0xc67f4e,[[f*.16,burnerY-.15,0],[f*.3,burnerY-.3,.06],[f*.42,burnerY-.32,.2]],.017,7);b.tube('oak',0x7b2f22,[[f*.42,burnerY-.28,.2],[f*.42,burnerY-.52,.22]],.026,8);b.round('brass',brass,f*.42,burnerY-.3,.2,.038,.05,.038,10)}
 for(const f of [-1,1])b.round('brass',0xb5714a,f*.93,.02,-.62,.17,.72,.17,18),b.round('brass',0xd08a5a,f*.93,.74,-.62,.17,.1,.06,18),b.round('brass',brass,f*.93,.84,-.62,.03,.08,.03,8),b.tube('hemp',0x5a3a26,[[f*.93,.9,-.62],[f*1.05,1.4,-.7],[f*.86,2.0,-.62],[f*.42,burnerY-.3,-.05]],.014,6)
 // Lines from the frame to the hem of the bag.
 for(let i=0;i<16;i++){const a=(i+.5)*tau/16,c=corners.reduce((m,[f,k])=>{const d=hypot(f*X-1.1*sin(a),k*Z-1.1*cos(a));return d<m[0]?[d,f*X,k*Z]:m},[9])
  b.cord([[c[1],burnerY-.09,c[2]],[1.32*sin(a),mouth+.85,1.32*cos(a)]],.008,0xd8c8a2,4)}
 // Ballast, a grapnel, a spare coil, and a lantern on a hook.
 for(const [x,z,a] of [[wide+.12,.35,0],[wide+.12,-.3,.2],[-wide-.12,.3,.1],[-wide-.12,-.35,-.1],[.45,deep+.12,1.5],[-.5,deep+.12,1.6]]){b.round('canvas',0xcbb98f,x,.38,z,.1,.3,.115,14);b.round('canvas',0xbba87c,x,.68,z,.115,.05,.03,14);b.round('hemp',0xa58a5c,x,.71,z,.034,.04,.03,9);b.cord([[x*.97,rim+.03,z*.98],[x,.76,z]],.008,0xcdb98d,4)}
 for(let i=0;i<5;i++)b.tube('hemp',0xcdb283,Array.from({length:21},(_,k)=>{const a=k*tau/20,r=.17-.005*i;return [-.02+.012*i+r*cos(a),.66+(r+.03)*sin(a),deep+.07+.021*i]}),.013,6)
 b.tube('plain',0x2b2828,[[-.02,rim-.12,deep+.05],[-.02,.87,deep+.17],[-.02,.8,deep+.19]],.012,6)
}
export const burning=t=>t<1?0:t<13?min(1,(t-1)*3)*(t<11.5?1:max(0,1-(t-11.5)/.5)):((q)=>q<2.6?min(1,q*4)*min(1,(2.6-q)*3):0)(t%15.5)
// One whole balloon. It stands at its own origin, on the floor of the basket.
export function makeBalloon(id,palette,{own=false}={}) {
 const root=new T.Group();root.name='Balloon'
 shared.near??=bag(gores*6,44);shared.far??=bag(gores*2,14)
 const map=silk(id),coat=side=>new T.MeshStandardMaterial({name:'Silk',map,bumpMap:creases(),bumpScale:3,roughness:.72,side,emissive:0xffffff,emissiveMap:map,emissiveIntensity:0,color:0xffffff})
 const skin=coat(T.FrontSide),lining=coat(T.BackSide)
 const outer=new T.Mesh(shared.near,skin),inner=new T.Mesh(shared.near,lining),far=new T.Mesh(shared.far,skin)
 for(const m of [outer,far]){m.castShadow=true;m.receiveShadow=false;m.matrixAutoUpdate=false}
 inner.receiveShadow=false;inner.matrixAutoUpdate=false
 // The hem that hangs below the bag, cut in points.
 shared.hem??=(()=>{const P=[],U=[],I=[],n=gores*4;for(let i=0;i<=n;i++){const a=i*tau/n,z=abs((i%4)-2)/2;P.push(1.33*sin(a),mouth+.86,1.33*cos(a),(1.17+.05*z)*sin(a),mouth+.02-.0+.26*z,(1.17+.05*z)*cos(a));U.push(i/n,.07,i/n,.02);if(i){const k=i*2;I.push(k-2,k-1,k+1,k-2,k+1,k)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g})()
 const basket=new T.Group(),weave=new T.Mesh(basketShell(),wicker());weave.castShadow=weave.receiveShadow=true
 if(!shared.rig){const b=new Mason();rigging(b);shared.rig=b.finish(palette)}
 const rig=shared.rig.clone();basket.add(weave,rig)
 const lamp=has('shiplamp')&&single('shiplamp');if(lamp){lamp.scale.setScalar(.6);lamp.position.set(-wide+.3,1.62,deep-.3);rig.add(lamp)}
 basket.traverse(m=>{m.updateMatrix();m.matrixAutoUpdate=false})
 const flame=flameMesh();flame.position.y=burnerY+.1;flame.updateMatrix();flame.matrixAutoUpdate=false
 const halo=glowball(0xffb060,7);halo.position.y=burnerY+1.2;halo.updateMatrix();halo.matrixAutoUpdate=false
 const bagHalo=glowball(0xff9040,30);bagHalo.position.y=mouth+8;bagHalo.updateMatrix();bagHalo.matrixAutoUpdate=false
 const top=new T.Group();top.add(outer,inner,far);root.add(top,basket,flame,halo,bagHalo)
 let cast=true
 return {root,basket,top,flame,
  // k is the burner from 0 to 1, day the same for the sun, d metres away.
  update({t,k,day,d,night=1-day}){
   const near=d<260
   outer.visible=outer.matrixWorldAutoUpdate=near
   inner.visible=inner.matrixWorldAutoUpdate=near&&d<120
   far.visible=far.matrixWorldAutoUpdate=!near
   basket.visible=basket.matrixWorldAutoUpdate=d<900
   rig.visible=rig.matrixWorldAutoUpdate=d<420
   const wantCast=d<165
   if(wantCast!==cast){
    cast=wantCast
    outer.castShadow=far.castShadow=weave.castShadow=cast
    rig.traverse(m=>{if(m.isMesh){if(m.userData.casts===undefined)m.userData.casts=m.castShadow;if(m.userData.casts)m.castShadow=cast}})
   }
   const f=k*(1+.1*sin(t*31)+.07*sin(t*19))
   skin.emissiveIntensity=.05*day+f*(.1+.85*night)+.05*night
   lining.emissiveIntensity=.34*day+f*(.3+.75*night)+.03*night
   flame.visible=flame.matrixWorldAutoUpdate=k>.01&&d<900;flame.material.uniforms.power.value=f;flame.material.uniforms.time.value=t%600
   halo.material.uniforms.power.value=f*(.12+.5*night)*(d<12?.25:1);halo.visible=halo.matrixWorldAutoUpdate=k>.01
   bagHalo.visible=bagHalo.matrixWorldAutoUpdate=night>.3&&d>60;bagHalo.material.uniforms.power.value=(.1+f*.6)*night
   // The bag leans a little after the basket does.
   top.rotation.x=.012*sin(t*.41);top.rotation.z=.014*sin(t*.33+1)
  },
  dispose(){skin.dispose();lining.dispose();flame.geometry.dispose();flame.material.dispose();for(const h of [halo,bagHalo]){h.geometry.dispose();h.material.dispose()}root.removeFromParent()}
 }
}
