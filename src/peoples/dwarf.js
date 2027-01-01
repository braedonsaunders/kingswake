import {cover} from './roofCells.js'
import {sides,oak,soot,brass,iron} from '../portsMason.js'
import {streetRandom} from '../../shared/streets.js'
import {entry} from '../portsStreet.js'
import {emblem,shopSign} from '../portsIronwork.js'
import {basalt,copper,grey,light,pink,course,grille,bars,surround,sill,frieze,stack,lantern,standard,crane} from './dwarfStone.js'
export {gate,wall,tower,monument} from './dwarfHold.js'

const {PI,abs,min,max,floor}=Math

export function livery({port,level}){
 const rose=port.id==='cairn'
 return {port,level,rock:rose?0xb09788:0xa19c98,wash:grey,accent:pink,roof:basalt,tile:0x81716c,pitch:.21,
  dye:rose?0x833624:0x25445b,trim:rose?0xc88842:0x367771,carvedSigns:true}
}

// Some houses take daylight above the hip. Others carry a second hearth,
// a low terrace or a cross roof with both ends left square.
function roof(b,p,y,kind,rng,stage){
 const store=!!p.hall,inn=!!p.room,w=(p.span||p.w)+.84,d=(p.run||p.d)+.84
 const ridge=kind===0&&!inn&&!store,loft=kind===1&&!store||inn,flat=kind===2&&!inn||store,steps=kind===3&&!inn&&!store
 const rise=flat?.67:steps?1.72:loft?1.36:ridge?2.24:2.84
 const W=w*(ridge?.25:flat?.84:loft?.77:.54),D=d*(ridge?.94:flat?.82:loft?.57:.42)
 const col=rng()<.43?0x746a68:0x65676c
 if(p.croft){
  cover(b,{...p,col,skin:'dressed'},(f,u,t,v)=>[f*w*.5*(1-t),v+p.rise*min(.74,t*1.5),u*d*.5])
  if(p.ruin<.35)for(const f of sides){
   const m=b.at(0,0,f*(d-.84)/2,f<0?PI:0)
   for(let j=0;j<4;j++)course(m,'dressed',grey,p.rise*.18*j,w*(1-j*.125),.38,p.rise*.18,w*(.88-j*.125),.36)
   if(!p.far)frieze(m,0,p.rise*.33,.2,w*.64,.46,copper)
  }
  return
 }
 const hot=rng()<.52||inn||store,side=rng()<.5?-1:1
 if(!stage){
  b.box('oak',soot,0,y-.31,0,w-.28,.34,d-.28)
  b.box('dressed',basalt,0,y,0,w,.18,d)
  const n=steps?4:flat?1:3
  for(let j=0;j<n;j++){
   const a=w+(W-w)*j/n,k=d+(D-d)*j/n,v=y+.18+rise*j/n
   course(b,'dressed',col,v,a,k,rise/n,a+(W-w)/n-.21,k+(D-d)/n-.21,.72)
  }
  b.box('dressed',grey,0,y+rise+.18,0,W+.12,.23,D+.12)
  if(loft){
   b.box('oak',soot,0,y+rise+.34,0,W-.54,1.09,D-.53)
   course(b,'dressed',col,y+rise+1.4,W+.26,D+.32,.69,W-.89,D-1.1)
  }
  if(steps){
   // The top runs back in steps behind a low parapet over the street.
   for(const f of sides)for(let j=0;j<3;j++){
    const x=f*w*(j+.5)/6,v=rise*(1-j*.28)
    b.box('granite',grey,x,y+.12,d/2-.27,w/6,v+.48,.47)
    b.box('dressed',light,x,y+v+.59,d/2-.27,w/6+.08,.16,.58)
   }
  }
  if(flat&&p.use!=='outskirts'&&!store){
   // A covered stair up to the drying terrace.
   const a=b.at(-side*W*.18,y+rise+.38,-D*.19)
   course(a,'granite',grey,0,W*.39,D*.48,1.84,W*.35,D*.4)
   course(a,'dressed',col,1.82,W*.43,D*.48,.62,W*.32,D*.36)
   a.box('dressed',light,0,2.44,0,W*.34,.15,D*.38)
  }
  if(flat)for(const f of sides){
   b.box('granite',grey,f*(W*.5-.2),y+rise+.37,0,.51,.58,D)
   b.box('dressed',light,f*(W*.5-.2),y+rise+.94,0,.67,.14,D+.14)
  }
 }
 if(stage===1){
  b.box('brass',copper,0,y+.13,0,w+.045,.076,d+.045)
  if(flat&&!store&&p.use!=='outskirts')grille(b,-side*W*.18,y+rise+.8,D*.047,.71,.95,true)
  if(loft)for(const f of sides){
   const m=b.at(0,y+rise+.45,0,f<0?PI:0)
   const n=floor(W/1.34)
   for(let i=0;i<n;i++)grille(m,W*.84*((i+.5)/n-.5),.07,D/2-.24,.69,.57,i%2===0,.12)
  }
  if(!flat)for(const f of sides)for(const k of sides){
   const m=b.at(0,0,0,f>0?0:PI)
   m.beam('dressed',grey,[k*(w/2-.11),y+.18,d/2-.11],[k*(W/2-.07),y+rise+.3,D/2-.07],.25,.33)
  }
 }
 const x=side*w*(ridge?.29:.24),z=(rng()-.5)*d*.47
 const high=y+rise+(loft?2.31:flat?2.5:ridge?.18:1.02)
 stack(b.at(x,0,z),y,high-y,store?1.54:.92,hot,stage)
 if(steps||store)stack(b.at(x-side*1.43,0,z),y,high-y-.43,.74,store,stage)
 if(store)crane(b.at(-side*w*.2,y+rise+.4,d*.31,-side*.24),stage)
}

function doorway(b,p,l,stage){
 const {w,inside,shop,room,hall,use}=p
 const span=inside?.door||1.64,H=inside?2.61:2.43
 if(!inside)entry(b,0,.039,span,H,stage,0x744729,p)
 if(stage===1){
  for(const f of sides){
   const m=b.at(f*(span/2+.33),0,.13)
   course(m,'dressed',light,0,.61,.53,H,.46,.39)
   m.box('dressed',grey,0,0,.02,.66,.5,.61)
   m.box('brass',copper,0,2.21,.01,.53,.11,.48)
   m.box('dressed',pink,0,2.32,.01,.63,H-2.32,.55)
   m.box('dressed',grey,0,.52,.02,.62,.12,.56)
  }
  const depth=hall?.38:.69
  b.box('dressed',light,0,H,.05,span+1.54,.51,depth)
  if(!inside)frieze(b,0,H+.24,.41,span+1.21,.34,brass)
  if(shop||room){
   const W=shop?min(w-.5,4.4):3.48
   b.box('dressed',grey,0,3.28,.56,W+.36,.19,1.46)
   for(const f of sides){
    b.beam('oak',oak,[f*(span/2+.3),2.11,.32],[f*(span/2+.3),2.88,1.08],.18)
    b.box('oak',soot,f*(span/2+.3),2.98,.54,.23,.3,1.2)
   }
   for(const f of sides){
    b.box('brass',copper,0,2.94+f*.3,1.19,W,.056,.052)
    b.box('brass',iron,f*(W/2-.073),2.62,1.17,.112,.68,.11)
   }
   if(room)b.box('oak',soot,0,2.66,1.11,W,.63,.12)
   else{
    emblem(b.at(0,2.94,1.196),shop.kind)
    for(const f of sides)frieze(b,f*W*.29,2.95,1.19,W*.34,.32,brass)
   }
  }
  if(room){
   const x=(w-.34)*(.5/max(2,floor(w/2.43))-.5)
   b.box('oak',soot,x,0,.16,1.43,2.53,.26)
   for(let i=-3;i<=3;i++)b.box('oak',i%2?oak:0x654028,x+i*.17,.04,.31,.164,2.28,.049)
   for(const y of [.28,1.89])b.box('brass',iron,x,y,.34,1.24,.105,.056)
   b.box('brass',brass,x+.43,1.11,.36,.09,.17,.081)
   b.box('dressed',light,x,2.36,.13,1.65,.31,.5)
  }
 }else{
  const trade=shop?.kind||(hall?({scales:'trade',press:'book'}[hall.kind]||hall.kind):
   use==='inn'?'inn':use==='shop'?['cloth','book','trade'][p.seed%3]:null)
  for(const f of sides){
   const x=f*(span/2+.33)
   for(const y of [.71,2.07]){
    b.box('brass',iron,x,y,.338,.18,.124,.112)
    b.box('brass',brass,x,y+.031,.396,.063,.063,.028)
   }
  }
  if(trade)shopSign(b,w*(shop?.39:.37),shop?4.08:3.95,.023,l.trim,trade)
  if(!hall)for(const f of sides)lantern(b.at(f*(shop||use==='inn'||use==='shop'?min(2.92,w/2-.41):1.21),3.14,.17),1.2)
 }
}

export function house(b,p,l,stage){
 if(p.croft){
  for(const m of p.windows)grille(m,0,-.15,0,.69,.89,false)
  roof(b,p,0,0,streetRandom(p.seed),stage)
  return
 }
 const {w,d,floors,use,inside}=p,rng=streetRandom(p.seed)
 const floorH=2.83+.44*rng(),first=inside?.ceiling??floorH+.39
 const h=first+(floors-1)*floorH+.48,base=min(-.12,(p.base??p.y)-p.y-.08)
 const kind=p.seed%5,outer=use==='outskirts',col=[l.rock,0x9e9997,0xb59f95,0x969698,0xaba6a1][floor(rng()*5)]
 roof(b,p,h,kind,rng,stage)
 if(!stage){
  // The room builder closes the first storey up to the surveyed ceiling.
  if(!inside)b.box('granite',col,0,base,0,w,first-base,d,.56)
  b.box('granite',col,0,first,0,w,h-first,d,.79)
  for(const f of sides)for(const k of sides){
   const c=kind===3?pink:grey
   if(inside){
    // Return round the outside of the corner without eating into the room.
    course(b.at(f*(w/2-.25),0,k*(d/2+.015)),'granite',c,base,1.07,.54,h-base,.57,.12,.5)
    course(b.at(f*w/2,0,k*(d/2-.37)),'granite',c,base,.55,.97,h-base,.12,.82,.5)
   }else course(b.at(f*(w/2-.25),0,k*(d/2-.25)),'granite',c,base,1.07,1.07,h-base,.57,.57,.5)
  }
 }
 if(stage)doorway(b.at(0,0,d/2),p,l,stage)
 if(stage===2&&w>7&&!p.room&&(p.hall||kind===3)){
  // Stock for the forge, left within the foot of the wall.
  const m=b.at(-w*.5+.59,0,d/2+.21)
  for(let i=0;i<5;i++){
   const x=i*.106,h=1.23+((p.seed+i*23)%71)*.012
   m.beam('brass',i%2?iron:0x605753,[x,.2,.085],[x-.18,h,-.086],.082,.091)
  }
  for(const y of [.18,.86])m.box('oak',soot,.17,y,.06,.83,.14,.14)
 }
 for(let k=0;k<4;k++){
  const len=k%2?d:w,z=(k%2?w:d)/2,m=b.at(0,0,0,k*PI/2).at(0,0,z)
  const n=max(2,floor(len/(kind===1?2.31:2.74))),bay=(len-.94)/n
  if(stage===1){
   if(k)course(m,'dressed',grey,base,len+.42,.54,.74-base,len+.19,.27,.57)
   else for(const f of sides){
    const gap=(inside?.door||1.64)+1.25,x=(len-gap)/4
    if(!p.room||f>0)course(m.at(f*(len*.5-x),0,0),'dressed',grey,base,x*2,.54,.74-base,x*2,.27,.57)
   }
   for(let i=0;i<=n;i++){
    const x=(i-n*.5)*bay
    m.box('oak',oak,x,h-.54,.04,.31,.34,.83)
    if(!outer)m.beam('oak',soot,[x,h-.98,-.04],[x,h-.5,.34],.19)
   }
   for(let j=1;j<floors;j++){
    const y=first+(j-1)*floorH
    m.box('dressed',kind===2?pink:light,0,y-.09,.038,len+.39,.24,.31)
    m.box('oak',soot,0,y-.17,.022,len+.29,.085,.24)
   }
  }
  // Straps over the end grain of each tie run back into the wall.
  if(stage===2&&!outer&&(!k||kind===3)){
   for(let i=0;i<=n;i++){
    const x=(i-n*.5)*bay
    m.box('brass',iron,x,h-.56,.34,.34,.35,.073)
    m.panel('brass',brass,x,h-.444,.46,.061,.067)
    m.box('dressed',kind===2?pink:grey,x,h-1.09,.048,.44,.16,.21)
   }
  }
  for(let j=0;j<floors;j++){
   const main=!j&&!k,y=j?first+(j-1)*floorH+.86:1.11
   if(!j&&p.room&&k%2&&p.room.endWall!==(k===1?1:-1)){
    if(stage===1)for(const f of sides)for(const v of [1.02,2.42])m.box('dressed',grey,f*1.33,v-.085,.03,1.48,.16,.28)
    continue
   }
   const count=main?2:n
   for(let i=0;i<count;i++){
    const x=main?(i?1:-1)*(len+(inside?.door||1.64))*.25:(i+.5-count*.5)*bay
    const warm=rng()<.42||main&&!!inside
    if(main&&(abs(x)<(inside?.door||1.64)*.5+1.29||p.room&&!i))continue
    const wide=kind===0||p.hall||p.shop&&j,slit=kind===3&&!main
    const W=min(bay-.79,wide?1.51:slit?.58:.94),H=wide?.91:slit?1.41:1.18
    if(!stage){
     if(outer)m.panel('plain',soot,x,y,.009,W,H)
    }else if(stage===1){
     bars(m,x,y,.024,W,H,warm)
     if(!outer&&!k)surround(m,x,y,.024,W,H)
    }else{
     if(outer||k)surround(m,x,y,.024,W,H)
     if(j&&k)continue
     sill(m,x,y,.024,W,H)
     if(!outer&&bay>W+1.32&&!main&&(i+j+kind)%3)for(const f of sides){
      const a=m.at(x+f*(W/2+.19),y,.17,-f*(.18+.16*((p.seed+i)%4)))
      a.box('brass',iron,f*.17,0,0,.34,H,.056)
      a.box('brass',basalt,0,-.04,0,.053,H+.08,.071)
      for(let j=1;j<4;j++)a.panel('plain',grey,f*.082*j,.06,.03,.008,H-.12)
      for(const v of [.16,H-.23])a.box('brass',copper,f*.17,v,.036,.35,.05,.025)
     }
    }
   }
  }
 }
 if(stage===2&&!outer&&floors>1&&w>8&&(p.room||use==='hall')){
  for(const f of sides)standard(b.at(f*(w/2-.46),h-.58,d/2+.32),.68,min(2.6,h-4.31),l.trim)
 }
}
