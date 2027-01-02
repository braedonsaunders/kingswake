// Work visible from across the block. The small kit uses the same timbers,
// slates and tools as the adjoining harbour stable and wheelwright.
import {haystack} from '../farmYard.js'
import {washing} from '../portsYards.js'
import {streetRandom} from '../../shared/streets.js'
import {wheelOff,collar} from '../wayKit.js'

const sides=[-1,1],iron=0x403835,rope=0xc1a078
const dyes=[0x8e3528,0x375570,0xb78236,0x57716b,0x7a4151]
const linens=[0xf4ead1,0xb0c7c3,0xefdbac,0xc2a493]

function shelter(m,o,p,near){
 const W=o.w/2,D=o.d/2,h=o.h-.91,cart=o.type==='cart'
 const {wood,rim}=p.l.style,k=near?'oak':'plain',slate=near?'slate':'plain'
 m.box(k,wood,0,-.5,-D+.07,o.w,h+.51,.14)
 const back=m.at(0,0,-D-.018,Math.PI)
 for(const f of sides){
  back.panel(k,rim,f*(W-.11),-.31,0,.19,h+.31)
  back.panel(k,rim,0,f<0?.23:h-.2,0,o.w,.18)
  const a=back.at(f*W*.46,0,.018)
  a.panel(k,0x302724,0,1.31,0,W*.68,.77)
  a.panel(k,wood,0,1.56,.02,W*.72,.096)
  a.panel(k,rim,0,1.24,.019,.085,.9)
  if(near){
   a.box(k,rim,0,1.21,0,.085,.9,.11)
   for(const y of [1.22,1.65])a.box(k,rim,0,y,0,W*.77,.086,.11)
  }
 }
 m.box(near?'stone':'plain',0x877365,0,-.53,0,o.w,.65,o.d)
 for(const f of sides){
  m.box(k,rim,f*(W-.11),-.44,D-.1,.2,h+.44,.2)
  m.box(k,wood,f*(W-.08),-.42,0,.16,h+.42,o.d)
  const r=m.at(0,h,0,f>0?0:Math.PI)
  r.face(slate,p.roofColor,[-W-.23,-.12,D+.23],[W+.23,-.12,D+.23],[W+.23,.91,0],[-W-.23,.91,0])
  // Leave a dark lip and gable trim on the merged kit too.
  if(!near)r.panel('plain',rim,0,-.28,D+.23,o.w+.46,.16)
  const a=m.at(f*W,h,0,f*Math.PI/2)
  a.face(k,wood,[-D,.0,0],[D,0,0],[0,.91,0],[-D,0,0])
  if(near){
   for(const j of sides)a.beam('oak',rim,[0,.94,.04],[j*(D+.21),-.11,.04],.13)
   r.box('oak',rim,0,-.26,D+.17,o.w+.53,.16,.12)
   m.beam('oak',rim,[f*(W-.12),h-.84,D-.08],[f*(W-.88),h-.1,D-.08],.132)
   m.box('oak',rim,0,h-.17,f*(D-.08),o.w,.18,.16)
   const side=m.at(f*W,0,0,f*Math.PI/2)
   for(const y of [.26,1.9])side.box('oak',rim,0,y,.014,o.d,.125,.11)
   side.beam('oak',rim,[-D+.15,.38,.012],[D-.15,1.9,.012],.104)
   m.box('oak',rim,f*W*.54,.11,-D+.14,.11,h-.13,.136)
  }
 }
 if(!cart){
  m.box(k,wood,0,.1,D-.19,o.w,.97,.12)
  if(!near)return
  for(const f of sides){
   const a=m.at(f*W/2,0,D-.12)
   for(const y of [.28,.96])a.box('oak',rim,0,y,0,W-.12,.11,.1)
   a.beam('oak',rim,[-W*.4,.3,.06],[W*.4,1,.06],.083)
   a.put('hay',0,.12,-.82,0,.94)
  }
  m.box('oak',rim,0,1.88,D-.102,o.w-.11,.175,.161)
  m.box('oak',wood,0,.11,D-.098,.13,h-.18,.16)
  m.box('plain',iron,W*.52,1.955,D+.024,.045,.055,.187)
  collar(m,W*.52,1.99,D+.01)
  m.put('trough',-W*.44,1.07,D-.2,0,.86)
  return
 }
 m.box(k,wood,0,.69,0,1.42,.14,1.75)
 for(const f of sides){
  m.box(k,rim,f*.68,.82,0,.078,.49,1.78)
  if(!near){
   m.box('plain',iron,f*.82,.12,0,.08,1.1,1.03)
   continue
  }
  wheelOff(m,f*.81,.12,0,.55,{a:Math.PI/2,spokes:9})
  m.box('oak',wood,f*.52,.54,.28,.105,.13,D*1.41)
 }
 if(near){
  m.put('sack',-.32,.83,.16,.23,.93)
  m.put('barrel',.29,.83,-.25,1,.91)
  m.put('grain',.36,.83,.4,.22,.82)
  m.box('plain',iron,0,.65,0,1.86,.091,.09)
 }
}

function cloth(m,o,near,winter,wood,g){
 const W=o.w/2,dyer=o.court.kind==='dye'||o.court.kind==='vat',paints=dyer?dyes:linens
 const y=Math.max(g(-W,0),g(W,0))+2.38
 const k=near?'oak':'plain'
 for(const f of sides)m.box(k,wood,f*W,-.48,0,.12,y+.56,.12)
 m.box(k,wood,0,y-.13,0,o.w+.37,.13,.14)
 if(winter)return
 if(!dyer&&near){
  washing(m,t=>[(t-.5)*o.w,y-.06-.58*t*(1-t),.116],o.w,streetRandom(o.court.seed))
  return
 }
 const n=Math.floor(o.w/.82),w=o.w/n
 for(let i=0;i<n;i++){
  const colour=paints[(o.court.seed+i)%paints.length],u=(i+.5)*w-W
  const d=dyer?1.47+.12*((i+o.court.seed)%4):1.14+(i%3)*.24
  if(near){
   // The bolt is folded over the rail, with a pair of narrow woven
   // stripes returning around the selvedge just above the hem.
   const X=w*.44
   function fold(j,h){
    const x=(j/12*2-1)*X,z=.09+Math.sin(j*1.45+i+h)*(.032+.033*h)
    return [x,y+.02-h*d+.043*x+.03*Math.cos(x*7+i)*h,z+.18*h*h]
   }
   let last=0
   for(const t of [.26,.56,.85,.875,.906,.917,1]){
    const tint=t===.875||t===.917?rope:colour
    for(let j=0;j<12;j++){
     const v=[fold(j,t),fold(j+1,t),fold(j+1,last),fold(j,last)]
     for(const f of sides)m.face('washing',tint,...(f>0?v:v.slice().reverse()).map(([x,y,z])=>[u+x,y,z+f*.004]))
    }
    last=t
   }
   for(const f of sides)m.box('oak',rope,u+f*.23,y-.034,.085,.031,.14,.062)
   continue
  }
  for(const f of sides){
   const a=m.at(u,y,0,f>0?0:Math.PI)
   a.face('plain',colour,[-w*.44,-d,.15],[w*.44,-d+.065,.12],[w*.46,.035,.073],[-w*.46,.035,.073])
  }
 }
}

export function courtDetail(b,o,p,near,winter,g){
 const wood=p.l.style.wood,k=near?'oak':'plain'
 switch(o.type){
  case 'cart':case 'stable':shelter(b,o,p,near);break
  case 'frame':cloth(b,o,near,winter,wood,g);break
  case 'hay':{
   haystack(b,.93,2.17,near?0:2,{y:-.41,seed:o.court.seed%101})
   break
  }
  case 'vat':
   b.facets(k,wood,0,-.43,0,.51,1.48,.6,near?15:7,false)
   if(near){
    for(const y of [.21,.91])b.facets('plain',iron,0,y,0,y>.5?.61:.566,.075,undefined,15,false)
    b.facets('oak',wood,0,1.046,0,.616,.046,.616,15)
    b.round('plain',dyes[o.court.seed%5],0,1.09,0,.57,.008,.57,15)
    b.beam('oak',rope,[.13,.87,0],[.57,1.72,.38],.06)
   }
   break
  case 'fruit':
   b.box(k,wood,0,-.44,0,1.05,.98,1.05)
   if(near){
    for(const f of sides){
     for(const h of [.14,.49])b.box('oak',rope,0,h,.526*f,1.09,.083,.047)
     for(const h of [-1,0,1])b.box('oak',wood,f*.46,.53,.37*h,.094,.17,.17)
    }
    if(!winter)for(let i=0;i<5;i++)for(let j=0;j<5;j++)
     b.round('plain',i%3===j%2?0x98311d:0xa7a445,(i-2)*.17,.51,.165*(j-2),.075,.126,.06,6)
   }
   break
  case 'basket':
   b.facets(k,rope,0,-.45,0,.39,1.06,.57,near?13:6)
   if(near){
    b.facets('oak',wood,0,.6,0,.581,.07,.581,13,false)
    if(!winter)for(const f of sides)b.round('washing',linens[f+1],f*.19,.58,0,.24,.19,.15,8)
   }
   break
  case 'pins':
   if(!near||winter)return
   // Ninepins on a shallow diamond. The pins give way underfoot.
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=(i+j)*.22,z=(i-j)*.22,y=g(x,z)
    b.round('oak',rope,x,y-.04,z,.087,.29,.052,7)
    b.round('oak',i||j?wood:0xa34027,x,y+.25,z,.072,.11,.052,7)
   }
   b.round('oak',iron,.58,g(.58,.2),.2,.079,.15,.083,8)
 }
}
