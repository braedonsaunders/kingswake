// A narrow doorstep on the through street. Where the survey found a
// second house behind it the same walk opens into a working court.
import {streetRandom} from '../../../shared/streets.js'
import {plant,crown,winterSprigs} from '../../portsGreens.js'
import {washing,woodpile,bed} from '../../portsYards.js'
import {boundary} from '../../peoples/fittings.js'
import {sides} from '../../portsMason.js'
import {log} from '../../backwoods.js'
import {dice} from './profile.js'

const {min,max,PI,ceil}=Math
const vegetables=['cabbage','carrots','herbs','pumpkin']
function row(m,g,x,w,z,rng,what){
 const n=ceil(w/1.1)
 for(let i=0;i<n;i++){
  const a=x+w*(i/n-.5),b=a+w/n
  bed(m,a,g(a,z),b,g(b,z),z,rng()*31|0,i===0,i===n-1)
 }
 for(let u=x-w/2+.36;u<x+w/2-.21;u+=.54+.12*rng()){
  const v=z+.1*rng()-.05
  const turn=rng()*6.28,size=.71+.29*rng()
  if(m.style.winter)m.beam('oak',0x8f754c,[u,g(u,v)+.08,v],[u+.07,g(u,v)+.26*size,v],.025)
  else m.put(what,u,g(u,v)+.108,v,turn,size)
  plant(m,10,u+.08,g(u,v)+.096,v,.31,.41,rng()*6)
 }
}

function linen(m,g,x,w,z,wood,rng){
 const low=g(x-w/2,z),high=g(x+w/2,z)
 const line=t=>[x+w*(t-.5),low+t*(high-low)+2.09-.65*t*(1-t),z]
 for(const t of [0,1]){
  const [u,y]=line(t)
  m.box('oak',wood,u,y-2.32,z,.096,2.5,.094)
  for(const k of [-1,0,1])m.round('hemp',0xb7a683,u,y+k*.028,z,.078,.026,.078,6,false)
 }
 m.cord(Array.from({length:11},(_,i)=>line(i/10)),.014,0xc9b992,5)
 if(!m.style.winter)washing(m,line,w,rng)
}

function gate(m,g,z,p){
 const {wood,rim}=p.l.style,x=1.54,y=max(g(0,z),g(x,z),g(-x,z))+2.97
 for(const f of sides){
  const u=f*x,v=g(u,z)
  m.box('stone',p.l.rock,u,v-.23,z,.4,.69,.41)
  m.box('oak',wood,u,v+.31,z,.22,y-v,.23)
  m.beam('oak',rim,[u,y-.71,z],[u*.58,y,z],.16)
  for(const h of [v+.41,y-.24])m.box('oak',rim,u,h,z,.27,.13,.32)
  m.beam('oak',wood,[0,y+.89,z],[f*2.09,y+.22,z],.19,.96)
  m.beam('slate',p.roofColor,[0,y+1,z],[f*2.12,y+.33,z],.11,1.12)
 }
 m.box('oak',wood,0,y,z,4.07,.23,.32)
 m.box('oak',rim,0,y+.21,z,.24,.69,.21)
 m.lamp(-x,y+.05,z+.38,.86)
}

export function yard(m,lot,p,height){
 const steps=yardSteps(m,lot,p,height)
 while(!steps.next().done){}
}
export function* yardSteps(m,lot,p,height){
 const {w,d,seed,court,set,tier}=lot
 if(!(set>1.6))return
 const a=m.at(0,0,d/2),g=(x,z)=>height(x,z+d/2)
 const S=w/2-.24,W=S-1.54,X=S-W/2
 const {wood}=p.l.style,plan=streetRandom(dice(seed,12))
 const side=plan()<.5?1:-1,urban=tier>=2
 const fuel=lot.kind==='smithy'||lot.kind==='mill'||lot.kind==='inn'
 const crops=lot.kind==='farm'||!urban&&!p.trade&&plan()<.68
 const goods=p.trade||fuel||p.use==='warehouse'
 for(const f of sides){
  yield 'yard'
  const rng=streetRandom(dice(seed,14+f))
  const x=X*f,z=.94+rng()*.27
  if(f===side&&W>1.08&&(fuel||rng()<(urban?.19:.52))){
   // Rotate the harbour woodstack to put the split ends towards the road.
   const span=min(W-.18,1.97)/2
   woodpile(a.at(x,0,z,-PI/2),.19,-span,span,(u,v)=>g(x-v,z+u),rng)
   if(W>1.76&&set>2.3){
    const u=x+f*.47,v=z+.65,y=g(u,v)
    log(a,[u,y-.16,v],[u,y+.42,v],.24,{sides:11,tint:0x766659,top:.224})
    a.put('hatchet',u,y+.41,v,.71,.84)
   }
  }else if(f!==side&&crops&&W>1)row(a,g,x,W,z,rng,vegetables[seed%4])
  else if(!goods&&W>2.03&&rng()<(urban?.13:.38))linen(a,g,x,W,z+.26,wood,rng)
  else if(goods||rng()<.38){
   const ware=p.trade==='healer'?'herbs':lot.kind==='stable'?'hay':rng()<.53?'barrel':'basket'
   a.put(ware,x,g(x,z)-.04,z,rng()*6,min(1,W*1.12))
   if(W>1.63)a.put(rng()<.55?'bucket':'basket',x-f*.68,g(x-f*.68,z+.21),z+.21,.37,.87)
  }else{
   // A low pot at the lintel, flowers spilling over the turned rim.
   const y=g(x,z)
   a.round('oak',wood,x,y-.13,z,.168,.47,.278,9)
   a.round('oak',p.l.style.rim,x,y+.27,z,.286,.069,.289,9)
   if(a.style.winter){
    a.round('plain',0xced9df,x,y+.32,z,.268,.074,.21,10)
    winterSprigs(a.at(x,y+.38,z),streetRandom(seed+f),.41)
   }else for(let j=0;j<5;j++)plant(a,j%2?10:seed%5,x,y+.32,z,.36+.22*rng(),.48,j*1.28,{lean:.18})
  }
 }
 if(!court)return
 const end=min(7,set-.5)
 if(set>11&&seed%3!==1)gate(a,g,set-3.5,p)
 for(const f of sides){
  yield 'yard'
  const rng=streetRandom(dice(seed,17+f))
  const x=X*f
  const posts=[]
  for(let z=2.4;z<end;z+=1.84){
   const y=g(f*S,z)
   posts.push([f*S,y,z])
   a.box('oak',wood,f*S,y-.25,z,.12,1.31,.12)
   if(posts.length>1)boundary(a,p.l.style,posts.at(-2),posts.at(-1))
  }
  if(court==='vegetables'){
   for(let z=2.91;z<end-.42;z+=1.09){
    yield 'yard'
    row(a,g,x,W-.16,z,rng,vegetables[rng()*4|0])
   }
  }else if(court==='orchard'){
   for(let z=3;z<end-.4;z+=2.9){
    yield 'yard'
    // Prune the low branches back to a high graft over the walkway.
    const y=g(x,z)
    a.round('bark',0xffffff,x,y-.11,z,.157,2.15,.122,10)
    crown(a.at(x,y+1.9,z),rng,rng()<.64?13:15,3.03+rng(),.103)
    a.put('basket',x,g(x,z+.46),z+.46,rng()*6,.82)
   }
  }else if(court==='green'&&end>5){
   const length=end-2.98
   linen(a.at(x,0,2.36+length/2,PI/2),(u,v)=>g(x+v,2.36+length/2-u),0,length,0,wood,rng)
  }else if(end>4){
   a.put(f===side?'barrel':'bucket',x,g(x,2.94),2.94,.3,.87)
   a.put('basket',x,g(x,3.61),3.61,1.1,.82)
  }
  for(let z=2.22;z<end-.3;z+=.21+rng()*.32){
   const u=f*(S-.15-rng()*.17)
   plant(a,rng()<.24?4:10,u,g(u,z)-.04,z,.24+rng()*.31,.56,rng()*6)
  }
 }
}

// Above the street the lines of light linen, dark furrows and fruit trees
// are still visible between the roofs. Sample the real grade at each end.
export function courtView(m,lot,p,winter,height){
 const {w,d,seed,set,court}=lot,end=min(7,set-.5),S=w/2-.24,W=S-1.54,X=S-W/2
 const b=m.at(0,0,d/2),g=(x,z)=>height(x,z+d/2),wood=p.l.style.wood
 const strip=(c,a,e,h,back=false)=>{
  const up=([x,y,z])=>[x,y+h,z]
  b.face('plain',c,a,e,up(e),up(a))
  if(back)b.face('plain',c,e,a,up(a),up(e))
 }
 if(set>11&&seed%3!==1){
  const z=set-3.5,y=max(g(0,z),g(-1.54,z),g(1.54,z))+2.97
  for(const f of sides){
   const x=1.54*f,k=g(x,z)
   strip(wood,[x-.12,k,z],[x+.12,k,z],y-k+.39,true)
   b.face('slate',p.roofColor,[2.12*f,y+.32,z+.58*f],[2.12*f,y+.32,z-.58*f],[0,y+1,z-.58*f],[0,y+1,z+.58*f])
  }
  strip(wood,[-2,y,z],[2,y,z],.25)
 }
 for(const f of sides){
  const x=X*f,s=f*S,lo=2.4,hi=end-.84
  const left=[s,g(s,lo)+.12,lo],right=[s,g(s,hi)+.12,hi]
  strip(wood,left,right,.66,true)
  for(const [x,y,z] of [left,right])strip(wood,[x-.085,y-.25,z],[x+.085,y-.25,z],1.22,true)
  if(court==='vegetables'){
   for(let z=2.91;z<end-.42;z+=1.09){
    const l=x-W/2+.1,r=x+W/2-.1,u=g(l,z),v=g(r,z)
    const row=(colour,k,h)=>b.face('plain',colour,[l,u+h,z+k],[r,v+h,z+k],[r,v+h,z-k],[l,u+h,z-k])
    row(winter?0xc3c6cd:0x523927,.41,.14)
    if(!winter)row(0x506739,.21,.33)
   }
  }else if(court==='green'){
   const z=2.36,L=end-2.98,y=g(x,z),v=g(x,z+L)
   for(const [u,h] of [[z,y],[z+L,v]])strip(wood,[x-.064,h,u],[x+.064,h,u],2.22,true)
   if(!winter)for(let j=0;j<3;j++){
    const cloth=t=>[x+.07*t,y+(v-y)*t+.91+.09*(j%2),z+L*t]
    strip(j===1?0xb1a698:0xf4e6c6,cloth((j+.12)/3),cloth((j+.98)/3),1.07,true)
   }
  }else if(court==='orchard'){
   for(let z=3;z<end-.4;z+=2.9){
    const y=g(x,z),t=y+4.18
    strip(wood,[x-.136,y,z],[x+.136,y,z],4.69,true)
    if(winter){
     for(const k of sides)strip(wood,[x,y+3.21,z],[x+.89*k,y+4.77,z+.46*k],.14,true)
    }else for(const k of sides){
     const kind=(seed+f)%2?13:15
     b.spray(kind,[x,t-.64,z-.61*k],[x,t+1.41,z+.83*k],[2.91,0,0],[0,1,0],{steps:1,shade:.94})
     b.spray(kind,[x-.8*k,t-.48,z],[x+.97*k,t+1.18,z],[0,0,2.72],[0,1,0],{steps:1})
    }
   }
  }else{
   const y=g(x,2.94)
   b.facets('plain',wood,x,y-.05,2.94,.34,.94,.38,6,false)
   b.facets('plain',p.l.style.rim,x,y+.88,2.94,.38,.03,0,6,false)
  }
 }
}
