import * as T from 'three'
import {Mason,brass,soot} from './portsMason.js'
import {yard} from './shipwright.js'
import {skin} from './surfaces.js'
import {band,norm,lathe,moulding} from './timbers.js'
import {fielded} from './portsTrades.js'
import {rug,picture} from './prints.js'
import {stock} from './props.js'
import {burning} from './flames.js'
import {helm} from './errands.js'
import {Y0,Y1,Y2,half,sheer,wheel,plank,guards,guardX,main,office,prom,saloon,roof,house,stacks,stackR,stairs,tables} from '../shared/steamDeck.js'

// A lake steamer of the Thripp Line, all white paint and gilt, drawn from the
// same plan people walk on. What a round of the lake has for itself is the
// colour of its sash; what a ship has for herself is her name.
const {sin,cos,PI,abs,min,max,hypot,pow,sqrt,round,floor,ceil}=Math,tau=2*PI,sides=[-1,1]
const WHITE=0xf4efe2,CREAM=0xe9dcc0,SHADE=0xcfc6b2,RED=0x6d2c22,BLACK=0x24211f,GOLD=0xe9b04e,DECK=0xb08d62,ROOF=0x8d9296,WALNUT=0x5a3620,HONEY=0xa9733f,GREEN=0x39564a
let paints
// White lead and oil, laid on every spring over last year's. Close to, a wall is
// boards with a shadow under each; the sun finds the brush marks.
function gloss(name,boarded,o={}){
 const m=new T.MeshStandardMaterial({name:'Steamer · '+name,vertexColors:true,roughness:.46,...o})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 vBoard;varying vec3 vOil;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBoard=uv;vOil=position;')
  s.fragmentShader=`varying vec2 vBoard;varying vec3 vOil;
   float oilH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
   float oil(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(oilH(i),oilH(i+vec3(1,0,0)),f.x),mix(oilH(i+vec3(0,1,0)),oilH(i+vec3(1,1,0)),f.x),f.y),mix(mix(oilH(i+vec3(0,0,1)),oilH(i+vec3(1,0,1)),f.x),mix(oilH(i+vec3(0,1,1)),oilH(i+vec3(1,1,1)),f.x),f.y),f.z);}
   `+s.fragmentShader.replace('#include <map_fragment>',`
    {float big=oil(vOil*vec3(.9,1.7,.9)),fine=oil(vOil*vec3(7.,9.,7.));diffuseColor.rgb*=.93+.1*big-.04*fine;diffuseColor.rgb*=mix(vec3(1.),vec3(.97,.95,.88),smoothstep(.55,.9,big)*.6);
    ${boarded?`float k=vBoard.y*11.,w=fwidth(k),f=fract(k),show=1.-smoothstep(.22,.7,w);
     float under=smoothstep(.16+w,.0,f)*.42+smoothstep(.9,1.,f)*-.05,joint=0.;{float row=floor(k),u=vBoard.x*.42+oilH(vec3(row,3.1,7.7))*5.,e=abs(fract(u)-.5);joint=smoothstep(.0016+fwidth(u),.0,.5-e)*.3;diffuseColor.rgb*=1.-show*.05*(oilH(vec3(row,floor(u),1.7))-.5);}
     diffuseColor.rgb*=1.-show*(under+joint);`:''}}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness+.16*(oil(vOil*vec3(2.3,2.9,2.3))-.5);')
 }
 m.customProgramCacheKey=()=>'gloss'+boarded;return m
}
export function palette(){
 if(paints)return paints
 const y=yard(),wood=(name,o,k)=>skin(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,name:'Steamer · '+name,...k}),'planks',{unit:[1.8,1.8],...o})
 return paints={...y,white:gloss('paint',false),clap:gloss('boards',true),sash:gloss('sash',false,{roughness:.38}),lead:wood('roof',{tone:[.8,.8,.78],own:.12,bump:.6})}
}
const copies=new Map(),dyed=(k,c,f=1)=>{const key=k+c;let m=copies.get(key);if(!m){const o=palette()[k];m=o.clone();if(o.defines)m.defines={...o.defines};m.onBeforeCompile=o.onBeforeCompile;m.customProgramCacheKey=o.customProgramCacheKey;m.color=o.color.clone().multiply(new T.Color(c)).multiplyScalar(f);copies.set(key,m)}return m}

// --- Joinery ------------------------------------------------------------------
const flat=(b,m,c,x0,x1,z0,z1,y,f=1,s=1)=>{const q=[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],u=[z1/1.8,x0/1.8,z1/1.8,x1/1.8,z0/1.8,x1/1.8,z0/1.8,x0/1.8];if(f>0)b.face(m,c,...q,s,u);else b.face(m,c,q[3],q[2],q[1],q[0],s,[...u.slice(6),...u.slice(4,6),...u.slice(2,4),...u.slice(0,2)])}
const sheet=(b,m,c,x,y,z,w,h,s=1)=>b.face(m,c,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],s,[(x-w/2)/1.8,y/1.8,(x+w/2)/1.8,y/1.8,(x+w/2)/1.8,(y+h)/1.8,(x-w/2)/1.8,(y+h)/1.8])
const cornice=[[-.02,-.1],[.03,-.1],[.05,-.05],[.1,0],[.1,.05],[-.02,.05]],skirt=[[-.01,0],[.035,0],[.035,.16],[.015,.2],[-.01,.2]]
// A wall with holes in it. Along x, outside towards +z. holes: [middle, width,
// sill, head, kind]. An open window lets the lake in; a lit one keeps its secrets.
function wall(b,w,h,holes,{out=WHITE,inside=CREAM,both=true,d=.1,inlay='clap',near=true,trim=true}={}){
 const list=[...holes].sort((p,q)=>p[0]-q[0]);let x=-w/2
 const slab=(x0,x1,y0,y1)=>{if(x1-x0<.004||y1-y0<.004)return;const m=(x0+x1)/2,v=b.at(0,0,0,PI);sheet(b,'clap',out,m,y0,d/2,x1-x0,y1-y0,.96);if(both)sheet(v,inlay,inside,-m,y0,d/2,x1-x0,y1-y0,.96)}
 for(const [m,o,sill,head,kind] of list){
  slab(x,m-o/2,0,h);slab(m-o/2,m+o/2,0,sill);slab(m-o/2,m+o/2,head,h);x=m+o/2
  const y=(sill+head)/2,H=head-sill
  // The thickness of the boards round the hole.
  b.face('white',out,[m-o/2,sill,d/2],[m-o/2,sill,-d/2],[m-o/2,head,-d/2],[m-o/2,head,d/2],.8);b.face('white',out,[m+o/2,sill,-d/2],[m+o/2,sill,d/2],[m+o/2,head,d/2],[m+o/2,head,-d/2],.8)
  b.face('white',out,[m-o/2,head,d/2],[m-o/2,head,-d/2],[m+o/2,head,-d/2],[m+o/2,head,d/2],.7);if(sill)b.face('white',out,[m-o/2,sill,-d/2],[m-o/2,sill,d/2],[m+o/2,sill,d/2],[m+o/2,sill,-d/2])
  if(kind==='lit'){b.panel('lit',0xffd9a0,m,sill,.01,o,H);if(both)b.at(0,0,0,PI).panel('lit',0xffd9a0,-m,sill,.01,o,H)}
  if(!near)continue
  for(const f of both?sides:[1]){
   const v=f>0?b:b.at(0,0,0,PI),q=m*f,z=d/2+.02
   for(const e of sides)v.box('white',WHITE,q+e*(o/2+.045),sill-.02,z,.09,H+.04,.05)
   v.box('sash',WHITE,q,head,z,o+.24,.11,.07);v.box('white',WHITE,q,head+.11,z+.01,o+.32,.04,.11)
   if(sill){v.box('white',WHITE,q,sill-.08,z+.02,o+.26,.07,.12);v.box('white',SHADE,q,sill-.17,z-.01,o+.1,.09,.04)}
  }
  if(kind==='lit'||kind==='open'){
   // A fanlight of coloured glass over every window, and one bar across.
   const t=head-min(.34,H*.24);if(kind==='open'){for(let i=0;i<4;i++){const c=[0xd98a2c,0x3f7f8c,0xb8402e,0x5f8a4a][i],u=m-o/2+(i+.5)*o/4;b.panel('lit',c,u,t+.03,.012,o/4-.02,head-t-.04);b.at(0,0,0,PI).panel('lit',c,-u,t+.03,.012,o/4-.02,head-t-.04)}}
   b.box('white',WHITE,m,t-.02,0,o,.045,.05);for(let i=1;i<4;i++)b.box('white',WHITE,m-o/2+i*o/4,t,0,.02,head-t,.035)
   if(kind==='lit')b.box('white',WHITE,m,sill,0,.035,t-sill,.05)
  }
  if(kind==='door'){const v=b.at(m-o/2,0,-.02,-1.95);v.box('oak',WALNUT,o/2,0,0,o-.03,head-.02,.05);for(const f of sides){const u=v.at(o/2,0,0,f>0?0:PI);fielded(u,0x7c5230,-o*.36,o*.36,.16,.86,.026,.06);fielded(u,0x7c5230,-o*.36,o*.36,1.0,head-.2,.026,.06);u.round('brass',brass,f*o*.34,.95,.07,.03,.05,.03,10)}}
 }
 slab(x,w/2,0,h)
 if(trim&&near){for(const f of both?sides:[1]){const v=f>0?b:b.at(0,0,0,PI);moulding(v,'white',WHITE,[[-w/2,h-.06,d/2],[w/2,h-.06,d/2]],[0,0,1],cornice)}moulding(b,'sash',WHITE,[[-w/2,0,d/2],[w/2,0,d/2]],[0,0,1],skirt)}
}
// Turned balusters under a broad rail. p: points at deck height.
function rail(b,p,{h=.98,every=.21,near=true,cap=HONEY}={}){
 for(let i=0;i<p.length-1;i++){
  const a=p[i],c=p[i+1],D=hypot(c[0]-a[0],c[2]-a[2]),at=(t,y)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t+y,a[2]+(c[2]-a[2])*t],n=max(1,round(D/(near?every:1.4)))
  b.beam('oak',cap,at(0,h),at(1,h),.11,.055);b.beam('white',WHITE,at(0,h-.07),at(1,h-.07),.06,.05);b.beam('white',WHITE,at(0,.11),at(1,.11),.06,.05)
  for(let k=0;k<=n;k++)b.beam('white',WHITE,at(k/n,.1),at(k/n,h-.06),.034)
  const m=max(1,round(D/2.1));for(let k=0;k<=m;k++){b.beam('white',WHITE,at(k/m,0),at(k/m,h+.03),.095);if(near){const q=at(k/m,h+.03);b.round('brass',GOLD,q[0],q[1],q[2],.05,.07,.02,10)}}
 }
}
// A post with a bracket cut out like lace on either side of it.
function post(b,x,z,y,h,along=true,near=true){
 b.beam('white',WHITE,[x,y,z],[x,y+h,z],.11);if(!near)return
 b.box('white',WHITE,x,y,z,.17,.3,.17);b.box('sash',WHITE,x,y+h-.62,z,.15,.05,.15)
 for(const f of sides){
  const p=t=>{const a=t*PI/2;return along?[x,y+h-.55+.5*sin(a),z+f*(.06+.5*(1-cos(a)))]:[x+f*(.06+.5*(1-cos(a))),y+h-.55+.5*sin(a),z]}
  b.tube('white',WHITE,[0,.25,.5,.75,1].map(p),.028,5)
  const q=along?[x,y+h-.17,z+f*.17]:[x+f*.17,y+h-.17,z];b.round('sash',WHITE,q[0]-.0,q[1]-.045,q[2],.055,.09,.055,8)
 }
}
const edge=(b,x0,x1,z0,z1,y,h=.26)=>{for(const f of sides){b.box('white',WHITE,(x0+x1)/2,y-h,f>0?z1:z0,x1-x0+.12,h,.09);b.box('white',WHITE,f>0?x1:x0,y-h,(z0+z1)/2,.09,h,z1-z0);b.box('sash',WHITE,f>0?x1+.03*f:x0+.03*f,y-h*.62,(z0+z1)/2,.05,.07,z1-z0+.1);b.box('sash',WHITE,(x0+x1)/2,y-h*.62,(f>0?z1:z0)+.03*f,x1-x0+.1,.07,.05)}}
// Scallops along the eaves.
function lace(b,x,z0,z1,y,f){const n=round((z1-z0)/.42);for(let i=0;i<n;i++){const z=z0+(i+.5)*(z1-z0)/n,r=(z1-z0)/n/2;let last=null;for(let k=0;k<=6;k++){const a=k/6*PI,p=[x,y-.0-r*.85*sin(a),z-r*cos(a)];if(last)f>0?b.face('white',WHITE,[x,y,last[2]],[x,y,p[2]],p,last,1):b.face('white',WHITE,last,p,[x,y,p[2]],[x,y,last[2]],1);last=p}}}
function steps(b,s,{near=true,back=false}={}){
 const n=13,w=s.x1-s.x0,x=(s.x0+s.x1)/2,dz=s.head-s.foot,f=Math.sign(dz),dy=s.y1-s.y0
 for(let i=1;i<=n;i++){const t=(i-.5)/n;b.box('deck',DECK,x,s.y0+dy*i/n-.05,s.foot+dz*t,w,.05,abs(dz)/n+.05);if(near||i===1)b.box('white',WHITE,x,s.y0+dy*(i-1)/n-(i===1?.08:0),s.foot+dz*(i-1)/n+f*.015,w,dy/n+(i===1?.08:0),.04)}
 for(const e of sides){const q=x+e*(w/2+.03);b.beam('sash',WHITE,[q,s.y0-.05,s.foot],[q,s.y1-.12,s.head],.06,.3)
  if(near){
   // A bead along the top and the bottom of the board, a gold line, and a bolt to every other step.
   const c=hypot(dz,dy)/abs(dz),run=(m,k,o,h,w,t)=>b.beam(m,k,[q+e*o,s.y0-.05+h*c,s.foot],[q+e*o,s.y1-.12+h*c,s.head],w,t)
   run('white',WHITE,.012,.15,.1,.05);run('white',WHITE,.012,-.14,.085,.04);run('gilt',GOLD,.031,.085,.008,.014);run('gilt',GOLD,.031,-.085,.008,.014)
   for(let i=1;i<n;i+=2){const t=i/n;b.box('brass',GOLD,q+e*.034,s.y0-.075+(dy-.07)*t,s.foot+dz*t,.016,.032,.032)}
  }
  rail(b,[[q,s.y0+.05,s.foot],[q,s.y1,s.head]],{near,every:.24})}
}
function bentwood(b,x,y,z,a){
 const v=b.at(x,y,z,a);v.round('oak',WALNUT,0,.43,0,.19,.04,.2,16)
 for(const [p,q] of [[-.14,.13],[.14,.13]])v.beam('oak',WALNUT,[p,.44,q],[p*1.15,0,q*1.25],.032)
 for(const f of sides)v.tube('oak',WALNUT,[[f*.16,0,-.19],[f*.145,.44,-.15],[f*.15,.75,-.19],[f*.1,.93,-.22],[0,.98,-.225]],.017,6)
 v.tube('oak',WALNUT,[[-.09,.45,-.15],[-.08,.72,-.19],[0,.82,-.205],[.08,.72,-.19],[.09,.45,-.15]],.012,5)
}
function lifeboat(b,x,y,z,near){
 const v=b.at(x,y,z),n=16,L=2.45,f0=Math.sign(x)
 for(const f of sides)for(let j=0;j<5;j++)band(v,'white',n,(i,e)=>{const t=i/n*2-1,w=.82*sqrt(max(0,1-pow(abs(t),2.4)))+.02,a=(j+e)/5*PI/2;return [[f*w*sin(a),-.62*cos(a)*(1-.35*t*t)+.24*t*t,t*L],norm([f*sin(a),-cos(a)*.8,t*.5]),t*1.4,a,WHITE,.8+.05*j]})
 for(const f of sides)v.tube('sash',WHITE,Array.from({length:13},(_,i)=>{const t=i/6-1;return [f*(.82*sqrt(max(0,1-pow(abs(t),2.4)))+.04),.02+.24*t*t,t*L]}),.045,6)
 // Buttoned up under her canvas.
 band(v,'canvas',n,(i,e)=>{const t=i/n*2-1;return [[(e?1:-1)*(.82*sqrt(max(0,1-pow(abs(t),2.4)))),.05+.24*t*t,t*L],[0,1,0],e,t*2,0xe8dfc8]});v.beam('canvas',0xe8dfc8,[0,.2,-L*.8],[0,.2,L*.8],.16,.1)
 for(const e of [-1.5,1.5]){v.tube('plain',BLACK,[[f0*.95,-.75,e],[f0*.95,1.05,e],[f0*.75,1.5,e],[f0*.35,1.62,e],[0,1.55,e]],.05,7);v.cord([[.0,1.52,e],[0,.2,e]],.02,0xb9a37a,5);if(near)v.put('block',0,1.05,e,0,.8)}
 for(const e of [-1.2,1.2])v.box('white',WHITE,0,-.86,e,1,.34,.12)
}
// --- Below the water and up to the rail ----------------------------------------
const Z=t=>-23+46*t
function hull(b,near){
 const n=near?64:26,rows=[[-1.35,.36,RED,'clap'],[-.7,.74,RED,'clap'],[.1,.92,RED,'clap'],[.1,.92,BLACK,'white'],[.26,.935,BLACK,'white'],[.26,.935,WHITE,'clap'],[1.0,.985,WHITE,'clap'],['s',1,WHITE,'clap'],['s',1.02,WHITE,'sash'],['t',1.02,WHITE,'sash'],['t',1.01,WHITE,'white'],['r',1.0,WHITE,'white']]
 const at=(t,[y,w])=>{const z=Z(t),s=sheer(z);return [half(z)*w,y==='s'?s-.2:y==='t'?s+.12:y==='r'?s+.62:y,z+(t<.02?-.5*max(0,(y==='r'?s+.6:y==='s'||y==='t'?s:y)/3):0)]}
 for(const f of sides)for(let j=0;j<rows.length-1;j++){
  if(rows[j][0]===rows[j+1][0]&&rows[j][1]===rows[j+1][1])continue
  band(b,rows[j+1][3],n,(i,e)=>{const t=i/n,r=rows[j+e],p=at(t,r),q=at(min(1,t+.02),r),o=at(max(0,t-.02),r),dz=q[2]-o[2],dx=q[0]-o[0];return [[p[0]*f,p[1],p[2]],norm([f*dz,-.22*(1-j/9),-dx]),p[2]/1.8,p[1]/1.8,rows[j+1][2],p[1]<.1?.55:.78+.22*min(1,p[1]/1.6)]})
 }
 // The inside of the bulwark, and a broad rail on top of it all the way round.
 for(const f of sides){
  band(b,'white',n,(i,e)=>{const z=Z(i/n),w=half(z)-.07;return [[f*w,sheer(z)+(e?.62:0),z],[-f,0,0],z/1.8,e*.35,CREAM,.8+.2*e]})
  const top=Array.from({length:n+1},(_,i)=>{const z=Z(i/n);return [f*(half(z)-.03),sheer(z)+.65,z-(i?0:.4)]});moulding(b,'oak',HONEY,top,[f,0,0],[[-.11,-.03],[.09,-.03],[.12,0],[.09,.035],[-.11,.035]])
  if(near)b.tube('gilt',GOLD,Array.from({length:n+1},(_,i)=>{const z=Z(i/n);return [f*(half(z)*1.02+.02),sheer(z)-.24,z-(i?0:.3)]}),.028,6)
 }
 const w=half(23),s=sheer(23)
 for(const [m,c,y0,y1] of [['white',WHITE,.1,s-.2],['sash',WHITE,s-.2,s+.12],['white',WHITE,s+.12,s+.62]])b.face(m,c,[-w*.98,y0,23],[w*.98,y0,23],[w,y1,23],[-w,y1,23],.95,[0,y0/1.8,w,y0/1.8,w,y1/1.8,0,y1/1.8])
 b.box('oak',HONEY,0,s+.62,22.95,w*2+.1,.07,.24)
 b.tube('white',WHITE,[[0,-1.3,-22.6],[0,.6,-23.25],[0,2.2,-23.6],[0,sheer(-23)+.95,-23.9]],t=>.17+.05*t,8)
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
  moulding(b,'sash',WHITE,line.map(p=>[p[0],p[1]-.16,p[2]]),[f,0,0],[[-.06,-.18],[.05,-.16],[.08,-.05],[.08,.07],[.03,.17],[-.06,.17]]);moulding(b,'oak',0x8a6a45,line.map(p=>[p[0]+f*.06,p[1]-.05,p[2]]),[f,0,0],[[-.02,-.07],[.05,-.06],[.07,0],[.05,.06],[-.02,.07]])
  flat(b,'white',SHADE,min(f*4.4,f*guardX),max(f*4.4,f*guardX),a,c,y-.3,-1,.55)
  for(let z=a+.4;z<c;z+=1.25)b.beam('white',WHITE,[f*(guardX-.1),y-.2,z],[f*4.45,.35,z],.13)
  const gap=j?null:[plank.z-plank.w/2,plank.z+plank.w/2],pts=line.map(p=>[p[0]-f*.07,p[1],p[2]])
  if(gap){rail(b,[[f*(guardX-.07),y,c],[f*(guardX-.07),y,gap[1]]],{near});rail(b,[[f*(guardX-.07),y,gap[0]],...pts.slice(1,-1)],{near});for(const z of gap){b.beam('white',WHITE,[f*(guardX-.07),y,z],[f*(guardX-.07),y+2.35,z],.14);b.round('brass',GOLD,f*(guardX-.07),y+2.35,z,.09,.13,.02,12)}b.beam('sash',WHITE,[f*(guardX-.07),y+2.3,gap[0]],[f*(guardX-.07),y+2.3,gap[1]],.09,.22)}
  else rail(b,pts.slice(0,-1),{near})
 }
}
// --- The paddle boxes ------------------------------------------------------------
function box(b,f,near){
 const {x0,x1,y,z,box:R}=wheel,n=near?36:16,arc=i=>-.06+(PI+.12)*i/n,at=(i,r,x=x1)=>[f*x,y+r*sin(arc(i)),z-f*r*cos(arc(i))]
 const quad=(m,c,p,q,r,s,k=1)=>b.face(m,c,p,q,r,s,k)
 const hub=.95,ray=2.95,name=3.98
 for(let i=0;i<n;i++){
  const j=floor(i/n*18),dark=j%2
  // A sun coming up over the water: rays with slots between them, so that the
  // wheel can throw off what it picks up.
  quad(dark?'plain':'sash',dark?0x16181a:WHITE,at(i+1,hub),at(i,hub),at(i,ray),at(i+1,ray))
  quad('white',WHITE,at(i+1,ray,x1+.03),at(i,ray,x1+.03),at(i,name,x1+.03),at(i+1,name,x1+.03))
  quad('sash',WHITE,at(i+1,name,x1+.05),at(i,name,x1+.05),at(i,R+.05,x1+.05),at(i+1,R+.05,x1+.05))
  quad('gilt',GOLD,at(i+1,.04,x1+.07),at(i,.04,x1+.07),at(i,hub,x1+.07),at(i+1,hub,x1+.07))
 }
 for(const [r,w,m,c] of [[hub,.05,'gilt',GOLD],[ray,.06,'gilt',GOLD],[name,.05,'gilt',GOLD],[R+.04,.085,'white',WHITE]])b.tube(m,c,Array.from({length:n+1},(_,i)=>at(i,r,x1+.07)),w,6)
 if(near)for(let j=0;j<=18;j++){const a=-.06+(PI+.12)*j/18,p=r=>[f*(x1+.05),y+r*sin(a),z-f*r*cos(a)];b.beam('gilt',GOLD,p(hub),p(ray),.05,.06)}
 // Its back, its rounded top, and the ledge it stands on.
 band(b,'white',n,(i,e)=>{const a=arc(i);return [[f*(e?x1+.12:x0-.12),y+(R+.05)*sin(a),z-f*(R+.05)*cos(a)],[0,sin(a),-f*cos(a)],e*1.3,a*R/1.8,0xf1ede2,.95]})
 if(near)for(let j=1;j<18;j+=2){const a=PI*j/18,c=[y+(R+.075)*sin(a),z-f*(R+.075)*cos(a)];b.beam('sash',WHITE,[f*(x0-.12),...c],[f*(x1+.12),...c],.07,.05)}
 for(let i=0;i<n;i++){quad('white',WHITE,at(i,.05,x0-.1),at(i+1,.05,x0-.1),at(i+1,R,x0-.1),at(i,R,x0-.1),.9);quad('white',WHITE,at(i,R,x0-.1),at(i+1,R,x0-.1),at(i+1,.05,x0-.1),at(i,.05,x0-.1),.9)}
 if(near)for(let j=1;j<9;j++){const a=PI*j/9;b.beam('white',0xe3ded0,[f*(x0-.13),y+.1*sin(a),z-f*.1*cos(a)],[f*(x0-.13),y+R*sin(a),z-f*R*cos(a)],.05,.09)}
 b.box('white',WHITE,f*(x0+x1)/2,Y0-.5,z-R-.05,x1-x0+.2,.7,.14);b.box('white',WHITE,f*(x0+x1)/2,Y0-.5,z+R+.05,x1-x0+.2,.7,.14)
 b.box('sash',WHITE,f*(x1+.02),Y0-.42,z,.16,.4,2*R+.3);b.box('gilt',GOLD,f*(x1+.1),Y0-.26,z,.03,.05,2*R+.2)
 // Along the top, a walk for whoever oils it.
 if(near){lathe(b,'gilt',GOLD,f*(x0+x1)/2,y+R+.05,z,[[.3,0],[.34,.06],[.16,.16],[.1,.34],[.2,.5],[.22,.62],[.12,.78],[.02,.95]],16)}
}
export function nameplate(name,colour){
 const c=document.createElement('canvas');c.width=1024;c.height=96;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const draw=()=>{g.clearRect(0,0,1024,96);g.font='900 78px Cinzel, Georgia, serif';g.textAlign='center';g.textBaseline='middle';const s=name.toUpperCase().split('').join('\u200a\u200a');g.fillStyle='rgba(40,20,10,.55)';g.fillText(s,515,54,1000);g.fillStyle='#'+new T.Color(colour).multiplyScalar(.8).getHexString();g.fillText(s,512,50,1000);t.needsUpdate=true}
 draw();document.fonts?.load?.('900 78px Cinzel').then(draw,()=>{})
 return new T.MeshStandardMaterial({name:'Steamer · name',map:t,alphaTest:.4,roughness:.5,metalness:0,polygonOffset:true,polygonOffsetFactor:-2})
}
// Her name, round the curve of either paddle box and straight across the stern.
export function lettering(){
 const p=[],u=[],n=[],idx=[],{x1,y,z}=wheel,put=(q,m)=>{const s=p.length/3;q.forEach(([v,t])=>{p.push(...v);n.push(...m);u.push(...t)});return s}
 for(const f of sides){const from=.24*PI,to=.76*PI,k=24;let last=null;for(let i=0;i<=k;i++){const a=from+(to-from)*i/k,v=r=>[f*(x1+.05),y+r*sin(a),z+f*r*cos(a)*1],s=put([[v(3.06),[i/k,0]],[v(3.88),[i/k,1]]],[f,0,0]);if(last!==null)idx.push(last,s,s+1,last,s+1,last+1);last=s}}
 const w=2.5,s=put([[[-w,sheer(23)-.13,23.06],[0,0]],[[w,sheer(23)-.13,23.06],[1,0]],[[w,sheer(23)+.5,23.06],[1,1]],[[-w,sheer(23)+.5,23.06],[0,1]]],[0,0,1]);idx.push(s,s+1,s+2,s,s+2,s+3)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);return g
}
export function paddle(near=true){
 const b=new Mason(),{x0,x1,r:R}=wheel,n=near?16:10
 for(const f of sides){
  for(const x of near?[x0+.25,(x0+x1)/2,x1-.3]:[x1-.3]){
   for(let i=0;i<n;i++){const a=i*tau/n,c=(i+1)*tau/n;b.beam('white',RED,[f*x,.3*sin(a),.3*cos(a)],[f*x,R*.97*sin(a),R*.97*cos(a)],.09,.13);for(const r of [R*.45,R*.74,R*.95])b.beam('plain',BLACK,[f*x,r*sin(a),r*cos(a)],[f*x,r*sin(c),r*cos(c)],.06,.1)}
   const k=14;for(let i=0;i<k;i++){const a=i*tau/k,c=(i+1)*tau/k;b.face('brass',GOLD,[f*x+f*.08,0,0],...(f>0?[[f*x+f*.08,.42*sin(c),.42*cos(c)],[f*x+f*.08,.42*sin(a),.42*cos(a)]]:[[f*x+f*.08,.42*sin(a),.42*cos(a)],[f*x+f*.08,.42*sin(c),.42*cos(c)]]))}
  }
  for(let i=0;i<n;i++){const a=i*tau/n,v=[R*.78*sin(a),R*.78*cos(a)],w=[R*sin(a),R*cos(a)];b.beam('white',0xb7543a,[f*(x0+x1)/2,v[0],v[1]],[f*(x0+x1)/2,w[0],w[1]],x1-x0-.35,.09)}
 }
 b.beam('plain',BLACK,[-x1+.1,0,0],[x1-.1,0,0],.36);return b
}
// Folding and unfolding up over the roof, where the passengers can watch it think.
export const BEAM={y:Y2+3.75,z:2.4,arm:2.4}
export function walkingBeam(){
 const b=new Mason(),p=[[0,0,-BEAM.arm],[0,.86,0],[0,0,BEAM.arm],[0,-.86,0]]
 for(let i=0;i<4;i++){const a=p[i],c=p[(i+1)%4];for(const x of [-.16,.16])b.beam('plain',0x2d3034,[x,a[1],a[2]],[x,c[1],c[2]],.09,.26);b.beam('gilt',GOLD,[0,a[1]*1.02,a[2]*1.01],[0,c[1]*1.02,c[2]*1.01],.2,.05)}
 b.beam('plain',0x2d3034,p[1],p[3],.24);for(const z of [-1.2,1.2])b.beam('plain',0x2d3034,[0,.43,z],[0,-.43,z],.2);b.beam('plain',0x2d3034,p[0],p[2],.2)
 for(const q of [p[0],p[2],[0,0,0]])for(const f of sides)b.beam('brass',GOLD,[f*.18,q[1],q[2]],[f*.32,q[1],q[2]],q[2]?.3:.5)
 return b
}
// Forward it goes down to the crank. Aft it stops in the cylinder, which stands on the roof.
export function rods(long=3.6){const b=new Mason();for(const x of [-.24,.24])b.beam('plain',0x8d9298,[x,0,0],[x,-long,0],.09,.12);b.beam('brass',GOLD,[-.3,0,0],[.3,0,0],.2);return b}
// --- Funnels, wheelhouse, masts --------------------------------------------------
function tops(b,near){
 for(const [x,z] of stacks){
  const n=near?30:14,y=Y2
  lathe(b,'plain',BLACK,x,y,z,[[.86,0],[.86,.3],[.7,.42],[.64,.5],[.62,6.4],[.66,6.45],[.66,6.6],[.74,6.9],[.92,7.35],[.98,7.55],[.92,7.6],[.62,7.4],[.6,7.0]],n)
  for(const [h,t] of [[4.25,1.25]])b.round('sash',WHITE,x,y+h,z,.65,t,.645,n,false,.95)
  for(const h of [4.2,5.5])b.round('gilt',GOLD,x,y+h,z,.67,.08,.67,n,false,1);b.round('gilt',GOLD,x,y+.42,z,.72,.09,.7,n,false,1)
  // A crown of leaves, because she can.
  const k=near?18:9;for(let i=0;i<k;i++){const a=i*tau/k,d=tau/k*.46,at=(e,r,h)=>[x+r*sin(a+e),y+h,z+r*cos(a+e)];for(const s of sides){const q=[at(-d,.99,7.5),at(d,.99,7.5),at(d*.75,1.16,7.86),at(0,1.3,8.12)],q2=[at(-d*.75,1.16,7.86)];s>0?(b.face('gilt',GOLD,q[0],q[1],q[2],q2[0]),b.face('gilt',GOLD,q2[0],q[2],q[3])):(b.face('gilt',GOLD,q2[0],q[2],q[1],q[0]),b.face('gilt',GOLD,q[3],q[2],q2[0]))}}
  for(const [dx,dz] of [[3.0,-1.1],[3.0,4.4]])b.cord([[x*1+Math.sign(x)*(x+Math.sign(x)*dx>0?dx:dx),y+.05,z+dz],[x+Math.sign(x)*.55,y+6.3,z+Math.sign(dz)*.15]],.018,0x4a4640,4)
 }
 b.tube('plain',BLACK,[[stacks[0][0]+.6,Y2+5.0,stacks[0][1]],[stacks[1][0]-.6,Y2+5.0,stacks[1][1]]],.05,8);b.tube('plain',BLACK,[[stacks[0][0]+.6,Y2+6.1,stacks[0][1]],[stacks[1][0]-.6,Y2+6.1,stacks[1][1]]],.05,8)
 // The whistle, polished by whoever is in trouble.
 b.tube('brass',GOLD,[[.0,Y2,-4.55],[0,Y2+3.2,-4.55]],.05,8);lathe(b,'brass',GOLD,0,Y2+3.2,-4.55,[[.06,0],[.13,.03],[.13,.12],[.05,.14],[.05,.19],[.13,.2],[.13,.55],[.1,.62],[.02,.7]],14)
 // Frame of the beam engine.
 for(const f of sides){for(const e of sides)b.beam('white',WHITE,[f*.95,Y2,BEAM.z+e*1.35],[f*.36,BEAM.y+.05,BEAM.z+e*.12],.2,.24);b.beam('white',WHITE,[f*.72,Y2+1.6,BEAM.z-.86],[f*.72,Y2+1.6,BEAM.z+.86],.12,.14);b.box('brass',GOLD,f*.36,BEAM.y-.16,BEAM.z,.2,.34,.46)}
 for(const z of [BEAM.z-BEAM.arm,BEAM.z+BEAM.arm]){b.box('white',WHITE,0,Y2,z,1.1,.42,.9);b.box('plain',BLACK,0,Y2+.425,z,.72,.012,.36)}
 {const z=BEAM.z+BEAM.arm;lathe(b,'white',WHITE,0,Y2+.4,z,[[.47,0],[.47,.1],[.41,.14],[.41,1.62],[.47,1.66],[.47,1.76],[.001,1.77]],28);for(const y of [.62,1.0,1.38])b.round('brass',GOLD,0,Y2+.4+y,z,.42,.05,.42,28,false,1);for(const x of [-.24,.24])b.round('brass',GOLD,x,Y2+2.16,z,.1,.09,.1,14)}
}
function wheelhouse(b,near){
 const {x,z0,z1,door}=house,h=2.5,D=z1-z0,mid=(z0+z1)/2,o={near,inside:0xd9c39a}
 const v=(X,Z,a)=>b.at(X,Y2,Z,a)
 wall(v(0,z0,PI),2*x+.1,h,[-1,0,1].map(i=>[i*1.0,.88,.95,2.15,'open']),o)
 wall(v(0,z1,0),2*x+.1,h,[[0,door*2,0,2.1,near?'gap':'lit'],[-1.02,.62,.95,2.15,'open'],[1.02,.62,.95,2.15,'open']],o)
 for(const f of sides)wall(v(f*x,mid,f*PI/2),D-.1,h,[-.66,.66].map(i=>[i,1.05,.95,2.15,'open']),o)
 // A roof with a bit of a curl to it, and the Line's loon on top.
 const n=near?28:12;b.box('white',WHITE,0,Y2+h,mid,2*x+.7,.1,D+.7);b.box('sash',WHITE,0,Y2+h+.02,mid,2*x+.76,.05,D+.76)
 for(let i=0;i<6;i++){const k=j=>{const t=j/6;return [(x+.38)*(1-t)**1.0+.28*t,Y2+h+.1+.95*pow(t,1.7),(D/2+.38)*(1-t)+.28*t]},[a,y0,c]=k(i),[d,y1,e]=k(i+1);for(let s=0;s<4;s++){const r=b.at(0,0,mid,s*PI/2),[p,q]=s%2?[c,a]:[a,c],[u,w]=s%2?[e,d]:[d,e];r.face('lead',ROOF,[-p,y0,q],[p,y0,q],[u,y1,w],[-u,y1,w],1,[-p,0,p,0,u,.4,-u,.4])}}
 lathe(b,'gilt',GOLD,0,Y2+h+1.02,mid,[[.36,0],[.4,.06],[.2,.14],[.12,.3],[.17,.36],[.02,.42]],14);if(near)b.put('loon',0,Y2+h+1.3,mid,PI,1.35,0xffc864)
 // The bell in front of it.
 for(const f of sides)b.beam('white',WHITE,[f*.34,Y2,z0-.42],[f*.3,Y2+1.0,z0-.42],.08);b.beam('white',WHITE,[-.36,Y2+1,z0-.42],[.36,Y2+1,z0-.42],.09);if(near)b.put('bell',0,Y2+.52,z0-.42,0,1.15)
 for(const f of sides){b.box('white',f<0?0x8c2a20:0x2c7048,f*(x+.24),Y2+1.5,z0+.3,.3,.5,.05);b.round('fire',f<0?0xff3a24:0x38f08a,f*(x+.24),Y2+1.62,z0+.18,.07,.2,.07,10);b.round('brass',brass,f*(x+.24),Y2+1.82,z0+.18,.11,.1,.03,10)}
 if(!near)return
 // The handles either side of the top one are where the captain's hands are: see wheel() in errands.js.
 b.box('oak',WALNUT,0,Y2,z0+.5,.22,helm.y+.09,.16);b.put('binnacle',.95,Y2,z0+.55,0,1)
 for(const [i,x] of [-1.15,-.98].entries()){b.tube('brass',GOLD,[[x,Y2,z0+.3],[x,Y2+1.15+i*.1,z0+.3],[x+.05,Y2+1.28+i*.1,z0+.4]],.03,8);lathe(b.at(x+.05,Y2+1.27+i*.1,z0+.4),'brass',GOLD,0,0,0,[[.03,0],[.08,.08],[.085,.1],[.03,.09]],12)}
 rug(b,'faded',0,Y2+.01,mid+.35,1.5,1.7);b.put('stool',-1.05,Y2,z1-.5,.4,1.15);b.put('scrolls',1.15,Y2+.96,mid+.2,.3,.6);b.box('oak',WALNUT,1.2,Y2,mid+.2,.5,.95,1.0)
 b.lamp(0,Y2+2.42,mid+.2,.8,{glow:2.4})
}
// Where the head of each flag is made fast.
export const ensign={y:sheer(22.6)+5.1,z:23.9},truck={y:13.05,z:-16.86}
function masts(b,near){
 const z=-16.6,y=sheer(z);b.tube('oak',0xb98a52,[[0,y,z],[0,13.2,z-.25]],t=>.2-.11*t,12);for(const h of [y+.02,8.6])b.round('brass',GOLD,0,h,z-(h-y)*.024,.23,.14,.21,14)
 b.lamp(0,11.2,z-.35,1.2,{glow:3.6})
 for(const f of sides)for(const e of [0,1])b.cord([[f*(half(z+1+e*1.2)-.1),sheer(z)+.65,z+1+e*1.2],[f*.06,12.4,z-.2]],.02,0x54493a,5)
 b.cord([[0,sheer(-23)+.95,-23.8],[0,12.7,z-.25]],.022,0x54493a,5);b.cord([[0,12.7,z-.25],[0,Y2+6.4,stacks[0][1]-.4]],.022,0x54493a,5)
 // The staff for her ensign. What flies from it and from the masthead is cloth, and hung in steamships.js.
 b.tube('oak',0x8f5c33,[[0,sheer(22.4)-.04,22.45],[0,ensign.y+.12,ensign.z]],t=>.1-.04*t,10);b.round('gilt',GOLD,0,ensign.y+.12,ensign.z,.11,.18,.03,10)
 if(!near)return
 // Bunting, from the stem to the mast to the funnels, and home.
 const line=(a,c,n,sag)=>{const P=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-sag*4*t*(1-t),a[2]+(c[2]-a[2])*t];b.cord(Array.from({length:13},(_,i)=>P(i/12)),.011,0xcab98f,4);for(let i=0;i<n;i++){const t=(i+.5)/n,p=P(t),e=P(t+.36/n),d=P(t-.36/n),m=[p[0],p[1]-.42,p[2]],c2=[WHITE,0xd98a2c,WHITE,0x7e2f28,WHITE,0x2f5d6a][i%6];b.face('canvas',c2,d,m,e);b.face('canvas',c2,e,m,d)}}
 for(const f of sides)line([f*1.35,Y2+7.2,-5.5],[f*4.4,Y1+3.3,16.8],26,1.1)
 line([0,sheer(-23)+1.4,-23.7],[0,12.6,z-.4],12,.4)
 if(near){b.put('sternlamp',0,sheer(23)+.62,22.9,0,.9);b.effect('halo',0,sheer(23)+1.0,22.9,3)}
}
// --- Decks ----------------------------------------------------------------------
function decks(b,near){
 const under=.16
 for(const [r,m,c,y] of [[prom,'deck',DECK,Y1],[roof,'lead',ROOF,Y2]]){flat(b,m,c,-r.x,r.x,r.z0,r.z1,y);flat(b,'white',WHITE,-r.x,r.x,r.z0,r.z1,y-under,-1,.72);edge(b,-r.x,r.x,r.z0,r.z1,y)}
 // Posts from guard to roof. Where the wheel is, the box holds everything up.
 const zs=[];for(let z=prom.z0+.12;z<prom.z1+.1;z+=2.086)zs.push(z)
 for(const f of sides){
  for(const z of zs)if(abs(z-wheel.z)>4.5)post(b,f*(min(prom.x-.12,half(z)-.16)),z,z<-9?sheer(z):Y0,Y1-.26-(z<-9?sheer(z):Y0),true,near)
  for(let i=0;i<=11;i++){const z=roof.z0+.12+(roof.z1-roof.z0-.24)*i/11;post(b,f*(roof.x-.1),z,Y1,Y2-.26-Y1,true,near)}
  if(near){lace(b,f*(roof.x+.05),roof.z0,roof.z1,Y2-.26,f);for(const [a,c] of [[prom.z0,-4.5],[4.5,prom.z1]])lace(b,f*(prom.x+.05),a,c,Y1-.26,f)}
 }
 const s=stairs,X=prom.x-.08,q=roof.x-.08
 for(const f of sides){rail(b,[[f*X,Y1,prom.z0+.08],[f*X,Y1,prom.z1-.08]],{near});rail(b,[[f*q,Y2,roof.z0+.08],[f*q,Y2,roof.z1-.08]],{near,every:.24})}
 rail(b,[[-X,Y1,prom.z0+.08],[-.68,Y1,prom.z0+.08]],{near});rail(b,[[.68,Y1,prom.z0+.08],[X,Y1,prom.z0+.08]],{near});rail(b,[[-X,Y1,prom.z1-.08],[-.68,Y1,prom.z1-.08]],{near});rail(b,[[.68,Y1,prom.z1-.08],[X,Y1,prom.z1-.08]],{near})
 rail(b,[[-q,Y2,roof.z0+.08],[q,Y2,roof.z0+.08]],{near,every:.24});rail(b,[[-q,Y2,roof.z1-.08],[s[2].x0-.04,Y2,roof.z1-.08]],{near});rail(b,[[s[2].x1+.04,Y2,roof.z1-.08],[q,Y2,roof.z1-.08]],{near,every:.24})
 for(const e of s)steps(b,e,{near})
 for(const f of sides)lifeboat(b,f*3.55,Y2+1.02,6,near)
 // The skylight over the supper tables.
 const [x,a,c]=[.85,6.5,10.7];b.box('white',WHITE,0,Y2,(a+c)/2,2*x,.35,c-a);for(const f of sides){const n=6;for(let i=0;i<n;i++){const z0=a+(c-a)*i/n+.05,z1=a+(c-a)*(i+1)/n-.05,p=[[f*x,Y2+.36,z1],[f*x,Y2+.36,z0],[0,Y2+.86,z0],[0,Y2+.86,z1]];f>0?b.face('lit',0xffd9a0,...p,1,[0,0,.6,0,.6,1,0,1]):b.face('lit',0xffd9a0,p[1],p[0],p[3],p[2],1,[0,0,.6,0,.6,1,0,1])}for(let i=0;i<=n;i++){const z=a+(c-a)*i/n;b.beam('white',WHITE,[f*x,Y2+.36,z],[0,Y2+.88,z],.05)}}
 b.beam('gilt',GOLD,[0,Y2+.9,a],[0,Y2+.9,c],.07);for(const [z,e] of [[a,-1],[c,1]])b.face('white',WHITE,...(e>0?[[-x,Y2+.35,z],[x,Y2+.35,z],[0,Y2+.87,z]]:[[x,Y2+.35,z],[-x,Y2+.35,z],[0,Y2+.87,z]]))
}
function houses(b,near){
 // On the main deck: the purser forward, freight and the engine abaft of him.
 const h=Y1-.16-Y0,{x,z0,z1}=main,D=z1-z0,mid=(z0+z1)/2,o={near,both:false}
 const lit=(from,to,n,w=.8)=>Array.from({length:n},(_,i)=>[from+(to-from)*(i+.5)/n,w,.85,2.2,'lit'])
 const door=(office.door[0]+office.door[1])/2-mid,dw=office.door[1]-office.door[0]
 // Seen from outside, starboard runs aft to forward and port forward to aft.
 wall(b.at(x,Y0,mid,PI/2),D,h,[[-door,dw,0,2.12,near?'gap':'lit'],...lit(-D/2+.6,-door-dw/2-.5,8)],o)
 const clear=(l,...n)=>near?l.map((q,i)=>n.includes(i)?[...q.slice(0,4),'open']:q):l
 wall(b.at(-x,Y0,mid,-PI/2),D,h,clear(lit(-D/2+.6,D/2-.6,11),0),o)
 wall(b.at(0,Y0,z0,PI),2*x,h,clear(lit(-x+.3,x-.3,3),1,2),o);wall(b.at(0,Y0,z1,0),2*x,h,[[0,1.7,0,2.2,'lit'],[-2.2,.8,.85,2.2,'lit'],[2.2,.8,.85,2.2,'lit']],o)
 for(const f of sides)for(const z of [z0,z1])b.box('white',WHITE,f*(x+.01),Y0,z+(z<mid?-.01:.01),.17,h,.17)
 // The saloon, one long room with the lake on both sides.
 const H=Y2-.16-Y1,S=saloon,E=S.z1-S.z0,m=(S.z0+S.z1)/2,n=11,open=Array.from({length:n},(_,i)=>[-E/2+E*(i+.5)/n,1.12,.72,2.2,near?'open':'lit'])
 for(const f of sides)wall(b.at(f*S.x,Y1,m,f*PI/2),E,H,open,{near,both:near,inside:0xe6e0c8})
 for(const [z,a] of [[S.z0,PI],[S.z1,0]])wall(b.at(0,Y1,z,a),2*S.x+.1,H,[[0,S.door*2,0,2.2,near?'gap':'lit'],[-1.9,.95,.72,2.2,near?'open':'lit'],[1.9,.95,.72,2.2,near?'open':'lit']],{near,both:near,inside:0xe6e0c8})
 if(near)for(const f of sides)for(let i=0;i<=n;i++){const z=S.z0+E*i/n;b.box('gilt',GOLD,f*(S.x+.07),Y1+2.3,z,.05,.2,.16)}
}
// --- Indoors ----------------------------------------------------------------------
function inside(b){
 const S=saloon,H=Y2-.16-Y1,E=S.z1-S.z0
 // Carpet, a coffered ceiling and a row of lamps down the middle.
 for(let i=0;i<6;i++)rug(b,'rug',0,Y1+.004,S.z0+1.2+i*3.35+(i>2?.1:0),1.5,3.2)
 for(const x of [-2.2,2.2])for(let i=0;i<4;i++)rug(b,'kilim',x*1.02,Y1+.002,4.2+i*2.05-.3,1.55,2.0)
 for(let i=0;i<=11;i++){const z=S.z0+E*i/11;b.box('white',WHITE,0,Y2-.32,z,2*S.x-.1,.16,.14);b.box('gilt',GOLD,0,Y2-.335,z,2*S.x-.12,.02,.06);for(const f of sides){b.box('white',WHITE,f*(S.x-.1),Y1,z,.1,H-.1,.24);b.box('gilt',GOLD,f*(S.x-.16),Y1+H-.42,z,.03,.22,.2);b.box('gilt',GOLD,f*(S.x-.16),Y1+.78,z,.03,.05,.2)}}
 for(const x of [-1.05,1.05])b.box('white',WHITE,x,Y2-.3,S.z0+E/2,.12,.14,E-.1)
 for(const z of [-7.45,-3.3,3.6,6.3,9.1]){b.put('chandelier',0,Y1+1.98,z,z,.55);b.effect('halo',0,Y1+2.2,z,3.1)}
 // The engine goes up through the middle of everything, behind looking-glass.
 b.box('oak',WALNUT,0,Y1,0,1.7,H,2.7);for(let s=0;s<4;s++){const v=b.at(0,Y1,0,s*PI/2),w=s%2?2.7:1.7,z=(s%2?1.7:2.7)/2;for(let i=0;i<(s%2?3:2);i++){const k=s%2?3:2,u=(i+.5)*w/k-w/2;fielded(v,0x8a5c38,u-w/k*.42,u+w/k*.42,.12,.7,z+.004,.06);v.panel('pane',0xb9c7c4,u,.88,z+.012,w/k*.8,1.3);for(const e of sides)v.box('gilt',GOLD,u+e*w/k*.42,.84,z+.02,.05,1.4,.05);v.box('gilt',GOLD,u,2.2,z+.02,w/k*.9,.06,.06);v.box('gilt',GOLD,u,.82,z+.02,w/k*.9,.06,.06)}}
 for(const [x,z] of stacks){lathe(b,'oak',HONEY,x,Y1,z,[[.66,0],[.66,.12],[.6,.18],[.6,2.4],[.68,2.5],[.68,2.64]],28);b.round('brass',GOLD,x,Y1+.98,z,.63,.05,.63,28,false,1);for(let i=0;i<12;i++){const a=i*tau/12;b.box('gilt',GOLD,x+.61*sin(a),Y1+.2,z+.61*cos(a),.03,2.2,.03)}}
 // Supper.
 for(const [x,a,c] of tables){
  const m=(a+c)/2,D=c-a;b.box('white',0xfffaf0,x,Y1+.7,m,.86,.05,D+.06);for(const f of sides){b.at(x+f*.43,Y1+.44,m,f*PI/2).panel('white',0xf3ecdf,0,0,.002,D+.06,.27);b.at(x,Y1+.44,m+f*(D/2+.03),f>0?0:PI).panel('white',0xf3ecdf,0,0,0,.86,.27)}
  for(const z of [a+.4,m,c-.4])b.round('oak',WALNUT,x,Y1,z,.24,.7,.06,14)
  const n=8;for(let i=0;i<n;i++){const z=a+(i+.5)*D/n;for(const f of sides){lathe(b,'white',0xfdfbf4,x+f*.25,Y1+.752,z,[[.07,0],[.125,.014],[.13,.018],[.085,.01],[.001,.008]],16);b.round('sash',WHITE,x+f*.25,Y1+.764,z,.118,.002,.118,16,false);b.put(i%3?'goblet':'chalice',x+f*.1,Y1+.75,z+.22,i,.85);if((i*7+f)%5)bentwood(b,x+f*.62,Y1,z+.03*sin(i*5),f>0?-PI/2:PI/2)}}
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
 const lined=(m,w)=>{sheet(m,'white',paper,0,.95,.0,w,h-.95,.95);for(let i=0,n=round(w/.21);i<n;i+=2)m.panel('white',0xa99c70,(i+.5)*w/n-w/2,.97,.004,w/n,h-1.0);m.box('oak',HONEY,0,h-.1,.03,w,.1,.08);const n=round(w/.8);m.panel('oak',WALNUT,0,0,0,w,.95);for(let i=0;i<n;i++)fielded(m,0x8a5c38,(i+.5)*w/n-w/2-.32,(i+.5)*w/n-w/2+.32,.14,.8,.004,.06);m.box('oak',HONEY,0,.93,.02,w,.05,.06)}
 // The same paper round a window: a low panel, the frame, and paper over it.
 const pierced=(m,w,holes)=>{
  let a=-w/2;const o=.8,fill=(p,q)=>{if(q-p>.02)lined(m.at((p+q)/2,0,0),q-p)}
  for(const u of [...holes].sort((p,q)=>p-q)){
   fill(a,u-o/2);a=u+o/2;const k=m.at(u,0,0)
   k.panel('oak',WALNUT,0,0,0,o,.8);fielded(k,0x8a5c38,-.32,.32,.12,.68,.004,.06);sheet(k,'white',paper,0,2.2,0,o,h-2.2,.95);k.box('oak',HONEY,0,h-.1,.03,o,.1,.08)
   for(const f of sides)k.box('oak',WALNUT,f*(o/2+.03),.8,0,.09,1.46,.1);k.box('oak',WALNUT,0,2.2,0,o+.2,.09,.12);k.box('oak',HONEY,0,.79,.04,o+.22,.05,.2)
  }
  fill(a,w/2)
 }
 pierced(v(0,z0+.06,0),2*x-.1,views.fore.map(m=>-m));lined(v(0,z1,PI),2*x-.1);pierced(v(-x+.07,(z0+z1)/2,PI/2),D,views.port.map(z=>(z0+z1)/2-z))
 {const m=v(x-.07,(z0+z1)/2,-PI/2),a=dm;for(const [l,r] of [[-D/2,a-dw/2],[a+dw/2,D/2]]){const s=m.at((l+r)/2,0,0);lined(s,r-l)}sheet(m,'white',paper,a,2.12,0,dw,h-2.12,.95)}
 for(const e of [office.door[0],office.door[1]])b.box('oak',WALNUT,x,Y0,e,.24,2.14,.08);b.box('oak',WALNUT,x,Y0+2.12,(office.door[0]+office.door[1])/2,.24,.09,dw+.1)
 rug(b,'kilim',.4,Y0+.006,-7.6,2.0,3.0)
 // His desk, his ledgers and the box nobody is supposed to look at.
 b.put('desk',-1.2,Y0,-7.65,PI/2,1.12);b.put('books',-1.2,Y0+.9,-7.25,.4,.9);b.put('candelabra',-1.35,Y0+.9,-8.0,0,.7);b.effect('wick',-1.35,Y0+1.2,-8.0,.03,.07);b.put('scrolls',2.4,Y0,-5.75,.5,1);b.put('bookshelf',2.0,Y0,-9.7,0,.92);b.put('chair',-2.15,Y0,-7.65,PI/2,.62);b.put('chest',.4,Y0,-5.75,PI,.9)
 picture(b.at(0,Y0,z1-.01,PI),'pilot',.2,1.75,.02,.95,.7);picture(b.at(0,Y0,z1-.01,PI),'chart',2.4,1.85,.02,.9,.8)
 b.lamp(.2,Y0+2.42,-7.6,.85,{glow:2.8})
}
// The strongbox. Its door is a thing of its own, since it may be opened.
export function strongbox(){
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
 for(const [n,x,z,a,s,h=0] of [['barrel',-2.05,-14.0,0,1],['barrel',-1.65,-13.1,1,1],['crate',-2.0,-12.5,PI/2,1],['crate',2.0,-13.9,.1,1.1],['crate',1.95,-13.1,0,1.05],['case',1.95,-13.5,.2,1,.55],['sack',2.45,-12.9,1,1],['barrel',2.0,17.8,1,1],['barrel',2.75,17.75,2,1],['barrel',2.4,18.45,3,1],['crate',-2.3,18.0,PI/2,1.1],['crate',-2.6,18.7,PI/2,1],['case',-2.35,18.3,.4,1,.58],['grain',-2.05,18.85,.4,1],['hay',5.9,7.1,.2,1],['hay',5.9,8.4,1.4,1],['hay',5.95,7.75,.7,.95,.55],['barrel',-5.6,7.2,0,1],['barrel',-6.35,7.35,2,1],['barrel',-6.0,8.05,1,1],['trap',-5.75,8.95,1,1],['fishbasket',-6.4,8.9,.4,1]])b.put(n,x,(abs(x)>4.6?Y0:y(z))+h,z,a,s)
 for(const x of [-3.55,3.55])b.put('bench',x,Y1,-11.95,0,1.25)
 for(const f of sides)for(const z of [-6.6,-2.8,1.1,4.6,8.2])b.put('bench',f*(saloon.x+.42),Y1,z,f*PI/2,1.0)
  for(const [x,z] of [[-4.35,12.5],[4.35,13.2],[4.35,16.6],[-4.35,16.7]])b.put('planter',x,Y1,z,z,1.5)
 for(const z of [9.4,11.6])for(const f of sides)b.put('bench',f*3.6,Y2,z+.2,f*PI/2,.95)
}
// Lamps along both decks, and coloured ones over the dancing.
const lamps=[];for(const f of sides){for(const z of [-9.2,-5.4,5.4,9.6,13.6])lamps.push([f*4.2,Y1-.32,z,.8]);for(const z of [-9.4,-3.4,2.6,8.6,12.2])lamps.push([f*4.1,Y2-.32,z,.8])}
lamps.push([0,Y1-.3,-11.6,.9],[0,Y1-.3,16.5,.9],[0,Y2-.32,-10,.9])
// What throws light on her decks, for whoever adds it up: x y z, how much, and the room it is shut in.
export const glows=[...lamps.map(([x,y,z,s])=>[x,y-.1,z,13*s,'']),...[-7.45,-3.3,3.6,6.3,9.1].map(z=>[0,Y1+2.1,z,17,'saloon']),[.2,Y0+2.3,-7.6,19,'office'],[-1.35,Y0+1.3,-8,5,'office'],[0,Y2+2.3,(house.z0+house.z1)/2,9,'house']]
function festoon(b){
 const dyes=[0xffb54a,0xff6a3a,0xffd98a,0x9fd08a]
 // Paper, pleated on hoops: brightest where the candle is, dark at every hoop.
 const paper=(c,x,y,z)=>{const n=9,R=h=>.05+.092*sqrt(max(0,1-pow((h-.5)/.52,2))),Y=h=>.02+.25*h;for(let j=0;j<n;j++){const h=j/n,m=(j+.5)/n,e=(j+1)/n,w=.2+.3*Math.exp(-pow((m-.42)/.3,2));lathe(b,'fire',c,x,y,z,[[R(h)*.955,Y(h)],[R(m),Y(m)]],18,w);lathe(b,'fire',c,x,y,z,[[R(m),Y(m)],[R(e)*.955,Y(e)]],18,w*.62)}
  for(const [r,q] of [[.056,0],[.056,.262]])b.round('sash',0x1b1512,x,y+q,z,r,.024,r,12);b.cord([[x,y+.28,z],[x,y+.34,z]],.005,0x1b1512,4)}
 const line=(a,c,n,sag)=>{const P=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-sag*4*t*(1-t),a[2]+(c[2]-a[2])*t];b.cord(Array.from({length:9},(_,i)=>P(i/8)),.01,0x3a332a,4);for(let i=0;i<n;i++){const p=P((i+.5)/n);paper(dyes[i%4],p[0],p[1]-.31,p[2]);if(i%2)b.effect('halo',p[0],p[1]-.17,p[2],1.7)}}
 for(const f of sides)b.tube('white',WHITE,[[f*4.55,Y1,16.8],[f*4.55,Y1+3.3,16.8]],.05,8)
 for(const [a,c] of [[[-4.5,Y2-.1,12.7],[4.55,Y1+3.25,16.8]],[[4.5,Y2-.1,12.7],[-4.55,Y1+3.25,16.8]],[[-4.55,Y1+3.25,16.8],[4.55,Y1+3.25,16.8]],[[-4.5,Y2-.1,12.7],[-4.55,Y1+3.25,16.8]],[[4.5,Y2-.1,12.7],[4.55,Y1+3.25,16.8]]])line(a,c,7,.35)
 // Where the band sits.
 b.box('deck',DECK,2.4,Y1,15.75,2.4,.16,1.7);b.box('sash',WHITE,2.4,Y1+.02,14.88,2.42,.1,.03)
}
export function gangplank(){
 const b=new Mason(),L=3.2;b.box('deck',DECK,0,-.06,L/2,1.35,.07,L);for(let i=1;i<8;i++)b.box('oak',HONEY,0,.01,i*L/8,1.25,.025,.05)
 // The posts and the rope are only put up once she is down on the pier.
 const r=new Mason();for(const f of sides){b.beam('sash',WHITE,[f*.7,-.02,0],[f*.7,-.02,L],.07,.16);for(const z of [.15,L/2,L-.15])r.beam('white',WHITE,[f*.68,0,z],[f*.68,.95,z],.06);r.cord([[f*.68,.92,.15],[f*.68,.8,L*.32],[f*.68,.92,L/2],[f*.68,.8,L*.7],[f*.68,.92,L-.15]],.018,0xd9c79c,5)}
 return {b,r}
}
// The same ship at three distances: a shape on the lake, a ship, and a place.
let kit=null
export function steamship(){
 if(kit)return kit
 // At >=190m clapboard seams fade out and minor finishes match their base shaders.
 const farAlias={clap:'white',canvas:'white',deck:'oak',lead:'plain',hemp:'plain',gilt:'brass'}
 const farBatches=new Proxy({},{get:(t,k)=>t[farAlias[k]||k],set:(t,k,v)=>{t[farAlias[k]||k]=v;return true}})
 const near=new Mason(),far=new Mason(farBatches),rooms=new Mason()
 for(const [b,n] of [[near,true],[far,false]]){hull(b,n);guard(b,n);for(const f of sides)box(b,f,n);decks(b,n);houses(b,n);tops(b,n);wheelhouse(b,n);masts(b,n)}
 for(const [x,y,z,s] of lamps)near.lamp(x,y,z,s,{glow:2.6})
 lading(near);festoon(near);officeRoom(rooms);inside(rooms)
 const geometry=b=>Object.fromEntries(Object.entries(b.batches).map(([k,v])=>[k,v.geometry()])),pack=b=>({parts:geometry(b),goods:b.goods,fires:Object.entries(b.fx).flatMap(([k,l])=>l.map(q=>[k,...q]))})
 const box_=strongbox(),way=gangplank()
 return kit={near:pack(near),far:pack(far),rooms:pack(rooms),wheel:pack(paddle()),wheelFar:pack(paddle(false)),beam:pack(walkingBeam()),rod:pack(rods()),piston:pack(rods(2.7)),plank:pack(way.b),rails:pack(way.r),blinds:pack(blinds()),box:pack(box_.b),lid:pack(box_.d),loot:pack(box_.loot),letters:lettering()}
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
