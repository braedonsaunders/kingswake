import {wetBoards} from './webgpu/lakeWake.js'
import {varnish} from './webgpu/placesShips.js'
import * as T from 'three'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {dress,fittings} from './galleyRig.js'
import {trestle,goats,drum,pinion} from './galleyTeam.js'
import {band,norm,lathe,moulding} from './timbers.js'
import {fielded} from './portsTrades.js'
import {rug,picture} from './prints.js'
import {stock} from './props.js'
import {burning} from './flames.js'
import {helm} from './errands.js'
import {Y0,Y1,Y2,half,sheer,wheel,plank,guards,guardX,main,office,prom,saloon,roof,house,stairs,tables} from '../shared/galleyDeck.js'

// One hull for the Line. The rig, carving and lanterns come from the building yard.
const {sin,cos,PI,abs,min,max,hypot,round,sqrt,pow}=Math,tau=2*PI,sides=[-1,1]
const WOOD=0x875b37,CREAM=0xb48554,SHADE=0x704323,RED=0x6d2c22,BLACK=0x24211f,GOLD=0xe9b04e,DECK=0xb08d62,ROOF=0xa5794f,WALNUT=0x5a3620,HONEY=0xa9733f
let paints
// The rub rails and cabin boards take spray. The cloth and trim stay dry.
function gloss(name,boarded,tide,o={}){
 const m=new T.MeshStandardMaterial({name:'Galley · '+name,vertexColors:true,roughness:.46,...o})
 // A dyed sash is dry. Only the cabin boards have seams.
 m.userData.boarded=Number(boarded)
 m.userData.tide=Number(tide)
 m.kw=varnish()
 return wetBoards(m)
}
function palette(){
 if(paints)return paints
 return paints={...yard(),clap:gloss('boards',true,true),sash:gloss('sash',false,false)}
}
const copies=new Map(),dyed=(k,c,f=1)=>{const key=k+c;let m=copies.get(key);if(!m){const o=palette()[k];m=o.clone();if(o.defines)m.defines={...o.defines};m.kw=o.kw;m.color=o.color.clone().multiply(new T.Color(c)).multiplyScalar(f);copies.set(key,m)}return m}

// A distant galley uses the same oak and fire as the town, with
// different vertex shaders because the ship moves.
export function fleetSamples(rounds){
 const {clap,lit,oak,fire}=palette(),paints={clap,lit,oak,fire},b=new Mason()
 for(const r of rounds)paints[r.id]=dyed('sash',r.sash)
 for(const k of Object.keys(paints))b.box(k,WOOD,0,0,0,1,1,1)
 const samples=b.finish(paints)
 for(const m of samples.children){
  m.frustumCulled=false;m.castShadow=false
  m.geometry.setDrawRange(0,0)
 }
 return samples
}

// --- Joinery ------------------------------------------------------------------
const flat=(b,m,c,x0,x1,z0,z1,y,f=1,s=1)=>{const q=[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],u=[z1/1.8,x0/1.8,z1/1.8,x1/1.8,z0/1.8,x1/1.8,z0/1.8,x0/1.8];if(f>0)b.face(m,c,...q,s,u);else b.face(m,c,q[3],q[2],q[1],q[0],s,[...u.slice(6),...u.slice(4,6),...u.slice(2,4),...u.slice(0,2)])}
const sheet=(b,m,c,x,y,z,w,h,s=1)=>b.face(m,c,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],s,[(x-w/2)/1.8,y/1.8,(x+w/2)/1.8,y/1.8,(x+w/2)/1.8,(y+h)/1.8,(x-w/2)/1.8,(y+h)/1.8])
const cornice=[[-.02,-.1],[.03,-.1],[.05,-.05],[.1,0],[.1,.05],[-.02,.05]],skirt=[[-.01,0],[.035,0],[.035,.16],[.015,.2],[-.01,.2]]
// A wall with holes in it. Along x, outside towards +z. holes: [middle, width,
// sill, head, kind]. An open window lets the lake in; a lit one keeps its secrets.
function wall(b,w,h,holes,{out=WOOD,inside=CREAM,both=true,d=.1,inlay='clap',near=true,trim=true}={}){
 const list=[...holes].sort((p,q)=>p[0]-q[0]);let x=-w/2
 const slab=(x0,x1,y0,y1)=>{if(x1-x0<.004||y1-y0<.004)return;const m=(x0+x1)/2,v=b.at(0,0,0,PI);sheet(b,'clap',out,m,y0,d/2,x1-x0,y1-y0,.96);if(both)sheet(v,inlay,inside,-m,y0,d/2,x1-x0,y1-y0,.96)}
 for(const [m,o,sill,head,kind] of list){
  slab(x,m-o/2,0,h);slab(m-o/2,m+o/2,0,sill);slab(m-o/2,m+o/2,head,h);x=m+o/2
  const y=(sill+head)/2,H=head-sill
  // The thickness of the boards round the hole.
  b.face('oak',out,[m-o/2,sill,d/2],[m-o/2,sill,-d/2],[m-o/2,head,-d/2],[m-o/2,head,d/2],.8);b.face('oak',out,[m+o/2,sill,-d/2],[m+o/2,sill,d/2],[m+o/2,head,d/2],[m+o/2,head,-d/2],.8)
  b.face('oak',out,[m-o/2,head,d/2],[m-o/2,head,-d/2],[m+o/2,head,-d/2],[m+o/2,head,d/2],.7);if(sill)b.face('oak',out,[m-o/2,sill,-d/2],[m-o/2,sill,d/2],[m+o/2,sill,d/2],[m+o/2,sill,-d/2])
  if(kind==='lit'){b.panel('lit',0xffd9a0,m,sill,.01,o,H);if(both)b.at(0,0,0,PI).panel('lit',0xffd9a0,-m,sill,.01,o,H)}
  if(!near)continue
  for(const f of both?sides:[1]){
   const v=f>0?b:b.at(0,0,0,PI),q=m*f,z=d/2+.02
   for(const e of sides)v.box('oak',WOOD,q+e*(o/2+.045),sill-.02,z,.09,H+.04,.05)
   v.box('sash',0xffffff,q,head,z,o+.24,.11,.07);v.box('oak',WOOD,q,head+.11,z+.01,o+.32,.04,.11)
   if(sill){v.box('oak',WOOD,q,sill-.08,z+.02,o+.26,.07,.12);v.box('oak',SHADE,q,sill-.17,z-.01,o+.1,.09,.04)}
  }
  if(kind==='lit')for(let i=1;i<4;i++)b.box('oak',WALNUT,m-o/2+i*o/4,sill,0,.047,H,.095)
  if(kind==='open')for(const f of sides)b.beam('oak',HONEY,[m+f*o*.49,head-.24,0],[m+f*(o*.5-.22),head,0],.083)

 }
 slab(x,w/2,0,h)
 if(trim&&near){for(const f of both?sides:[1]){const v=f>0?b:b.at(0,0,0,PI);moulding(v,'oak',WOOD,[[-w/2,h-.06,d/2],[w/2,h-.06,d/2]],[0,0,1],cornice)}moulding(b,'sash',0xffffff,[[-w/2,0,d/2],[w/2,0,d/2]],[0,0,1],skirt)}
}
// Heavy posts and two lines of hemp. The rail can be read against the lake.
function rail(b,p,{h=.98,near=true,cap=HONEY}={}){
 for(let i=1;i<p.length;i++){
  const a=p[i-1],c=p[i],at=(t,y)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t+y,a[2]+(c[2]-a[2])*t],n=max(1,round(hypot(c[0]-a[0],c[2]-a[2])/(near?1.46:3)))
  b.beam('oak',cap,at(0,h),at(1,h),.14,.1)
  if(near){
   const count=max(1,round(hypot(c[0]-a[0],c[2]-a[2])/.225))
   b.beam('oak',WALNUT,at(0,h-.07),at(1,h-.07),.063,.046)
   for(let j=1;j<count;j++)b.beam('oak',WOOD,at(j/count,.16),at(j/count,h-.07),.037)
  }
  if(near)b.beam('oak',WALNUT,at(0,.16),at(1,.16),.085,.14)
  for(let k=0;k<=n;k++){
   b.beam('oak',WALNUT,at(k/n,0),at(k/n,h+.04),.127)
   if(!near||!k)continue
   for(const y of [.42,.69])b.cord([at((k-1)/n,y),at((k-.5)/n,y-.074),at(k/n,y)],.026,0xb49265,5)
   b.beam('brass',GOLD,at(k/n,.85),at(k/n,.92),.144)
  }
 }
}
function post(b,x,z,y,h,near){
 b.box('oak',WALNUT,x,y,z,.18,h,.19)
 if(!near)return
 b.box('oak',HONEY,x,y,z,.23,.42,.23)
 for(const f of sides)b.beam('oak',WOOD,[x,y+h-.65,z],[x,y+h,z+f*.65],.125)
 b.box('brass',GOLD,x,y+h-.69,z,.2,.055,.21)
 for(const f of sides){
  const bracket=t=>[x,y+h-.59+.52*sin(t*PI/2),z+f*(.06+.52*(1-cos(t*PI/2)))]
  b.tube('oak',HONEY,[0,.25,.5,.75,1].map(bracket),.031,6)
  b.round('brass',GOLD,x,y+h-.215,z+f*.171,.056,.09,.056,8)
 }
}
const edge=(b,x0,x1,z0,z1,y,h=.26)=>{for(const f of sides){b.box('oak',WOOD,(x0+x1)/2,y-h,f>0?z1:z0,x1-x0+.12,h,.09);b.box('oak',WOOD,f>0?x1:x0,y-h,(z0+z1)/2,.09,h,z1-z0);b.box('sash',0xffffff,f>0?x1+.03*f:x0+.03*f,y-h*.62,(z0+z1)/2,.05,.07,z1-z0+.1);b.box('sash',0xffffff,(x0+x1)/2,y-h*.62,(f>0?z1:z0)+.03*f,x1-x0+.1,.07,.05)}}
function steps(b,s,{near=true}={}){
 const n=13,w=s.x1-s.x0,x=(s.x0+s.x1)/2,dz=s.head-s.foot,f=Math.sign(dz),dy=s.y1-s.y0
 for(let i=1;i<=n;i++){const t=(i-.5)/n;b.box('deck',DECK,x,s.y0+dy*i/n-.05,s.foot+dz*t,w,.05,abs(dz)/n+.05);if(near||i===1)b.box('oak',WOOD,x,s.y0+dy*(i-1)/n-(i===1?.08:0),s.foot+dz*(i-1)/n+f*.015,w,dy/n+(i===1?.08:0),.04)}
 for(const e of sides){const q=x+e*(w/2+.03);b.beam('sash',0xffffff,[q,s.y0-.05,s.foot],[q,s.y1-.12,s.head],.06,.3)
  if(near){
   // A bead along the top and the bottom of the board, a gold line, and a bolt to every other step.
   const c=hypot(dz,dy)/abs(dz),run=(m,k,o,h,w,t)=>b.beam(m,k,[q+e*o,s.y0-.05+h*c,s.foot],[q+e*o,s.y1-.12+h*c,s.head],w,t)
   run('oak',WOOD,.012,.15,.1,.05);run('oak',WOOD,.012,-.14,.085,.04);run('gilt',GOLD,.031,.085,.008,.014);run('gilt',GOLD,.031,-.085,.008,.014)
   for(let i=1;i<n;i+=2){const t=i/n;b.box('brass',GOLD,q+e*.034,s.y0-.075+(dy-.07)*t,s.foot+dz*t,.016,.032,.032)}
  }
  rail(b,[[q,s.y0+.05,s.foot],[q,s.y1,s.head]],{near})}
}
function bentwood(b,x,y,z,a){
 const v=b.at(x,y,z,a);v.round('oak',WALNUT,0,.43,0,.19,.04,.2,16)
 for(const [p,q] of [[-.14,.13],[.14,.13]])v.beam('oak',WALNUT,[p,.44,q],[p*1.15,0,q*1.25],.032)
 for(const f of sides)v.tube('oak',WALNUT,[[f*.16,0,-.19],[f*.145,.44,-.15],[f*.15,.75,-.19],[f*.1,.93,-.22],[0,.98,-.225]],.017,6)
 v.tube('oak',WALNUT,[[-.09,.45,-.15],[-.08,.72,-.19],[0,.82,-.205],[.08,.72,-.19],[.09,.45,-.15]],.012,5)
}
// --- Below the water and up to the rail ----------------------------------------
const Z=t=>-23+46*t
function hull(b,near){
 const n=near?46:26,rows=[[-1.35,.36,RED,'clap'],[-.7,.74,RED,'clap'],[.1,.92,RED,'clap'],[.1,.92,BLACK,'oak'],[.26,.935,BLACK,'oak'],[.26,.935,WOOD,'clap'],[1.0,.985,WOOD,'clap'],['s',1,WOOD,'clap'],['s',1.02,0xffffff,'sash'],['t',1.02,0xffffff,'sash'],['t',1.01,WOOD,'oak'],['r',1.0,WOOD,'oak']]
 const at=(t,[y,w])=>{const z=Z(t),s=sheer(z);return [half(z)*w,y==='s'?s-.2:y==='t'?s+.12:y==='r'?s+.62:y,z+(t<.02?-.5*max(0,(y==='r'?s+.6:y==='s'||y==='t'?s:y)/3):0)]}
 for(const f of sides)for(let j=0;j<rows.length-1;j++){
  if(rows[j][0]===rows[j+1][0]&&rows[j][1]===rows[j+1][1])continue
  band(b,rows[j+1][3],n,(i,e)=>{const t=i/n,r=rows[j+e],p=at(t,r),q=at(min(1,t+.02),r),o=at(max(0,t-.02),r),dz=q[2]-o[2],dx=q[0]-o[0];return [[p[0]*f,p[1],p[2]],norm([f*dz,-.22*(1-j/9),-dx]),p[2]/1.8,p[1]/1.8,rows[j+1][2],p[1]<.1?.55:.78+.22*min(1,p[1]/1.6)]})
 }
 // The inside of the bulwark, and a broad rail on top of it all the way round.
 for(const f of sides){
  band(b,'oak',n,(i,e)=>{const z=Z(i/n),w=half(z)-.07;return [[f*w,sheer(z)+(e?.62:0),z],[-f,0,0],z/1.8,e*.35,CREAM,.8+.2*e]})
  const top=Array.from({length:n+1},(_,i)=>{const z=Z(i/n);return [f*(half(z)-.03),sheer(z)+.65,z-(i?0:.4)]});moulding(b,'oak',HONEY,top,[f,0,0],[[-.11,-.03],[.09,-.03],[.12,0],[.09,.035],[-.11,.035]])
  if(near)b.tube('gilt',GOLD,Array.from({length:n+1},(_,i)=>{const z=Z(i/n);return [f*(half(z)*1.02+.02),sheer(z)-.24,z-(i?0:.3)]}),.028,6)
 }
 const w=half(23),s=sheer(23)
 for(const [m,c,y0,y1] of [['oak',WOOD,.1,s-.2],['sash',0xffffff,s-.2,s+.12],['oak',WOOD,s+.12,s+.62]])b.face(m,c,[-w*.98,y0,23],[w*.98,y0,23],[w,y1,23],[-w,y1,23],.95,[0,y0/1.8,w,y0/1.8,w,y1/1.8,0,y1/1.8])
 b.box('oak',HONEY,0,s+.62,22.95,w*2+.1,.07,.24)
 b.tube('oak',WOOD,[[0,-1.3,-22.6],[0,.6,-23.25],[0,2.2,-23.6],[0,sheer(-23)+.95,-23.9]],t=>.17+.05*t,8)
 // The deck itself, laid from stem to stern.
 band(b,'deck',n,(i,e)=>{const z=Z(i/n),x=(e?1:-1)*max(.06,half(z)-.02);return [[x,sheer(z),z],[0,1,0],z/1.8,x/1.8,DECK]})
}
function guard(b,near){
 for(const f of sides)for(const [j,[a,c]] of guards.entries()){
  const y=Y0+.0,out=j?c:a,far=out+(j?3.6:-3.6),inner=z=>f*(half(z)-.05)
  flat(b,'deck',DECK,min(f*4.6,f*guardX),max(f*4.6,f*guardX),a,c,y+.004)
  // It runs back into the hull in one long curve.
  const m=near?10:4,edgeAt=k=>{const z=out+(far-out)*k,x=half(z)+(guardX-half(out))*(1-k)**1.7;return [f*x,y,z]}
  band(b,'deck',m,(i,e)=>{const p=edgeAt(i/m);return [e?p:[inner(p[2])*.98,max(y,sheer(p[2]))+.002,p[2]],[0,1,0],p[2]/1.8,p[0]/1.8*e,DECK]})
  const line=[...(j?[[f*guardX,y,a],[f*guardX,y,c]]:[[f*guardX,y,c],[f*guardX,y,a]]),...Array.from({length:m},(_,i)=>edgeAt((i+1)/m))]
  moulding(b,'sash',0xffffff,line.map(p=>[p[0],p[1]-.16,p[2]]),[f,0,0],[[-.06,-.18],[.05,-.16],[.08,-.05],[.08,.07],[.03,.17],[-.06,.17]]);moulding(b,'oak',0x8a6a45,line.map(p=>[p[0]+f*.06,p[1]-.05,p[2]]),[f,0,0],[[-.02,-.07],[.05,-.06],[.07,0],[.05,.06],[-.02,.07]])
  flat(b,'oak',SHADE,min(f*4.4,f*guardX),max(f*4.4,f*guardX),a,c,y-.3,-1,.55)
  for(let z=a+.4;z<c;z+=1.25)b.beam('oak',WOOD,[f*(guardX-.1),y-.2,z],[f*4.45,.35,z],.13)
  const gap=j?null:[plank.z-plank.w/2,plank.z+plank.w/2],pts=line.map(p=>[p[0]-f*.07,p[1],p[2]])
  if(gap){rail(b,[[f*(guardX-.07),y,c],[f*(guardX-.07),y,gap[1]]],{near});rail(b,[[f*(guardX-.07),y,gap[0]],...pts.slice(1,-1)],{near});for(const z of gap){b.beam('oak',WOOD,[f*(guardX-.07),y,z],[f*(guardX-.07),y+2.35,z],.14);b.round('brass',GOLD,f*(guardX-.07),y+2.35,z,.09,.13,.02,12)}b.beam('sash',0xffffff,[f*(guardX-.07),y+2.3,gap[0]],[f*(guardX-.07),y+2.3,gap[1]],.09,.22)}
  else rail(b,pts.slice(0,-1),{near})
 }
}
// Leave the spokes and blades in view. A curved name board catches the spray.
function guardWheel(b,f,near){
 const {x0,x1,y}=wheel,n=near?32:12
 const point=(i,r,x)=>[f*x,y+r*sin(i*PI/n),-f*r*cos(i*PI/n)]
 for(let i=0;i<n;i++){
  const p=(r,x=x1+.04)=>point(i,r,x),q=(r,x=x1+.04)=>point(i+1,r,x)
  b.face('oak',0xbc9365,q(3.03),p(3.03),p(3.96),q(3.96))
  b.face('sash',0xffffff,q(3.96),p(3.96),p(4.21),q(4.21))
  if(near){
   b.beam('oak',WALNUT,p(4.17,x0),p(4.17,x1),.38,.17)
   for(const r of [3.03,3.96,4.21])b.beam('brass',GOLD,p(r,x1+.08),q(r,x1+.08),.085)
   if(i%4===0)b.beam('oak',WOOD,p(3),p(4.21),.14)
  }
 }
 b.box('oak',WALNUT,f*x1,y-.17,0,.24,.3,8.9)
 if(near)for(const e of sides){
  const v=b.at(f*x1,y,0)
  v.beam('oak',WALNUT,[0,0,e*4.15],[0,2.94,e*2.92],.17)
  v.beam('oak',HONEY,[0,0,e*3.82],[0,2.56,e*2.25],.12)
  v.beam('oak',HONEY,[0,.11,e*1.4],[0,2.56,e*2.25],.15)
 }
 for(const e of sides)b.beam('oak',WOOD,[f*x1,y,e*3.95],[f*x0,Y0-.25,e*4.4],.25)
}
export function nameplate(name,colour){
 const c=document.createElement('canvas');c.width=1024;c.height=96;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const draw=()=>{g.clearRect(0,0,1024,96);g.font='900 78px Cinzel, Georgia, serif';g.textAlign='center';g.textBaseline='middle';const s=name.toUpperCase().split('').join('\u200a\u200a');g.fillStyle='rgba(40,20,10,.55)';g.fillText(s,515,54,1000);g.fillStyle='#'+new T.Color(colour).multiplyScalar(.8).getHexString();g.fillText(s,512,50,1000);t.needsUpdate=true}
 draw();document.fonts?.load?.('900 78px Cinzel').then(draw,()=>{})
 return new T.MeshStandardMaterial({name:'Galley · name',map:t,alphaTest:.4,roughness:.5,metalness:0,polygonOffset:true,polygonOffsetFactor:-2})
}
// Her name, round the curve of either paddle box and straight across the stern.
function lettering(){
 const p=[],u=[],n=[],idx=[],{x1,y,z}=wheel,put=(q,m)=>{const s=p.length/3;q.forEach(([v,t])=>{p.push(...v);n.push(...m);u.push(...t)});return s}
 for(const f of sides){const from=.24*PI,to=.76*PI,k=24;let last=null;for(let i=0;i<=k;i++){const a=from+(to-from)*i/k,v=r=>[f*(x1+.05),y+r*sin(a),z+f*r*cos(a)*1],s=put([[v(3.06),[i/k,0]],[v(3.88),[i/k,1]]],[f,0,0]);if(last!==null)idx.push(last,s,s+1,last,s+1,last+1);last=s}}
 const w=2.5,s=put([[[-w,sheer(23)-.13,23.06],[0,0]],[[w,sheer(23)-.13,23.06],[1,0]],[[w,sheer(23)+.5,23.06],[1,1]],[[-w,sheer(23)+.5,23.06],[0,1]]],[0,0,1]);idx.push(s,s+1,s+2,s,s+2,s+3)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);return g
}
function paddle(near=true){
 const b=new Mason(),{x0,x1,r}=wheel,n=near?16:10
 for(const f of sides){
  const at=(x,t,i)=>[f*x,t*sin(tau*i/n),t*cos(tau*i/n)]
  for(const x of near?[x0+.2,x1-.25]:[x1-.25]){
   for(let i=0;i<n;i++){
    b.beam('oak',HONEY,at(x,.25,i),at(x,r,i),.17,.22)
    for(const t of near?[1.62,2.82,3.78]:[2.82])b.beam('oak',WALNUT,at(x,t,i),at(x,t,i+1),.21,.17)
    if(near)b.beam('oak',0xe0a355,at(x+.12,2.76,i),at(x+.12,2.76,i+1),.05,.084)
   }
  }
  for(let i=0;i<n;i++)b.beam('oak',i%2?0x94532e:0x794125,at((x0+x1)/2,r*.76,i),at((x0+x1)/2,r,i),x1-x0-.34,.115)
  b.tube('oak',WOOD,[[f*x0,0,0],[f*x1,0,0]],.46,12)
  for(const [d,r,c] of [[.08,.52,0x483723],[.14,.4,GOLD],[.2,.31,BLACK],[.23,.18,0xaa7639]]){
   const q=b.at(f*x1,0,0,f*PI/2)
   for(let i=0;i<12;i++){
    const p=(i,z)=>[r*cos(i*PI/6),r*sin(i*PI/6),z]
    q.face('oak',c,[0,0,d],p(i,d),p(i+1,d))
    q.face('oak',c,p(i,0),p(i+1,0),p(i+1,d),p(i,d))
   }
  }
 }
 b.beam('oak',BLACK,[-x1,0,0],[x1,0,0],.36)
 return b
}
function castle(b,near){
 const {x,z0,z1,door}=house,h=2.5,D=z1-z0,mid=(z0+z1)/2,o={near,inside:0xbc9157}
 const v=(X,Z,a)=>b.at(X,Y2,Z,a)
 wall(v(0,z0,PI),2*x+.1,h,[-1,0,1].map(i=>[i*1.0,.88,.95,2.15,'open']),o)
 wall(v(0,z1,0),2*x+.1,h,[[0,door*2,0,2.1,near?'gap':'lit'],[-1.02,.62,.95,2.15,'open'],[1.02,.62,.95,2.15,'open']],o)
 for(const f of sides)wall(v(f*x,mid,f*PI/2),D-.1,h,[-.66,.66].map(i=>[i,1.05,.95,2.15,'open']),o)
 // A flared cap with a high ridge, projecting over the master’s gallery.
 b.box('oak',WALNUT,0,Y2+h,mid,4.56,.21,D+1.44)
 for(const f of sides){
  const p=(t,z)=>[f*2.43*t,Y2+h+1.88-1.72*t+.26*t**4,z]
  for(let i=0;i<5;i++){
   const r=i/5,l=(i+1)/5,a=z0-.88,c=z1+.88
   const q=[p(r,a),p(r,c),p(l,c),p(l,a)]
   b.face('sash',0xffffff,...(f>0?q:q.reverse()))
   for(const z of [a,c]){
    b.beam('oak',HONEY,p(r,z),p(l,z),.18)
    const v=[p(r,z),p(l,z),[f*2.43*l,Y2+h+.18,z],[f*2.43*r,Y2+h+.18,z]]
    b.face('oak',WOOD,...(f*(z-mid)>0?v.reverse():v))
   }
  }
 }
 b.beam('oak',GOLD,[0,Y2+h+1.9,z0-1.24],[0,Y2+h+1.9,z1+1.24],.17)
 for(const f of sides){
  const z=f>0?z1+.91:z0-.91,v=b.at(0,Y2,z,f>0?0:PI)
  v.box('oak',WALNUT,0,h,0,4.9,.21,.2)
  v.box('oak',HONEY,0,h,.11,4.96,.046,.06)
  v.box('oak',WALNUT,0,h,0,.18,2.22,.18)
  for(const e of sides){
   v.beam('oak',WALNUT,[e*.1,h+.16,0],[e*1.19,h+1.14,0],.137)
   v.beam('oak',HONEY,[e*1.56,h-.84,-.95],[e*2.29,h+.05,-.18],.14)
   v.beam('oak',GOLD,[0,h+.26,.11],[e*.55,h+.76,.11],.07)
   v.beam('oak',GOLD,[0,h+1.26,.11],[e*.55,h+.76,.11],.07)
  }
 }
 // The line's gilt loon sits on the ridge of the master's house.
 lathe(b,'gilt',GOLD,0,Y2+h+1.97,mid,[[.36,0],[.4,.06],[.2,.14],[.12,.3],[.17,.36],[.02,.42]],14)
 if(near)b.put('loon',0,Y2+h+2.25,mid,PI,1.35,0xffc864)
 // The bell in front of it.
 for(const f of sides)b.beam('oak',WOOD,[f*.34,Y2,z0-.42],[f*.3,Y2+1.0,z0-.42],.08);b.beam('oak',WOOD,[-.36,Y2+1,z0-.42],[.36,Y2+1,z0-.42],.09);if(near)b.put('bell',0,Y2+.52,z0-.42,0,1.15)
 if(!near)return
 // The handles either side of the top one are where the master's hands are: see wheel() in errands.js.
 b.box('oak',WALNUT,0,Y2,z0+.5,.22,helm.y+.09,.16);b.put('binnacle',.95,Y2,z0+.55,0,1)
 rug(b,'faded',0,Y2+.01,mid+.35,1.5,1.7);b.put('stool',-1.05,Y2,z1-.5,.4,1.15);b.put('scrolls',1.15,Y2+.96,mid+.2,.3,.6);b.box('oak',WALNUT,1.2,Y2,mid+.2,.5,.95,1.0)
}
// --- Decks ----------------------------------------------------------------------
function lifeboat(b,x,y,z,near){
 const v=b.at(x,y,z),n=16,L=2.45,f0=Math.sign(x)
 for(const f of sides)for(let j=0;j<5;j++)band(v,'oak',n,(i,e)=>{const t=i/n*2-1,w=.82*sqrt(max(0,1-pow(abs(t),2.4)))+.02,a=(j+e)/5*PI/2;return [[f*w*sin(a),-.62*cos(a)*(1-.35*t*t)+.24*t*t,t*L],norm([f*sin(a),-cos(a)*.8,t*.5]),t*1.4,a,WOOD,.8+.05*j]})
 for(const f of sides)v.tube('sash',0xffffff,Array.from({length:13},(_,i)=>{const t=i/6-1;return [f*(.82*sqrt(max(0,1-pow(abs(t),2.4)))+.04),.02+.24*t*t,t*L]}),.045,6)
 // Buttoned up under her canvas.
 band(v,'canvas',n,(i,e)=>{const t=i/n*2-1;return [[(e?1:-1)*(.82*sqrt(max(0,1-pow(abs(t),2.4)))),.05+.24*t*t,t*L],[0,1,0],e,t*2,0xe8dfc8]});v.beam('canvas',0xe8dfc8,[0,.2,-L*.8],[0,.2,L*.8],.16,.1)
 for(const e of [-1.5,1.5]){v.tube('plain',BLACK,[[-f0*1.02,-.75,e],[-f0*1.02,1.05,e],[-f0*.75,1.5,e],[-f0*.35,1.62,e],[0,1.55,e]],.05,7);v.cord([[.0,1.52,e],[0,.2,e]],.02,0xb9a37a,5);if(near)v.put('block',0,1.05,e,0,.8)}
 for(const e of [-1.2,1.2]){
  v.beam('oak',WALNUT,[-f0*1.06,-.82,e],[0,-.76,e],.14,.21)
  v.beam('oak',WOOD,[-f0*1.1,-1.05,e],[0,-.76,e],.084)
  v.cord([[-.69,-.16,e],[0,.25,e],[.69,-.16,e]],.028,0xc2aa74,6)
 }
}

function festoon(b){
 const dyes=[0xffb54a,0xff6a3a,0xffd98a,0x9fd08a]
 // Paper, pleated on hoops: brightest where the candle is, dark at every hoop.
 const paper=(c,x,y,z)=>{const n=7,R=h=>.05+.092*sqrt(max(0,1-pow((h-.5)/.52,2))),Y=h=>.02+.25*h;for(let j=0;j<n;j++){const h=j/n,m=(j+.5)/n,e=(j+1)/n,w=.2+.3*Math.exp(-pow((m-.42)/.3,2));lathe(b,'fire',c,x,y,z,[[R(h)*.955,Y(h)],[R(m),Y(m)]],10,w);lathe(b,'fire',c,x,y,z,[[R(m),Y(m)],[R(e)*.955,Y(e)]],10,w*.62)}
  for(const [r,q] of [[.056,0],[.056,.262]])b.round('sash',0x1b1512,x,y+q,z,r,.024,r,12);b.cord([[x,y+.28,z],[x,y+.34,z]],.005,0x1b1512,4)}
 const line=(a,c,n,sag)=>{const P=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-sag*4*t*(1-t),a[2]+(c[2]-a[2])*t];b.cord(Array.from({length:9},(_,i)=>P(i/8)),.01,0x3a332a,4);for(let i=0;i<n;i++){const p=P((i+.5)/n);paper(dyes[i%4],p[0],p[1]-.31,p[2]);if(i%2)b.effect('halo',p[0],p[1]-.17,p[2],1.7)}}

 for(const [a,c] of [[[-4.5,Y2-.1,12.7],[4.46,7.87,16.72]],[[4.5,Y2-.1,12.7],[-4.46,7.87,16.72]],[[-4.46,7.87,16.72],[4.46,7.87,16.72]],[[-4.5,Y2-.1,12.7],[-4.46,7.87,16.72]],[[4.5,Y2-.1,12.7],[4.46,7.87,16.72]]])line(a,c,7,.35)
}
function decks(b,near){
 const under=.16
 for(const [r,m,c,y] of [[prom,'deck',DECK,Y1],[roof,'deck',ROOF,Y2]]){flat(b,m,c,-r.x,r.x,r.z0,r.z1,y);flat(b,'oak',WOOD,-r.x,r.x,r.z0,r.z1,y-under,-1,.72);edge(b,-r.x,r.x,r.z0,r.z1,y)}
 // Posts from guard to roof. Where the wheel is, the box holds everything up.
 const zs=[];for(let z=prom.z0+.12;z<prom.z1+.1;z+=2.086)zs.push(z)
 for(const f of sides){
  for(const z of zs)if(abs(z-wheel.z)>4.5)post(b,f*(min(prom.x-.12,half(z)-.16)),z,z<-9?sheer(z):Y0,Y1-.26-(z<-9?sheer(z):Y0),near)
  for(let i=0;i<=11;i++){const z=roof.z0+.12+(roof.z1-roof.z0-.24)*i/11;post(b,f*(roof.x-.1),z,Y1,Y2-.26-Y1,near)}

 }
 const s=stairs,X=prom.x-.08,q=roof.x-.08
 for(const f of sides){rail(b,[[f*X,Y1,prom.z0+.08],[f*X,Y1,prom.z1-.08]],{near});rail(b,[[f*q,Y2,roof.z0+.08],[f*q,Y2,roof.z1-.08]],{near})}
 rail(b,[[-X,Y1,prom.z0+.08],[-.68,Y1,prom.z0+.08]],{near});rail(b,[[.68,Y1,prom.z0+.08],[X,Y1,prom.z0+.08]],{near});rail(b,[[-X,Y1,prom.z1-.08],[-.68,Y1,prom.z1-.08]],{near});rail(b,[[.68,Y1,prom.z1-.08],[X,Y1,prom.z1-.08]],{near})
 rail(b,[[-q,Y2,roof.z0+.08],[q,Y2,roof.z0+.08]],{near});rail(b,[[-q,Y2,roof.z1-.08],[s[2].x0-.04,Y2,roof.z1-.08]],{near});rail(b,[[s[2].x1+.04,Y2,roof.z1-.08],[q,Y2,roof.z1-.08]],{near})
 for(const e of s)steps(b,e,{near})
 // Hang the boats outside the roof rail to leave the way past the castle.
 for(const f of sides)lifeboat(b,f*5.56,Y2+1.02,6,near)
 // The skylight over the supper tables.
 const [x,a,c]=[.72,3.36,5.56];b.box('oak',WOOD,0,Y2,(a+c)/2,2*x,.35,c-a);for(const f of sides){const n=6;for(let i=0;i<n;i++){const z0=a+(c-a)*i/n+.05,z1=a+(c-a)*(i+1)/n-.05,p=[[f*x,Y2+.36,z1],[f*x,Y2+.36,z0],[0,Y2+.86,z0],[0,Y2+.86,z1]];f>0?b.face('lit',0xffd9a0,...p,1,[0,0,.6,0,.6,1,0,1]):b.face('lit',0xffd9a0,p[1],p[0],p[3],p[2],1,[0,0,.6,0,.6,1,0,1])}for(let i=0;i<=n;i++){const z=a+(c-a)*i/n;b.beam('oak',WOOD,[f*x,Y2+.36,z],[0,Y2+.88,z],.05)}}
 b.beam('gilt',GOLD,[0,Y2+.9,a],[0,Y2+.9,c],.07);for(const [z,e] of [[a,-1],[c,1]])b.face('oak',WOOD,...(e>0?[[-x,Y2+.35,z],[x,Y2+.35,z],[0,Y2+.87,z]]:[[x,Y2+.35,z],[-x,Y2+.35,z],[0,Y2+.87,z]]))
 trestle(b,near)
 if(near){
  for(const f of sides)for(const z of [-9.3,-5.2,4.6,9.6])b.beam('oak',HONEY,[f*4.44,Y2,z],[f*4.44,Y2+1.21,z],.2)
  b.box('deck',DECK,2.4,Y1,15.75,2.4,.16,1.7)
 }

}
function houses(b,near){
 // On the main deck: the purser forward, freight abaft of him.
 const h=Y1-.16-Y0,{x,z0,z1}=main,D=z1-z0,mid=(z0+z1)/2,o={near,both:false}
 const lit=(from,to,n,w=.8)=>Array.from({length:n},(_,i)=>[from+(to-from)*(i+.5)/n,w,.85,2.2,'lit'])
 const door=(office.door[0]+office.door[1])/2-mid,dw=office.door[1]-office.door[0]
 // Seen from outside, starboard runs aft to forward and port forward to aft.
 wall(b.at(x,Y0,mid,PI/2),D,h,[[-door,dw,0,2.12,near?'gap':'lit'],...lit(-D/2+.6,-door-dw/2-.5,8)],o)
 const clear=(l,...n)=>near?l.map((q,i)=>n.includes(i)?[...q.slice(0,4),'open']:q):l
 wall(b.at(-x,Y0,mid,-PI/2),D,h,clear(lit(-D/2+.6,D/2-.6,11),0),o)
 wall(b.at(0,Y0,z0,PI),2*x,h,clear(lit(-x+.3,x-.3,3),1,2),o);wall(b.at(0,Y0,z1,0),2*x,h,[[0,1.7,0,2.2,'lit'],[-2.2,.8,.85,2.2,'lit'],[2.2,.8,.85,2.2,'lit']],o)
 for(const f of sides)for(const z of [z0,z1])b.box('oak',WOOD,f*(x+.01),Y0,z+(z<mid?-.01:.01),.17,h,.17)
 // The saloon, one long room with the lake on both sides.
 const H=Y2-.16-Y1,S=saloon,E=S.z1-S.z0,m=(S.z0+S.z1)/2,n=11,open=Array.from({length:n},(_,i)=>[-E/2+E*(i+.5)/n,1.12,.72,2.2,near?'open':'lit'])
 for(const f of sides)wall(b.at(f*S.x,Y1,m,f*PI/2),E,H,open,{near,both:near,inside:0xaf7840})
 for(const [z,a] of [[S.z0,PI],[S.z1,0]])wall(b.at(0,Y1,z,a),2*S.x+.1,H,[[0,S.door*2,0,2.2,near?'gap':'lit'],[-1.9,.95,.72,2.2,near?'open':'lit'],[1.9,.95,.72,2.2,near?'open':'lit']],{near,both:near,inside:0xaf7840})
 if(near)for(const f of sides)for(let i=0;i<=n;i++){const z=S.z0+E*i/n;b.box('gilt',GOLD,f*(S.x+.07),Y1+2.3,z,.05,.2,.16)}
}
// --- Indoors ----------------------------------------------------------------------
function inside(b){
 const S=saloon,H=Y2-.16-Y1,E=S.z1-S.z0
 // Carpet, a coffered ceiling and a row of lamps down the middle.
 for(let i=0;i<6;i++)rug(b,'rug',0,Y1+.004,S.z0+1.2+i*3.35+(i>2?.1:0),1.5,3.2)
 for(const x of [-2.2,2.2])for(let i=0;i<4;i++)rug(b,'kilim',x*1.02,Y1+.002,4.2+i*2.05-.3,1.55,2.0)
 for(let i=0;i<=11;i++){const z=S.z0+E*i/11;b.box('oak',WOOD,0,Y2-.32,z,2*S.x-.1,.16,.14);b.box('gilt',GOLD,0,Y2-.335,z,2*S.x-.12,.02,.06);for(const f of sides){b.box('oak',WOOD,f*(S.x-.1),Y1,z,.1,H-.1,.24);b.box('gilt',GOLD,f*(S.x-.16),Y1+H-.42,z,.03,.22,.2);b.box('gilt',GOLD,f*(S.x-.16),Y1+.78,z,.03,.05,.2)}}
 for(const x of [-1.05,1.05])b.box('oak',WOOD,x,Y2-.3,S.z0+E/2,.12,.14,E-.1)
 for(const z of [-7.45,-3.3,3.6,6.3,9.1]){b.put('chandelier',0,Y1+1.98,z,z,.55);b.effect('halo',0,Y1+2.2,z,3.1)}
 // The gear train is boxed in where it passes between the tables.
 b.box('oak',WALNUT,0,Y1,0,1.1,H,2)
 for(const f of sides)for(const z of [-.93,.93])b.box('oak',HONEY,f*.54,Y1,z,.16,H,.16)
 for(const y of [.15,1.05,2.36])b.box('plain',BLACK,0,Y1+y,0,1.18,.09,2.05)
 for(let s=0;s<4;s++){const v=b.at(0,Y1,0,s*PI/2),w=s%2?2:1.1,z=(s%2?1.1:2)/2;for(let i=0;i<(s%2?3:2);i++){const k=s%2?3:2,u=(i+.5)*w/k-w/2;fielded(v,0x8a5c38,u-w/k*.42,u+w/k*.42,.12,.7,z+.004,.06);v.panel('pane',0xb9c7c4,u,.88,z+.012,w/k*.8,1.3);for(const e of sides)v.box('gilt',GOLD,u+e*w/k*.42,.84,z+.02,.05,1.4,.05);v.box('gilt',GOLD,u,2.2,z+.02,w/k*.9,.06,.06);v.box('gilt',GOLD,u,.82,z+.02,w/k*.9,.06,.06)}}
 // Supper.
 for(const [x,a,c] of tables){
  const m=(a+c)/2,D=c-a;b.box('oak',0xfffaf0,x,Y1+.7,m,.86,.05,D+.06);for(const f of sides){b.at(x+f*.43,Y1+.44,m,f*PI/2).panel('oak',0xf3ecdf,0,0,.002,D+.06,.27);b.at(x,Y1+.44,m+f*(D/2+.03),f>0?0:PI).panel('oak',0xf3ecdf,0,0,0,.86,.27)}
  for(const z of [a+.4,m,c-.4])b.round('oak',WALNUT,x,Y1,z,.24,.7,.06,14)
  const n=8;for(let i=0;i<n;i++){const z=a+(i+.5)*D/n;for(const f of sides){lathe(b,'oak',0xfdfbf4,x+f*.25,Y1+.752,z,[[.07,0],[.125,.014],[.13,.018],[.085,.01],[.001,.008]],16);b.round('sash',0xffffff,x+f*.25,Y1+.764,z,.118,.002,.118,16,false);b.put(i%3?'goblet':'chalice',x+f*.1,Y1+.75,z+.22,i,.85);if((i*7+f)%5)bentwood(b,x+f*.62,Y1,z+.03*sin(i*5),f>0?-PI/2:PI/2)}}
  for(const [i,z] of [a+1.2,m,c-1.2].entries()){b.put('candelabra',x,Y1+.75,z,i,.75);b.effect('wick',x,Y1+1.08,z,.03,.07);b.put(['pie','ham','loaf'][i],x,Y1+.75,z-.75,i,.7);b.put(['flowers','apples','cheese'][i],x,Y1+.75,z+.75,i*2,.62)}
 }
 // The bar.
 {const z=-2.45,L=2.9,x=-2.3;b.box('oak',WALNUT,x,Y1,z,.5,1.02,L);const v=b.at(x+.25,Y1,z,PI/2);for(let i=0;i<4;i++)fielded(v,0x97663c,(i+.5)*L/4-L/2-.3,(i+.5)*L/4-L/2+.3,.16,.86,.004,.06);b.box('oak',0xb8854f,x,Y1+1.02,z,.66,.06,L+.12);b.tube('brass',GOLD,[[x+.42,Y1+.2,z-L/2],[x+.42,Y1+.2,z+L/2]],.025,8)
  for(let i=0;i<9;i++)b.put(['bottle','goblet','bottle','pitcher','bottle','mug','bottle','goblet','vase'][i],x-.05+.1*(i%2),Y1+1.08,z-L/2+.25+i*.3,i,1);b.put('keg',x,Y1+1.08,z+L/2-.25,PI/2,.42)}
 // A round table for people who have finished with the scenery.
 b.put('roundtable',-1.72,Y1,-7.4,.3,.76);for(const [x,z,a] of [[-2.55,-7.75,PI/2+.3],[-1.35,-8.2,-.3],[-1.15,-6.55,PI+.3]])bentwood(b,x,Y1,z,a);for(let i=0;i<5;i++)b.box('canvas',0xf6efdc,-1.9+i*.09,Y1+.765,-7.2+.05*(i%2),.065,.003,.1);b.put('gold',-1.45,Y1+.76,-7.5,1,.6)
 // The Line's organ, and the chair it has always been.
 {const v=b.at(2.68,Y1,-7.6,-PI/2);v.box('oak',WALNUT,0,0,-.1,1.35,.85,.5);v.box('oak',HONEY,0,.72,.22,1.25,.06,.3);v.box('lime',0xf6f0e0,0,.782,.24,1.1,.015,.2);for(let i=0;i<16;i++)if(i%7!==2&&i%7!==6)v.box('plain',0x16130f,-.5+i*.066,.797,.2,.03,.012,.12);v.box('oak',WALNUT,0,.85,-.2,1.35,.95,.28);for(let i=0;i<13;i++){const h=.75+.5*abs(i-6)/6;v.round('gilt',GOLD,-.54+i*.09,.95,.0,.036,h,.036,10)}v.put('stool',0,0,.68,0,1.1);for(const f of sides){v.put('candlestick',f*.56,1.8,-.2,0,1);v.effect('wick',f*.56,2.0,-.2,.03,.06)}}
 b.put('chair',2.66,Y1,-3.1,-PI/2,.72);b.put('sidetable',2.62,Y1,-2.25,0,.62);b.put('pitcher',2.62,Y1+.45,-2.25,1,.8);picture(b.at(S.x-.17,Y1,-3.1,-PI/2),'chart',0,1.95,.02,.62,.5)
 b.put('clock',-.0-1.3,Y1,S.z0+.28,0,1)
}
// Three of the purser's windows are real ones: [the middle, along the wall].
const views={fore:[0,2*(main.x-.3)/3],port:[-(main.z1-main.z0)/2+.6+(main.z1-main.z0-1.2)*.5/11+(main.z0+main.z1)/2]}
// What is in them, and in his door, until there is a room behind.
function blinds(){
 const b=new Mason();for(const m of views.fore)b.at(0,Y0,main.z0,PI).panel('lit',0xffd9a0,m,.85,-.03,.8,1.35)
 for(const z of views.port)b.at(-main.x,Y0,z,-PI/2).panel('lit',0xffd9a0,0,.85,-.03,.8,1.35)
 b.at(main.x,Y0,(office.door[0]+office.door[1])/2,PI/2).panel('lit',0xffd9a0,0,0,-.03,office.door[1]-office.door[0],2.12);return b
}
function officeRoom(b){
 const x=main.x,{z0,z1}=office,h=Y1-.16-Y0,o={near:true,both:false}
 // Four walls, seen from in here.
 const paper=0xb9b08a,v=(X,Z,a)=>b.at(X,Y0,Z,a),dm=(office.door[0]+office.door[1])/2-(z0+z1)/2,dw=office.door[1]-office.door[0],D=z1-z0
 const lined=(m,w)=>{sheet(m,'oak',paper,0,.95,.0,w,h-.95,.95);for(let i=0,n=round(w/.21);i<n;i+=2)m.panel('oak',0xa99c70,(i+.5)*w/n-w/2,.97,.004,w/n,h-1.0);m.box('oak',HONEY,0,h-.1,.03,w,.1,.08);const n=round(w/.8);m.panel('oak',WALNUT,0,0,0,w,.95);for(let i=0;i<n;i++)fielded(m,0x8a5c38,(i+.5)*w/n-w/2-.32,(i+.5)*w/n-w/2+.32,.14,.8,.004,.06);m.box('oak',HONEY,0,.93,.02,w,.05,.06)}
 // The same paper round a window: a low panel, the frame, and paper over it.
 const pierced=(m,w,holes)=>{
  let a=-w/2;const o=.8,fill=(p,q)=>{if(q-p>.02)lined(m.at((p+q)/2,0,0),q-p)}
  for(const u of [...holes].sort((p,q)=>p-q)){
   fill(a,u-o/2);a=u+o/2;const k=m.at(u,0,0)
   k.panel('oak',WALNUT,0,0,0,o,.8);fielded(k,0x8a5c38,-.32,.32,.12,.68,.004,.06);sheet(k,'oak',paper,0,2.2,0,o,h-2.2,.95);k.box('oak',HONEY,0,h-.1,.03,o,.1,.08)
   for(const f of sides)k.box('oak',WALNUT,f*(o/2+.03),.8,0,.09,1.46,.1);k.box('oak',WALNUT,0,2.2,0,o+.2,.09,.12);k.box('oak',HONEY,0,.79,.04,o+.22,.05,.2)
  }
  fill(a,w/2)
 }
 pierced(v(0,z0+.06,0),2*x-.1,views.fore.map(m=>-m));lined(v(0,z1,PI),2*x-.1);pierced(v(-x+.07,(z0+z1)/2,PI/2),D,views.port.map(z=>(z0+z1)/2-z))
 {const m=v(x-.07,(z0+z1)/2,-PI/2),a=dm;for(const [l,r] of [[-D/2,a-dw/2],[a+dw/2,D/2]]){const s=m.at((l+r)/2,0,0);lined(s,r-l)}sheet(m,'oak',paper,a,2.12,0,dw,h-2.12,.95)}
 for(const e of [office.door[0],office.door[1]])b.box('oak',WALNUT,x,Y0,e,.24,2.14,.08);b.box('oak',WALNUT,x,Y0+2.12,(office.door[0]+office.door[1])/2,.24,.09,dw+.1)
 rug(b,'kilim',.4,Y0+.006,-7.6,2.0,3.0)
 // His desk, his ledgers and the box nobody is supposed to look at.
 b.put('desk',-1.2,Y0,-7.65,PI/2,1.12);b.put('books',-1.2,Y0+.9,-7.25,.4,.9);b.put('candelabra',-1.35,Y0+.9,-8.0,0,.7);b.effect('wick',-1.35,Y0+1.2,-8.0,.03,.07);b.put('scrolls',2.4,Y0,-5.75,.5,1);b.put('bookshelf',2.0,Y0,-9.7,0,.92);b.put('chair',-2.15,Y0,-7.65,PI/2,.62);b.put('chest',.4,Y0,-5.75,PI,.9)
 b.lamp(.2,Y0+2.42,-7.6,.85,{glow:2.8})
 picture(b.at(0,Y0,z1-.01,PI),'pilot',.2,1.75,.02,.95,.7);picture(b.at(0,Y0,z1-.01,PI),'chart',2.4,1.85,.02,.9,.8)

}
// The strongbox. Its door is a thing of its own, since it may be opened.
function strongbox(){
 const b=new Mason();b.box('plain',0x23292b,0,0,0,1.0,1.12,.74);for(const f of sides){b.box('plain',0x33393a,f*.47,0,.0,.1,1.16,.8);b.box('brass',GOLD,f*.47,1.14,.0,.12,.05,.82)}b.box('plain',0x33393a,0,1.1,0,1.08,.08,.82);b.box('plain',0x0c0d0d,0,.1,.372,.8,.92,.004)
 const d=new Mason();d.box('plain',0x2b3234,.4,0,.03,.8,.92,.07);for(const [x,y] of [[.08,.08],[.72,.08],[.08,.84],[.72,.84]])d.at(x,y,.07).beam('brass',GOLD,[0,0,0],[0,0,.02],.05)
 for(let i=0;i<3;i++){const u=d.at(.22+i*.18,.55,.07);const n=16;for(let k=0;k<n;k++){const a=k*tau/n,c=(k+1)*tau/n;u.face('brass',GOLD,[0,0,.05],[.07*sin(c),.07*cos(c),.03],[.07*sin(a),.07*cos(a),.03]);u.face('brass',0xb8842f,[.07*sin(a),.07*cos(a),.03],[.07*sin(c),.07*cos(c),.03],[.078*sin(c),.078*cos(c),0],[.078*sin(a),.078*cos(a),0])}u.box('plain',BLACK,0,.02,.052,.012,.045,.006)}
 d.beam('brass',GOLD,[.4,.3,.12],[.4,.16,.16],.035);d.beam('brass',GOLD,[.4,.3,.06],[.4,.3,.13],.05);d.box('gilt',GOLD,.4,.74,.068,.4,.05,.006)
 const loot=new Mason();loot.box('gilt',GOLD,-.18,.14,.26,.3,.1,.16);loot.box('gilt',GOLD,.18,.14,.26,.26,.16,.16);loot.box('canvas',0xb49a6a,0,.14,.12,.7,.3,.2);for(let i=0;i<9;i++)loot.round('gilt',GOLD,-.3+i*.075,.14,.36,.03,.02+.01*(i%4),.03,10)
 return {b,d,loot}
}
function lading(b){
 const y=z=>sheer(z)
 b.put('capstan',0,y(-18.6)-.04,-18.6,.3,.86);b.put('anchor',-1.2,y(-20.2)-.02,-20.2,.9,.8);b.put('coil',1.0,y(-20.0),-20.0,.4,.9);b.put('coil',-1.5,y(-16.9),-16.9,1.4,.8);b.put('coil',2.4,y(20.6),20.6,.4,.95)
 for(const [n,x,z,a,s,h=0] of [['barrel',-2.05,-14.0,0,1],['barrel',-1.65,-13.1,1,1],['crate',-2.0,-12.5,PI/2,1],['crate',2.0,-13.9,.1,1.1],['crate',1.95,-13.1,0,1.05],['case',1.95,-13.5,.2,1,.55],['sack',2.45,-12.9,1,1],['barrel',2.0,17.8,1,1],['barrel',2.75,17.75,2,1],['barrel',2.4,18.45,3,1],['crate',-2.3,18.0,PI/2,1.1],['crate',-2.6,18.7,PI/2,1],['case',-2.35,18.3,.4,1,.58],['grain',-2.05,18.85,.4,1],['hay',5.9,7.1,.2,1],['barrel',-5.6,7.2,0,1],['barrel',-6.35,7.35,2,1],['barrel',-6.0,8.05,1,1],['trap',-5.75,8.95,1,1],['fishbasket',-6.4,8.9,.4,1]])b.put(n,x,(abs(x)>4.6?Y0:y(z))+h,z,a,s)
 for(const x of [-3.55,3.55])b.put('bench',x,Y1,-11.95,0,1.25)
 for(const f of sides)for(const z of [-6.6,-2.8,1.1,4.6,8.2])b.put('bench',f*(saloon.x+.42),Y1,z,f*PI/2,1.0)
 for(const [x,z] of [[-4.35,12.5],[4.35,13.2],[4.35,16.6],[-4.35,16.7]])b.put('planter',x,Y1,z,z,1.5)
 for(const z of [9.4,11.6])for(const f of sides)b.put('bench',f*3.6,Y2,z+.2,f*PI/2,.95)
}
// Lamps along both decks, and coloured ones over the dancing.
const lamps=[];for(const f of sides){for(const z of [-9.2,-5.4,5.4,9.6,13.6])lamps.push([f*4.2,Y1-.32,z,.8]);for(const z of [-9.4,-3.4,2.6,8.6,12.2])lamps.push([f*4.1,Y2-.32,z,.8])}
lamps.push([0,14.1,-8.1,1.2],[0,Y2+2.49,7.85,1],[0,Y1-.3,-11.6,.9],[0,Y1-.3,16.5,.9],[0,Y2-.32,-10,.9])
// What throws light on her decks, for whoever adds it up: x y z, how much, and the room it is shut in.
export const glows=[...lamps.filter(q=>q[1]<Y2).map(([x,y,z,s])=>[x,y-.1,z,13*s,'']),...[-7.45,-3.3,3.6,6.3,9.1].map(z=>[0,Y1+2.1,z,17,'saloon']),[.2,Y0+2.3,-7.6,19,'office'],[-1.35,Y0+1.3,-8,5,'office'],[0,Y2+2.3,(house.z0+house.z1)/2,9,'house']]
function lash(b){
 for(const f of sides)for(let j=0;j<7;j++){
  const z=-14.4+j*.32
  b.cord([[f*1.25,Y0,z],[f*1.48,Y0+1.1,z],[f*2.2,Y0+1.18,z+.14],[f*2.61,Y0,z+.18]],.023,0xd4b887,4)
  b.cord([[f*(1.24+j*.22),Y0,-14.58],[f*(1.42+j*.16),Y0+1.18,-14.1],[f*(1.42+j*.16),Y0+1.17,-12.68],[f*(1.31+j*.2),Y0,-12.33]],.023,0xddbb8a,4)
 }
}
function gangplank(){
 const b=new Mason(),L=3.2;b.box('deck',DECK,0,-.06,L/2,1.35,.07,L);for(let i=1;i<8;i++)b.box('oak',HONEY,0,.01,i*L/8,1.25,.025,.05)
 // The posts and the rope are only put up once she is down on the pier.
 const r=new Mason();for(const f of sides){b.beam('sash',0xffffff,[f*.7,-.02,0],[f*.7,-.02,L],.07,.16);for(const z of [.15,L/2,L-.15])r.beam('oak',WOOD,[f*.68,0,z],[f*.68,.95,z],.06);r.cord([[f*.68,.92,.15],[f*.68,.8,L*.32],[f*.68,.92,L/2],[f*.68,.8,L*.7],[f*.68,.92,L-.15]],.018,0xd9c79c,5)}
 return {b,r}
}
// The same ship at three distances: a shape on the lake, a ship, and a place.
let kit=null
export function galley(){
 if(!kit){const steps=buildGalley();while(!steps.next().done){}}
 return kit
}
export function* buildGalley(){
 if(kit)return kit
 const geometry=b=>Object.fromEntries(Object.entries(b.batches).map(([k,v])=>[k,v.geometry()])),pack=b=>({parts:geometry(b),goods:b.goods,fires:Object.entries(b.fx).flatMap(([k,l])=>l.map(q=>[k,...q]))})
 const parts=(alias={})=>new Mason(new Proxy({},{get:(t,k)=>t[alias[k]||k],set:(t,k,v)=>{t[alias[k]||k]=v;return true}}))
 const near=parts(),far=parts({clap:'oak',canvas:'oak',deck:'oak',hemp:'oak',gilt:'brass'}),rooms=parts()
 for(const [b,n] of [[near,true],[far,false]]){
  hull(b,n);guard(b,n)
  yield
  for(const f of sides)guardWheel(b,f,n)
  decks(b,n);houses(b,n)
  yield
  castle(b,n);fittings(b,n)
  yield
 }
 near.put('sternlamp',0,sheer(23)+.62,22.9,0,.9)
 near.effect('halo',0,sheer(23)+1,22.9,3)
 lading(near);festoon(near);lash(near);goats(near)
 yield
 officeRoom(rooms);inside(rooms)
 yield
 // Only these pieces change from one yard to another. Sisters share every buffer.
 const rigs=new Map()
 function rig(id,close){
  const key=id+close
  if(!rigs.has(key)){
   const b=parts(close?{}:{canvas:'oak',hemp:'oak'})
   dress(b,id,close,lamps);rigs.set(key,pack(b))
  }
  return rigs.get(key)
 }
 const box_=strongbox(),way=gangplank()
 return kit={near:pack(near),far:pack(far),rooms:pack(rooms),wheel:pack(paddle()),wheelFar:pack(paddle(false)),rig,drum:pack(drum(true)),drumFar:pack(drum(false)),pinion:pack(pinion()),plank:pack(way.b),rails:pack(way.r),blinds:pack(blinds()),box:pack(box_.b),lid:pack(box_.d),loot:pack(box_.loot),letters:lettering()}
}
const quiet=new Set(['flag','lit','fire','pane'])
// One of the pieces above as something to put in a scene.
export function assemble(p,colour,{shadow=true,goods=true}={}){
 const root=new T.Group(),own=palette()
 for(const [k,g] of Object.entries(p.parts)){const m=new T.Mesh(g,k==='sash'?dyed('sash',colour):own[k]);m.name=m.material.name;m.castShadow=shadow&&!quiet.has(k);m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m)}
 if(goods&&p.goods.length){const s=stock(p.goods);s.castShadow=shadow;s.matrixAutoUpdate=false;root.add(s)}
 if(p.fires.length){const f=burning(p.fires);f.matrixAutoUpdate=false;root.add(f)}
 return root
}
