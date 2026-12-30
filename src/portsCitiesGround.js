import {loaf} from './portsCitiesWindows.js'
import {high} from './props.js'
import {plant} from './portsGreens.js'
import {poster} from './portsCitiesVote.js'
import {moored,dressing,tree,berth,garden,omnibus,sausages} from './portsCitiesWharf.js'
import {from} from '../shared/plan.js'
import {iron,brass,oak,lime,sides} from './portsMason.js'

const {PI,ceil,sin,cos}=Math
const stone=0x93877b,cap=0xc5b8a3,wood=0x684638
function lamp(m,x,y,z){
 const h=3.18
 m.effect('halo',x,y+h+.3,z,3.75)
 m.round('plain',iron,x,y,z,.19,.25,.14,8)
 m.round('plain',0x34443e,x,y+.24,z,.098,h-.24,.052,7)
 m.round('plain',brass,x,y+h-.15,z,.09,.12,.09,7)
 m.round('plain',iron,x,y+h-.03,z,.07,.14,.22,6)
 m.round('lit',0xffdfad,x,y+h+.11,z,.174,.48,.215,6)
 for(let j=0;j<6;j++){
  const a=j*PI/3
  m.beam('plain',iron,[x+.18*sin(a),y+h+.11,z+.18*cos(a)],[x+.22*sin(a),y+h+.59,z+.22*cos(a)],.027)
 }
 m.round('plain',iron,x,y+h+.59,z,.31,.25,.045,6)
 m.round('plain',brass,x,y+h+.84,z,.041,.12,.011,6)
}
function quay(m,q){
 const {w,d,y,timber}=q
 if(timber){
  m.box('oak',oak,0,y-.31,0,w,.31,d)
  const f=w>d?m:m.at(0,0,0,PI/2)
  for(let x=-Math.max(w,d)/2+.4;x<Math.max(w,d)/2;x+=4.1)for(const side of sides){
   f.round('oak',wood,x,-5,side*1.9,.21,6.77,.21,8)
   f.round('plain',iron,x,1.58,side*1.9,.225,.115,.225,8)
  }
  return
 }
 // The wet line belongs to the masonry. A second course across the
 // front left a black stripe above the water even on a dry day.
 m.box('granite',0xb9aca1,0,-5,0,w,5+y-.18,d)
 m.box('pave',cap,0,y-.18,0,w,.18,d)
 const f=cos(q.a)*q.dz+sin(q.a)*q.dx>0?m:m.at(0,0,0,PI)
 f.box('granite',0xcbbfb3,0,y-.28,d/2-.16,w+.24,.32,.62)
 const l=q.landing
 if(l)berth(f.at(l.x,0,0),l)
 // Nothing above the coping under a moving leaf or the keeper's box.
 const clear=x=>{
  const u=q.x+Math.sign(q.dz)*cos(q.a)*x+q.dx*2.7
  return Math.abs(u+229)>7.3&&Math.abs(u+3)>9
 }
 const n=ceil(w/(l?5.1:8.7))
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5)
  if(!clear(x)||l&&l.steps.length&&Math.abs(x-l.x)<l.w/2+.41)continue
  f.box('oak',wood,x,-1.4,d/2+.08,.25,2.68,.23)
  for(const y of [.44,1.09])f.box('plain',iron,x,y,d/2+.08,.29,.085,.25)
  if(l&&i%2){
   f.round('oak',wood,x,y-.3,d/2-.2,.17,.83,.14,8)
   f.round('plain',iron,x,y+.29,d/2-.2,.16,.12,.16,8)
   continue
  }
  f.round('plain',iron,x,y+.04,d/2-.2,.125,.32,.1,7)
  f.box('plain',iron,x,y+.32,d/2-.2,.47,.1,.16)
 }
 if(q.w>24&&clear(-w*.33))lamp(f,-w*.33,y,d/2-.94)
 if(q.ferry){
  m.round('oak',0x9c3127,0,y,0,.17,3.2,.16,10)
  for(const h of [.5,1.31,2.12,2.93])m.round('plain',lime,0,y+h,0,.176,.22,.171,10)
  m.round('plain',brass,0,y+3.2,0,.26,.28,.06,10)
  for(const s of sides){
   const sign=m.at(0,y+2.46,0,s>0?0:PI)
   sign.box('oak',0x933224,0,0,.2,1.18,.52,.11)
   sign.panel('plain',lime,0,.12,.265,.77,.11)
   sign.face('plain',lime,[-.3,.23,.265],[.3,.23,.265],[.19,.44,.265],[-.16,.44,.265])
  }
 }
 if(q.boat){
  moored(f,q.w*.19)
  f.put('bench',w*.2,y,-1.6)
  f.put('coil',-w*.3,y,1.55)
  f.put('barrel',-w*.2,y,-1.71)
  f.put('crate',-w*.2+1.12,y,-1.55,PI*.08)
 }
}

// Use the same heights as a footstep. The boulevard itself takes its
// surface from the road survey. No flat paving passes through its crown.
function* pave(m,chart,o,walk=false){
 const n=ceil(o.w/(walk?.88:2)),k=ceil(o.d/(walk?.85:2))
 const row=i=>Array.from({length:k+1},(_,j)=>{
  const x=o.w*(i/n-.5),z=o.d*(j/k-.5),p=from(o,x,z)
  return [x,chart.height(p.x,p.z)+.065,z]
 })
 let a=row(0)
 for(let i=1;i<=n;i++){
  const b=row(i)
  for(let j=1;j<=k;j++){
   const rim=j===1||j===k||!walk&&(i===1||i===n)
   m.face('pave',rim?cap:walk?0x948776:0xad9280,a[j],b[j],b[j-1],a[j-1])
  }
  a=b
  if(i%5===0)yield
 }
}

const awnings=[0x385849,0x7b4531,0x354966,0x922e2a,0x84622e,0x766180,0x2a6664,0x73364a]
// Three stepped shelves let a buyer see the back row over the produce.
const stock=[
 ['cabbage','carrots','onions','pumpkin'],
 ['pie','loaf','loaf','pie'],
 ['perch','trout','pike'],
 ['ham','chicken','ham','chicken'],
 ['apples','bottle','apples','jar'],
 ['cheese','jug','cheese','pitcher'],
 ['plates','bowl','vase','jar'],
 ['hat_straw','hat_bonnet','hat_tricorne','hat_topper']
]
function market(f,i){
 const cloth=awnings[i]
 for(const x of [-1.94,1.94])for(const z of [-1.1,1.1])f.box('oak',wood,x,-.8,z,.13,3.24,.13)
 f.box('oak',oak,0,.7,0,4.1,.18,2.2)
 for(const s of sides){
  const g=f.at(0,0,0,s<0?PI:0)
  g.box('oak',wood,0,2.19,1.1,4.34,.17,.16)
  for(const side of sides)g.beam('oak',wood,[side*1.94,2.18,1.42],[side*1.94,2.9,0],.1)
  for(let j=0;j<9;j++){
   const x=(j-4.5)*.52,c=j%2?lime:cloth
   g.face('canvas',c,[x,2.16,1.55],[x+.52,2.16,1.55],[x+.52,2.94,0],[x,2.94,0])
   g.face('canvas',c,[x,2.94,0],[x+.52,2.94,0],[x+.52,2.16,1.55],[x,2.16,1.55])
   g.panel('canvas',c,x+.26,1.96,1.55,.52,.2)
  }
 }
 for(const side of sides){
  const g=f.at(1.94*side,0,0,side*PI/2)
  g.face('canvas',cloth,[-1.55,2.16,0],[1.55,2.16,0],[0,2.94,0])
  g.box('oak',wood,0,2.15,0,3.08,.11,.11)
 }
 f.box('canvas',cloth,0,.35,1.095,3.81,.48,.04)
 for(const y of [.38,.75])f.box('canvas',lime,0,y,1.12,3.81,.035,.02)
 for(let j=0;j<3;j++){
  const y=.88+j*.18,z=.765-.7*j
  f.box('oak',oak,0,.88,z,3.76,y-.88+.035,.7)
  f.box('oak',wood,0,y,z+.33,3.76,.092,.045)
 }
 for(const side of sides){
  const x=2.48*side
  for(let j=0;j<(i%2?2:1);j++)f.put('crate',x,.065+high('crate')*j,0,j*.05)
  f.put(side>0?'basket':'sack',x,0,.95,.23)
 }
}

export function* marketGoods(m,q,chart){
 for(const [i,p] of q.stalls.entries()){
  const f=m.at(p.x,chart.height(q.x+p.x,q.z+p.z),p.z,p.x<0?PI/2:-PI/2)
  for(let j=-4;j<=4;j++){
   const x=j*.396,h=1.68+.07*sin(j*2.37)
   if(i===3){
    sausages(f,x,2.19,1.1,3+j%2)
    sausages(f,x+.18,2.19,1.1,2)
    continue
   }
   if(i===1||i===4){
    // Bread and cider sellers hang their price samples in small baskets.
    f.cord([[x,2.22,1.1],[x,h+.28,1.1]],.014)
    f.put('handbasket',x,h,1.1,0,.71)
    if(i===1)loaf(f,x,h+.07,1.1,0,1,.6)
    else f.put('apple',x,h+.07,1.1,0,1.24)
   }else{
    const item={0:'herbs',2:'trout',5:'garlic',6:'jug',7:'hat_straw'}[i]
    const roll=i===2||i===7?PI/2:0
    f.cord([[x,2.22,1.1],[x,h,1.1]],.014)
    f.put(item,x,h,1.1,i===5?PI/2:j*.06,i===5?.59:.91,null,0,roll)
   }
  }
  for(let j=0;j<3;j++){
   const y=.915+j*.18,z=.765-.7*j
   const n=i===3?6:i===2?7-j:i===4?8:10
   for(let k=0;k<n;k++){
    const x=((k+.5)/n-.5)*3.71,a=sin(k*13+j*21)*.19
    const item=stock[i][i===2?j:(Math.floor(k*.5)+j)%4]
    if(item==='loaf'){
     for(const t of sides)loaf(f,x,y,z+t*.133,a,k+j,.88)
    }else if(i===2){
     for(let l=-1;l<=1;l++)f.put(item,x,y+.036,z+l*.18,a,.88,null,PI/2)
    }else if(i===3){
     f.put(item,x,y+(item==='ham'?.186:0),z,a,.9)
    }else if(i===7){
     const h=.09+.18*(k%2)
     f.round('oak',wood,x,y,z,.045,h,.038,7)
     f.round('oak',oak,x,y+h,z,.096,.079,.08,8)
     f.put(item,x,y+h+.074,z,a,.88)
    }else{
     const depth=item==='bottle'?3:item==='apples'||item==='pumpkin'?1:2
     for(let l=0;l<depth;l++){
      const u=z+(l-(depth-1)*.5)*.59/depth
      const scale=item==='bottle'?1.11:.95+a*.24
      const layers=item==='plates'||item==='cheese'?2+(k%2):1
      for(let r=0;r<layers;r++)f.put(item,x,y+r*high(item)*scale,u,a+r*.32,scale)
     }
    }
   }
   yield
  }
  for(const side of sides){
   const x=2.48*side,y=.065+high('crate')*(i%2?2:1)
   const goods=['pumpkin','loaf','fishbasket','ham','apples','cheese','vase','hat_topper'][i]
   for(const z of [-.27,.27]){
    if(goods==='loaf')loaf(f,x,y,z,z,side+1)
    else f.put(goods,x,y+(i===3?.15:0),z,z,i===2||i===3?.72:1.14)
   }
  }
 }
}

// Bent beech chairs leave a sightline across the outdoor tables.
function chair(g){
 const beech=0x78472a
 g.round('plain',beech,0,.425,0,.241,.057,.237,16)
 g.round('plain',0xc09355,0,.48,0,.21,.009,.21,16)
 for(const side of sides){
  for(const end of sides)g.beam('plain',beech,[side*.19,0,end*.185],[side*.142,.44,end*.14],.037)
  g.beam('plain',beech,[side*.17,.18,-.17],[side*.17,.18,.17],.03)
 }
 const arc=(width,h)=>Array.from({length:11},(_,i)=>{
  const a=i*PI/10
  return [width*cos(a),h+.139*sin(a),.206+.054*sin(a)]
 })
 g.tube('plain',beech,[[.184,.425,.134],...arc(.184,.78),[-.184,.425,.134]],.024,7)
 g.tube('plain',beech,[[.107,.48,.19],...arc(.107,.666),[-.107,.48,.19]],.015,6)
}

// The trees carry two strings of oil lamps. Hang them low enough to
// light faces on both sides of the band and between the market awnings.
function festoon(g,q,chart,z){
 const height=x=>chart.height(q.x+x,q.z+z)
 const left=height(-19)+5.3,right=height(19)+5.3
 const at=i=>{
  const t=i/8
  return [38*t-19,left+(right-left)*t-4.6*t*(1-t),z]
 }
 for(let i=1;i<=8;i++){
  const p=at(i)
  g.beam('plain',iron,at(i-1),p,.034)
  if(i%2)g.lamp(...p,1.72,{glow:5.5})
 }
}

export function* streets(m,s,chart){
 for(const t of s.terrace)if(!t.plot.gone){
  const g=m.at(t.x,0,0)
  for(const [i,k] of t.plot.floors.entries()){
   const last=i===t.plot.floors.length-1
   g.box(last||!i?'pave':'granite',last?0x9e8d7e:cap,0,-.5,k.z,t.w,k.y+.5+(last?.012:0),k.d)
  }
  const row=s.streets.slice(23,26).find(r=>r.u>s.x+t.x)
  const A=x=>{
   const z=row.z-s.z-Math.tan(row.a)*(x+t.x+s.x-row.x)+row.width-.68
   return [x,chart.height(s.x+t.x+x,s.z+z)+.118,z]
  }
  for(let x=-6;x<6;x++){
   const l=A(x),r=A(x+1)
   g.face('pave',0xb09b86,[x,2.5,-19.98],[x+1,2.5,-19.98],r,l)
   g.beam('stone',cap,l,r,.14,.23)
  }
  dressing(m.at(t.x,1.5,0),t)
  if(t.index%3===1){
   const stand=m.at(t.x-4.84,1.5,-15.2)
   stand.box('oak',oak,0,0,0,.16,2.15,.16)
   for(const side of sides)poster(stand.at(0,.99,side*.12,side>0?0:PI),s.vote)
  }
  yield
 }
 for(const [i,t] of s.walks.entries())if(!t.plot.gone&&!t.q.plot.gone){
  const m0=m.at(t.x,0,t.plot.z-s.z)
  const steps=t.plot.floors
  for(const [j,k] of steps.entries()){
   m0.box('granite',stone,0,k.y-1.42,k.z,k.w,1.32,k.d)
   m0.box('pave',cap,0,k.y-.1,k.z,k.w,.1,k.d)
   for(const side of sides)m0.box('stone',cap,(k.w/2-.085)*side,k.y-.33,k.z,.27,.53,k.d)
   if(j%7===0)yield
  }
  for(const side of sides){
   const rim=side*(t.w/2-.08)
   for(const [j,k] of steps.entries()){
    const v=steps[j+1]
    m0.box('moss',0x998f80,rim+side*.38,k.y-4,k.z,.69,4.07,k.d)
    if(j===1||j%2===0||!v)m0.box('plain',iron,rim,k.y,k.z,.067,1.04,.067)
    if(v)m0.beam('oak',wood,[rim,k.y+1.04,k.z],[rim,v.y+1.04,v.z],.104)
   }
   // The granite cut beside each railing stays damp in the shade.
   // Follow the actual slope out to the foot of the garden walls.
   const bed=m0.at(rim,0,0)
   const point=(x,z)=>[side*x,chart.height(t.plot.x+rim+side*x,t.plot.z+z)+.082,z]
   for(let j=0,n=ceil(t.d/.86);j<n;j++){
    const z=t.d*(j/n-.5),end=z+t.d/n
    for(let k=0;k<6;k++){
     const x=.61+.7*k,A=point(x,z),B=point(x,end),C=point(x+.7,end),D=point(x+.7,z)
     if(side>0)bed.face('moss',0x706947,A,B,C,D)
     else bed.face('moss',0x706947,D,C,B,A)
     if((j+2*k)%4===0)plant(bed,k?10:6,...A,.39,.74,j*2.14)
    }
    if(j%9===0)yield
   }
   const mid=steps[steps.length>>1],x=(t.w/2+1.85)*side
   m0.box('granite',stone,x,mid.y-2.3,mid.z,3.33,2.62,3.36)
   m0.box('stone',cap,x,mid.y+.32,mid.z,3.53,.18,3.53)
   tree(m0.at(x,mid.y+.5,mid.z),i+(side>0?1:0))
   const q=steps[1]
   lamp(m0,side*(t.w/2-.29),q.y,q.z)
  }
  const q=steps.at(-2)
  m0.put('bench',.32*t.w,q.y,q.z,-PI/2)
  if(i===2||i===1){
   m0.put('wagon',1.11,steps[1].y,steps[1].z,0,.72)
   for(let j=0;j<3;j++)m0.put('crate',-.27*t.w,steps[1].y+high('crate')*.67*j,steps[1].z,j*.07,.67)
  }
  yield
 }
 for(const [i,t] of s.gardens.entries())if(!t.plot.gone){
  yield* garden(m.at(t.x,t.plot.y,t.z),t,i)
  yield
 }
 for(const q of s.quays)if(!q.plot.gone){
  quay(m.at(q.x,0,q.z,q.a),q)
  yield
 }
 const {x,north,south,steps}=s.city.bridge
 const f=m.at(x,0,(north+south)/2)
 for(const t of steps){
  f.box('granite',0xb9aca1,0,-.3,t.z,t.w,t.y+.3,t.d)
  f.box('stone',cap,0,t.y-.22,t.z,t.w+.06,.22,t.d+.009)
 }
 for(const side of sides)for(const dir of sides){
  const flight=steps.filter(t=>dir*t.z>0)
  for(const [i,t] of flight.entries()){
   if(i%4===0||i===flight.length-1)f.box('plain',iron,side*1.6,t.y,t.z,.08,1,.08)
  }
  const mid=flight.find(t=>t.d>1),a=dir*mid.d/2
  const points=[flight[0],{...mid,z:mid.z-a},{...mid,z:mid.z+a},flight.at(-1)].map(t=>[side*1.6,t.y+1,t.z])
  for(let i=1;i<points.length;i++)f.beam('oak',wood,points[i-1],points[i],.115)
 }
 for(const r of s.streets){
  const p=r.path,g=m.at(p.x-s.x,0,p.z-s.z,r.a)
  if(r.walk)g.box('oak',oak,0,1.22,0,r.walk.w,.32,r.walk.d)
  else if(r.index>=23&&r.index<=25)yield* pave(g,chart,p,true)
  else if(r.ward===1||r.ward===4||r.ward===0)yield* pave(g,chart,p)
 }
 for(const q of s.squares)if(!q.plot.gone){
  const g=m.at(q.x-s.x,0,q.z-s.z),park=q.ward===3
  if(!park)yield* pave(g,chart,q)
  for(const side of sides)for(const t of sides){
   const x=side*(q.w/2-3),z=t*(q.d/2-3),y=chart.height(q.x+x,q.z+z)
   lamp(g,x,y,z)
   g.put('bench',x-side*2,y,z,-side*PI/2)
  }
  if(!park)for(const side of sides){
   festoon(g,q,chart,side*6)
   yield
  }
  if(q.ward===0){
   for(const x of [-9.5,-5.8,5.8,9.5]){
    const z=-12,y=chart.height(q.x+x,q.z+z)+.065
    g.put('roundtable',x,y,z,0,1.02)
    g.put('jug',x,y+.98,z)
    for(const side of sides){
     chair(g.at(x,y,z+side,side>0?0:PI))
     g.put('goblet',x,y+.99,z+.37*side)
    }
   }
   yield
   const centre=g.at(0,chart.height(q.x,q.z),0)
   for(let i=0;i<4;i++)centre.round('stone',cap,0,i*.22-.45,0,2.22-i*.26,.67,2.22-i*.26,12)
   centre.round('marble',lime,0,.88,0,1.22,1.68,.86,12)
   centre.round('stone',cap,0,2.56,0,1.14,.28,1.14,12)
   centre.put('statue',0,2.84,0,0,1.43)
   for(const side of sides){
    centre.put('urnflowers',1.3*side,.71,0,0,1.5)
    for(const z of [-11,11]){
     const x=side*16,y=chart.height(q.x+x,q.z+z)
     g.put('bench',x,y+.07,z,-side*PI/2)
     g.put('urnflowers',x,y+.07,z+2,0,1.38)
    }
   }
  }
  for(const [i,{x,z}] of q.trees.entries()){
   const y=chart.height(q.x+x,q.z+z)
   g.box('stone',stone,x,y-.35,z,1.56,.61,1.56)
   tree(g.at(x,y+.26,z),i)
   if(i%2)poster(g.at(x-Math.sign(x)*.22,y+1.09,z,-Math.sign(x)*PI/2),s.vote)
   yield
  }
  if(q.bus){
   const {x,z}=q.bus
   omnibus(g.at(x,chart.height(q.x+x,q.z+z)+.09,z),s.vote,q.ward===4)
   yield
  }
  if(q.rostrum){
   const {x,z,w,d}=q.rostrum,f=g.at(x,chart.height(q.x+x,q.z+z),z,PI)
   f.box('oak',wood,0,-.18,0,w,.64,d)
   f.box('oak',oak,0,.46,0,w+.06,.06,d+.06)
   for(const side of sides)f.box('brass',brass,side*.61,0,0,.052,.47,d+.03)
   poster(f.at(.43,.11,.575),s.vote)
  }
  for(const [i,{x,z}] of q.stalls.entries()){
   market(g.at(x,chart.height(q.x+x,q.z+z),z,x<0?PI/2:-PI/2),i)
   yield
  }
 }
}
