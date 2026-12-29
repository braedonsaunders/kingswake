import {windowBox,creeper} from './portsGreens.js'
import {sides,soot,oak,honey,iron,brass,lime,gilt} from './portsMason.js'
import {bracket,downpipe} from './portsIronwork.js'
import {streetRandom} from '../shared/streets.js'

const {PI,floor,min}=Math

// Roof pitch, hip length (fraction of span), facing stone, two local washes,
// and the finish used for public buildings. Merchant houses can still afford
// a second colour. Hill cottages use the same clays as the waterfront.
export const finishes={
 west:[.51,.08,0xd2c3b3,0xf1dec0,0x8fb6af,'jetty'],
 oak:[.61,.17,0xb79573,0xd4b578,0xc0905a,'knee'],
 veil:[.62,.36,0x92a59b,0xa8c6b5,0xcdb97d,'reed'],
 thorn:[.49,.21,0x997368,0xc78869,0xb45c43,'guard'],
 cairn:[.73,0,0xd59a73,0xe59563,0xffdc9e,'step'],
 elm:[.69,.32,0xb7ba9c,0xa4b995,0xe5cfa5,'guard'],
 lamp:[.49,.28,0x96b4a9,0xe4ebcb,0x6aafa6,'arch'],
 saint:[.38,.32,0xffefd5,0xf6e5bf,0xa3bdd4,'arch'],
 salt:[.32,.31,0xf1cca0,0xffedcc,0xeda35e,'arch'],
 kiln:[.43,0,0xca6844,0xe4874e,0xbd4e31,'step'],
 rook:[.75,.13,0x787683,0x887f86,0x644c49,'guard'],
 white:[.77,0,0xfff7ea,0xfef7ed,0xc9e1e3,'step'],
 crown:[.69,.24,0xebe0c7,0xffebbb,0xad6059,'arch'],
 bell:[.6,.13,0xcbd3c7,0xb1d1cc,0xf5cd89,'arch'],
 pine:[.79,0,0xac9b82,0xc1824b,0x955035,'knee'],
 tarn:[.38,.28,0x998675,0xc08753,0x86b09a,'reed'],
 drift:[.46,0,0xc1aa8b,0xdb7849,0xe1c389,'jetty'],
 ash:[.31,.17,0x786661,0x946052,0xd27c4a,'guard']
}

function verge(b,w,h,rise,z,l){
 const n=5,dx=(w+.94)/n/2
 for(const f of sides)for(let i=0;i<n;i++){
  const x=f*(i+.5)*dx,y=h+rise*(1-i/n)
  b.box('stone',l.rock,x,y-rise/n-.67,z,dx+.025,rise/n+1.16,.39)
  b.box('stone',lime,x,y+.39,z,dx+.14,.23,.55)
 }
 b.box('stone',l.rock,0,h+rise-.27,z,dx,1.61,.38)
 b.box('stone',lime,0,h+rise+1.33,z,dx+.25,.23,.63)
 b.round('brass',gilt,0,h+rise+1.5,z,.23,.86,0,6)
}
function lamp(b,col){
 bracket(b,.7,{drop:.5})
 b.lamp(0,-.09,.63,1.2,{glow:1.82,tint:col})
}

function gallery(b,w,y,l,kind){
 const m=b.at(0,y,0),bay=w/3
 m.box('oak',soot,0,0,.77,w+.37,.26,1.72)
 m.box('oak',l.trim,0,.18,1.57,w+.43,.19,.23)
 m.box('oak',honey,0,1.14,1.54,w+.29,.15,.22)
 for(let i=0;i<=3;i++){
  const x=(i-1.5)*bay
  m.beam('oak',oak,[x,-.71,0],[x,.13,1.47],.21)
  m.box('oak',oak,x,.14,1.52,.17,2.71,.17)
  if(i===3)break
  const u=x+bay*.5
  for(const f of sides){
   m.beam('oak',honey,[u-f*bay*.46,.36,1.54],[u+f*bay*.46,1.13,1.54],.104)
   m.beam('oak',oak,[u+f*bay*.5,2.12,1.53],[u+f*bay*.19,2.81,1.53],.137)
  }
 }
 m.box('oak',soot,0,2.71,1.54,w+.55,.24,.31)
 m.beam(kind==='reed'?'oak':'slate',kind==='reed'?0xce9a51:l.tile,[0,3.32,-.07],[0,2.78,1.89],w+.74,.21)
}

// Projecting windows cut into the hipped face. The rear cheeks and roof
// return far enough into the slope that the skylight is sealed from below.
function dormer(b,l,w,h,depth,lit){
 const z=depth*.5
 b.box('lime',l.wash,0,0,-z,w,h,depth,.56)
 b.face('lime',l.wash,[-w*.5,h,0],[w*.5,h,0],[0,h+.78*w,0])
 b.box('oak',soot,0,0,.03,w+.31,.17,.29)
 b.panel('plain',soot,0,.18,.027,w*.75,h*.76)
 b.panel(lit?'lit':'pane',lit?0xffb456:0x465a6c,0,.29,.041,w*.62,h*.59,.63)
 b.box('oak',honey,0,.23,.064,.086,h*.72,.089)
 for(const f of sides){
  b.beam('slate',l.tile,[f*(w*.5+.16),h-.1,-z],[0,h+.78*w,-z],.18,depth+.47)
  b.beam('oak',oak,[f*(w*.5+.16),h-.1,.21],[0,h+.78*w,.21],.18)
 }
}

export function joinery(b,p,l,h,rise,hip,floorH,floors,stage){
 const {w,d,use}=p,style=l.finish
 const rng=streetRandom(p.seed^20142),z=d/2+.17
 const gatehouse=use==='warehouse',inn=!!p.room
 const shop=p.shop||use==='shop'||use==='inn',face=b.at(0,0,z)
 const grand=style==='arch'||style==='step'
 const galleryHouse=!shop&&!gatehouse&&floors>1&&(style==='jetty'||style==='knee'||style==='reed')
 if(!stage){
  if(hip&&!gatehouse&&rise>2.19){
   const count=w>11.7&&rise>3.6?2:1
   for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*w*.32
    dormer(b.at(x,h+.06,d/2+.57),l,1.65,min(1.81,rise*.48),hip+.61,rng()<.43)
   }
  }
  if(style==='step'&&!hip&&!gatehouse)verge(b,w,h,rise,z+.31,l)
  if(!gatehouse&&(style==='knee'||style==='reed')){
   for(const f of sides){
    const m=b.at(0,h+rise,0,f>0?0:PI)
    m.beam('oak',honey,[0,-.16,0],[0,.71,d/2+1.07],.211)
    m.beam('oak',l.trim,[0,.58,d/2+.91],[0,1.39,d/2+1.42],.24)
   }
  }
  return
 }
 if(stage===1){
  if(galleryHouse)gallery(face,w*.84,floorH+.31,l,style)
  if(style==='guard'){
   // Deep timber lookout and raking supports under the parapet.
   face.box('oak',soot,0,h-.46,.31,w+.46,.44,.82)
   for(let i=-3;i<=3;i++){
    const x=i*w/7
    face.beam('oak',oak,[x,h-1.12,0],[x,h-.37,.74],.23)
    face.box('stone',l.rock,x,h-.05,.46,.77,.77,.45)
   }
  }
  if(!hip&&!gatehouse){
   for(const f of sides){
    face.beam('oak',l.dye,[f*(w/2+.46),h,.45],[0,h+rise,.45],.27,.24)
    face.beam('oak',honey,[f*(w/2+.03),h-.06,.46],[0,h+rise-.41,.46],.1,.21)
   }
  }
  if(grand){
   for(const f of sides){
    const x=f*(w/2-.13)
    for(let j=0;j<6;j++)face.box('stone',j%2?l.rock:lime,x,.41+j*.52,0,j%2?.42:.69,.5,.28)
    face.box('stone',lime,x,3.54,0,.83,.24,.56)
   }
  }
  if(!gatehouse&&(grand||inn)){
   const n=Math.max(2,floor(w/2.43)),dx=(w-.34)/n
   for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*dx
    if(Math.abs(x)<(inn?1.96:1.49))continue
    face.arch(x,2.21,.06,.64,.192,.26,l.rock,0,8)
    for(const f of sides)face.box('stone',lime,x+.722*f,.89,.034,.18,1.33,.24)
   }
  }
  return
 }
 // Old ivy has one corner of a house in six, clear of the door and signs.
 if(!gatehouse&&w>6&&rng()<.17){
  const f=rng()<.5?-1:1,reach=min(2.6,w*.27)
  creeper(face,rng,f>0?w/2-reach:-w/2-.1,f>0?w/2+.1:reach-w/2,min(h-.3,3.2+rng()*3.4),.02)
 }
 if(!gatehouse){
  for(const f of sides){
   lamp(face.at(f*(shop?min(2.92,w/2-.41):1.21),3.14,0),l.port.id==='lamp'?0x6cd397:0xffab47)
   if((inn||shop||grand)&&floors>=2&&!galleryHouse){
    const rail=use==='inn'&&!p.shop
    windowBox(face.at(f*w*.29,rail?h-2.93:floorH+.63,rail?1.06:.24),rng,l,min(2,w*.285))
   }
  }
 }
 // Gable ends and rear alleys have their own brackets, downpipes and
 // rain shoes. Keep projecting ironwork inside the collision allowance.
 for(const f of sides){
  const m=b.at(f*(w/2-.18),0,-d/2-.19,PI)
  downpipe(m,h,floors,floorH,-f*.54)
 }
}
