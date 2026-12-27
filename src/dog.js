import * as T from 'three'
import book from './wildCast.js'
import {beast,another,makeBeast,manners} from './beasts.js'
// A dog. Somewhere back along the line there was a wolf, and it is still in
// there: the same bones and the same fur, with a shorter nose, ears that have
// given up, a tail that never has, and a coat of its own.
const {sin,cos,min,max,hypot,abs,exp,PI}=Math
const soft=(v,a,b)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
manners.dog=manners.cur={walk:1.25,run:6.2,swing:.52,roll:.03,heavy:.25}
book.dog=book.cur=book.wolf
// The wolf was caught looking over its shoulder, so the head is set straight
// first. Then the nose comes back, the ruff goes down, and the ears fold over.
const turned=.4636
function breed(src,flop){
 const g=new T.BufferGeometry();for(const [k,a] of Object.entries(src.attributes))g.setAttribute(k,a);g.setIndex(src.index)
 const from=src.attributes.position,was=src.attributes.normal,n=from.count,p=new Float32Array(n*3),N=new Float32Array(n*3),folded=new Float32Array(n)
 for(let i=0;i<n;i++){
  let x=from.getX(i),y=from.getY(i),z=from.getZ(i)
  const w=soft(-z,.26,.42)*soft(y,.58,.7),f=turned*w,c=cos(f),q=sin(f),Z=z+.36,X=x;x=X*c-Z*q-.0246*w;z=X*q+Z*c-.36
  const nx=was.getX(i),nz=was.getZ(i);N[i*3]=nx*c-nz*q;N[i*3+1]=was.getY(i);N[i*3+2]=nx*q+nz*c
  const head=soft(-z,.4,.48)*soft(y,.62,.7),s=Math.sign(x)||1
  // Less of a mane.
  const ruff=soft(-z,.12,.24)*(1-soft(-z,.38,.46))*soft(y,.4,.6);x*=1-.17*ruff;if(y<.62)y+=.05*ruff*soft(.62-y,0,.16)
  const muzzle=soft(-z,.55,.65)*head;z+=.034*muzzle;x*=1+.16*muzzle
  const ear=soft(abs(x),.036,.056)*soft(y,.876,.9)*soft(-z,.41,.445)
  if(ear>0){
   const t=max(0,min(1,(y-.882)/.066));folded[i]=ear
   if(flop){x+=s*ear*(.05*soft(t,0,.42)+.012*t);y=y*(1-ear)+ear*(.893+.008*sin(PI*min(1,t*2))-.108*soft(t,.24,1));z-=.022*ear*t}
   else{y+=.02*ear*t;x+=s*.006*ear*t}
  }
  // And less of a brush behind.
  const tail=soft(z,.44,.5)*soft(.64-y,0,.06);if(tail>0){const k=(.62-y)/.4;y+=.1*k*tail;x=(x+.05*k)*(1-.34*tail)-.05*k;z-=.02*k*tail}
  p[i*3]=x;p[i*3+1]=y;p[i*3+2]=z
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));g.boundingSphere=src.boundingSphere
 // Folded ears have turned over, and the light has to know.
 const fresh=new T.BufferGeometry();fresh.setAttribute('position',g.attributes.position);fresh.setIndex(src.index);fresh.computeVertexNormals()
 for(let i=0;i<n;i++)if(folded[i]&&flop)for(let j=0;j<3;j++)N[i*3+j]=N[i*3+j]*(1-folded[i])+fresh.attributes.normal.array[i*3+j]*folded[i]
 g.setAttribute('normal',new T.BufferAttribute(N,3))
 return g
}
// How thick the neck is where a collar goes: middle, half the width, half the depth.
const slope=.62,site=[0,.668,-.3]
function measure(g){
 const p=g.attributes.position,c=cos(slope),s=sin(slope);let w=0,lo=1,hi=-1
 for(let i=0;i<p.count;i++){const y=p.getY(i)-site[1],z=p.getZ(i)-site[2],along=y*s-z*c,up=y*c+z*s;if(abs(along)>.014||abs(up)>.2||p.getY(i)<.5)continue;w=max(w,abs(p.getX(i)));lo=min(lo,up);hi=max(hi,up)}
 return {w,mid:(lo+hi)/2,r:(hi-lo)/2}
}
const bred=new Map()
function kennel(flop){
 const kind=flop?'dog':'cur';let p=bred.get(kind);if(p)return p
 const wolf=beast('wolf');p={ready:false,waiting:[],levels:wolf.levels,material:wolf.material};bred.set(kind,p)
 const make=()=>{p.levels=wolf.levels.map(g=>breed(g,flop));p.neck=measure(p.levels[0]);p.ready=true;for(const f of p.waiting.splice(0))f()};if(wolf.ready)make();else wolf.waiting.push(make)
 return p
}
// A coat: the main colour, the white of it and where that is, and a third for the points.
function coat(c){
 const m=another(beast('wolf')),u={cA:{value:new T.Color(c.coat)},cB:{value:new T.Color(c.white??0xf0e9dc)},cC:{value:new T.Color(c.points??c.coat)},cK:{value:new T.Vector4(c.chest??.6,c.socks??.6,c.patch??0,c.seed??1)},cF:{value:new T.Vector3(c.face??.5,c.tip??1,c.saddle??0)}}
 m.name='Dog · '+c.name;m.map=beast('wolf').material.map;m.normalMap=beast('wolf').material.normalMap
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u)
  s.vertexShader='varying vec3 vDog;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDog=position;')
  s.fragmentShader='varying vec3 vDog;uniform vec3 cA,cB,cC,cF;uniform vec4 cK;\nfloat dogN(vec3 p){return sin(p.x*17.+cK.w*3.1+sin(p.z*9.+cK.w))*sin(p.z*13.+cK.w*1.7+sin(p.y*11.))*.5+sin(p.y*15.+p.z*7.+cK.w*5.)*.25;}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {vec3 q=vDog;float lum=dot(diffuseColor.rgb,vec3(.3,.55,.15)),fur=pow(clamp(lum/.16,.02,4.),.5),wob=dogN(q)*.045,headed=smoothstep(.40,.48,-q.z)*smoothstep(.62,.7,q.y);
    float low=1.-smoothstep(.40,.52,q.y+wob),chest=smoothstep(.10,.24,-q.z+wob)*(1.-smoothstep(.60,.72,q.y+wob*2.-.35*max(0.,-q.z-.3)))*(1.-smoothstep(.055,.115,abs(q.x)+wob));
    float sock=1.-smoothstep(.10+.16*cK.y,.13+.18*cK.y,q.y+wob),blaze=headed*max((1.-smoothstep(.010,.024,abs(q.x)+wob*.3))*smoothstep(.70,.76,q.y),smoothstep(.552,.59,-q.z)*(1.-smoothstep(.80,.83,q.y)));
    float tip=smoothstep(.55,.62,q.z)*(1.-smoothstep(.36,.46,q.y))*step(.42,q.z);
    float white=max(max(chest*cK.x,sock*step(.05,cK.y)),max(blaze*cF.x,tip*cF.y));white=max(white,smoothstep(1.-cK.z,1.06-cK.z,.5+dogN(q*1.35+cK.w)*.9)*step(.01,cK.z));white=clamp(white,0.,1.);
    float ear=smoothstep(.066,.08,abs(q.x))*headed*smoothstep(.79,.82,q.y),saddle=max(cF.z*smoothstep(.52,.60,q.y+wob)*(1.-headed*.75),ear*.85);white*=1.-ear;
    vec3 tone=mix(mix(cA,cC*mix(1.,.72,ear),clamp(saddle,0.,1.)),cB,white);
    // Hair, lying back along the body.
    float hair=sin(q.z*46.+sin(q.x*170.+q.y*150.)*1.6+sin((q.x-q.y)*310.)*1.1);
    // Keep the lie of the fur, and the wet black of the nose and eyes.
    float dark=smoothstep(.028,.012,lum)*headed*smoothstep(.46,.52,-q.z);
    diffuseColor.rgb=mix(tone*mix(.46,1.24,smoothstep(.35,1.5,fur))*(1.+.07*hair*(1.-headed)),vec3(.012,.010,.010),dark);
   }`)
 }
 m.customProgramCacheKey=()=>'dog'
 return m
}
const leather=new T.MeshStandardMaterial({name:'Dog · collar',roughness:.7}),brass=new T.MeshStandardMaterial({name:'Dog · tag',color:0xc79a45,roughness:.35,metalness:.8}),dyes=new Map()
const ball=new T.SphereGeometry(1,14,10),wet=new T.MeshStandardMaterial({name:'Dog · eye',color:0x1c0e06,roughness:.08,metalness:0})
const strap=c=>{let m=dyes.get(c);if(!m){m=leather.clone();m.color.set(c);dyes.set(c,m)}return m}
export function makeDog(c){
 const flop=c.ears!=='up',p=kennel(flop),b=makeBeast('wolf',{scale:(c.size||1)*.74,seed:c.seed||0}),{bones,mesh,group}=b,material=coat(c)
 mesh.material=material;group.name='Dog · '+c.name;b.way=manners.dog
 const ring=new T.Mesh(new T.TorusGeometry(1,.062,7,30),strap(c.collar??0x9a2f26)),tag=new T.Mesh(new T.CylinderGeometry(.018,.018,.004,12),brass),band=new T.Group(),J=book.wolf.joints
 band.position.set(0,site[1]-J.neck[2],site[2]-J.neck[3]);band.rotation.x=slope-PI/2+PI/2;ring.castShadow=true;band.add(ring,tag);bones.neck.add(band)
 const fit=()=>{const {w,mid,r}=p.neck;ring.position.y=mid;ring.scale.set(w*.95,r*.95,.2);tag.position.set(0,mid-r-.012,-.014)};if(p.ready)fit();else p.waiting.push(fit)
 const eyes=[1,-1].map(f=>{const m=new T.Mesh(ball,wet);m.position.set(f*.0385,.8185-J.head[2],-.5465-J.head[3]);m.scale.setScalar(.0118);bones.head.add(m);return m})
 const mood={sit:0,lie:0,joy:0,lean:0,bow:0},ease=(k,to,r,dt)=>mood[k]+=((to||0)-mood[k])*(1-exp(-dt*r)),update=b.update
 let wag=0
 const lean_=()=>max(mood.lean,mood.lie*(mood.doze||0)),blink=t=>((t+(c.seed||0)*3.7)%4.3)<.13?1:0
 return {group,bones,mesh,mood,
  dispose(){material.dispose();b.dispose()},
  // want: sit, lie, joy (0..1), lean (into a hand), graze, look, up
  update(t,dt,speed=0,want={},d=0){
   update(t,dt,speed,{graze:want.graze,look:want.look,up:want.up},d)
   mesh.geometry=p.levels[d<9?0:d<34?1:2];mesh.visible=p.ready&&beast('wolf').ready;band.visible=mesh.visible&&d<40;for(const e of eyes){e.visible=mesh.visible&&d<18;e.scale.y=.0118*(1-.85*max(lean_(),blink(t)))}
   ease('sit',want.sit,4,dt);ease('lie',want.lie,2.6,dt);ease('joy',want.joy,3.4,dt);ease('lean',want.lean,4,dt);ease('bow',want.bow,6,dt)
   const {sit,lie,joy,lean}=mood,down=max(sit*(1-lie),0),flat=lie,B=bones,reach=.646
   // Over the back while there is anything to be pleased about.
   wag+=dt*(3.2+joy*12)
   const up=(1-flat)*(.62+.38*joy)*(1-.25*down),swing=(.12+.46*joy)*sin(wag)*(1-.5*flat)
   B.tail0.rotation.set(-1.95*up-.35*flat*0,swing*(1-up*.3),swing*.9*up,'YXZ');B.tail1.rotation.set(-.55*up,swing*.7,swing*.5*up)
   B.hips.rotation.y+=.05*sin(wag)*joy*(1-flat);B.hips.rotation.z+=.035*sin(wag)*joy*(1-flat)
   if(down>.01){
    B.hips.position.y-=.335*down;B.hips.position.z+=.02*down;B.hips.rotation.x+=.70*down;B.chest.rotation.x+=.05*down
    for(const s of [1,-1]){
     B['bu'+s].rotation.x+=.86*down;B['bu'+s].rotation.z+=s*.16*down;B['bl'+s].rotation.x-=1.12*down;B['bf'+s].rotation.x+=1.02*down*.4
     B['fu'+s].rotation.x-=.62*down;B['fl'+s].rotation.x-=.1*down;B['ff'+s].rotation.x-=.02*down
    }
    B.neck.rotation.x-=.36*down;B.head.rotation.x-=.24*down
   }
   if(flat>.01){
    B.hips.position.y-=.405*flat
    for(const s of [1,-1]){
     B['bu'+s].rotation.x+=1.15*flat;B['bu'+s].rotation.z+=s*.34*flat;B['bl'+s].rotation.x-=1.75*flat;B['bf'+s].rotation.x+=1.9*flat
     B['fu'+s].rotation.x+=1.5*flat;B['fl'+s].rotation.x+=.13*flat;B['ff'+s].rotation.x-=.02*flat
    }
    B.neck.rotation.x-=.6*flat;B.head.rotation.x+=.5*flat
   }
   if(mood.bow>.01){const k=mood.bow;B.hips.rotation.x-=.42*k;B.hips.position.y-=.02*k;for(const s of [1,-1]){B['fu'+s].rotation.x+=.95*k;B['fl'+s].rotation.x-=.35*k;B['bu'+s].rotation.x+=.42*k}B.neck.rotation.x+=.5*k}
   if(lean>.01){B.head.rotation.z+=(.24+.05*sin(t*3.1))*lean;B.head.rotation.x+=.12*lean;B.neck.rotation.z+=.1*lean}
   if(joy>.3)B.head.rotation.x+=.02*sin(t*11)*joy
  }
 }
}
