import {sides,tau,iron} from '../portsMason.js'
import {noticeBoard,portal} from '../portsLandmarks.js'
import {greatHall} from '../../shared/greatHalls.js'
import {deep,grey,salt,tar,drift,rope,verdigris,block,breach,weed,net,float,anchor,run,hull} from './gralWreck.js'
const {PI,sin,cos,abs,min,max,ceil,hypot,atan2}=Math

// A catenary of old iron. Below the stock the mouth of each bell
// turns out sharply, with a lip bright where the clapper strikes.
function bells(b,w,drop,count,stage){
 const at=t=>[w*(t-.5),-drop*4*t*(1-t),0]
 if(stage===1)b.tube('brass',iron,run(18,at),.086,5)
 for(let i=0;i<count;i++){
  const [x,y]=at((i+.5)/count),r=(.39+.27*cos(1.7*i)**2)*min(1,w/10),h=1.1+1.17*sin(i*8)**2
  if(stage===1){
   b.beam('brass',iron,[x,y,0],[x,y-h,0],.086)
   b.box('oak',drift,x,y-h,0,1.7*r,.24*r,.33*r)
   const m=b.at(x,y-h-1.37*r,0)
   for(const [a,u,v,k,c] of [[0,1,.15,.87,0xd09c53],[.15,.87,.61,.59,verdigris],[.76,.59,.48,.5,0xa47544],[1.24,.5,.18,.14,verdigris]])
    m.facets('brass',c,0,a*r,0,u*r,v*r,k*r,12,false)
   m.facets('plain',tar,0,0,0,r*.99,.04,r*.96,12)
   m.facets('brass',iron,0,-.31*r,0,.13*r,.37*r,.088*r,7)
  }else if(stage===2)for(let j=0;j<h/.17;j++){
   const m=b.at(x,y-j*.17,0,j%2?PI/2:0)
   m.tube('brass',iron,run(8,t=>[.088*sin(t*tau),.14*cos(t*tau),0]),.026,4)
  }
 }
}

function walk(b,w,rise,dip,stage){
 const at=(t,y,z)=>[w*(t-.5),rise*t-4*dip*t*(1-t)+y,z]
 const n=ceil(w/.37)
 for(const f of sides){
  const z=f*.65
  if(!stage)b.tube('oak',tar,run(14,t=>at(t,0,z)),.126,4)
  if(stage===1){
   b.cord(run(14,t=>at(t,1.32,z)),.06,rope,5)
   for(let i=0;i<=n;i+=2)b.cord([at(i/n,-.09,z),at(i/n,1.41,z)],.036,rope,4)
  }
 }
 if(stage===1)for(let i=0;i<n;i++){
  const [x,y]=at((i+.5)/n,0,0)
  b.box('oak',i%4?drift:tar,x,y,0,w/n-.026,.14,1.59+.13*cos(i*4))
 }
}

// Arched recess, with a deep shaded reveal and separate voussoirs.
function arch(b,r,h,lit){
 const m=b.at(0,h,0),c=lit?0x72aa8e:0x112124,mat=lit?'lit':'plain'
 m.panel(mat,c,0,-h,.02,r*2,h,.33)
 const pt=(a,R,d)=>[R*cos(a),R*sin(a),d]
 const s=r*.43
 for(const f of sides)m.box('granite',grey,f*(r+s*.5),-h,.12,s,h,.39)
 m.box('dressed',grey,0,-h-.18,.19,2*r+2.4*s,.21,.52)
 for(let i=0;i<7;i++){
  const a=i*PI/7,v=(i+1)*PI/7,t=r+s*(i===3?1.42:1),d=.29+.08*cos(i*7)
  m.face(mat,c,[0,0,.02],pt(a,r,.02),pt(v,r,.02))
  m.face('dressed',i%3?grey:salt,pt(a,r,d),pt(a,t,d),pt(v,t,d),pt(v,r,d),.61)
  m.face('dressed',grey,pt(a,r,0),pt(a,r,d),pt(v,r,d),pt(v,r,0))
  m.face('dressed',grey,pt(a,t,d),pt(a,t,0),pt(v,t,0),pt(v,t,d))
 }
 for(const f of sides)m.box('brass',iron,f*.39*r,-h,.078,.088,h+.92*r,.11)
}

// A missing arc exposes the inside of the drum. The last sound
// course is still round, then the break climbs away on both hands.
function crown(b,r,h,lost,stage){
 const n=16
 for(let i=0;i<n;i++){
  const a=i*tau/n,m=b.at(0,0,0,a),t=1-cos(a-.32)
  const H=lost?.16+.48*t*t*h+.42*sin(4*i):h
  const width=2*r*Math.tan(PI/n)
  if(H<=.18)continue
  if(!stage){
   const A=(f,R,y)=>[f*width*.5*R/r,y,R]
   for(const f of sides){
    const z=f>0?r:r-.73
    m.face('granite',grey,A(-f,z,-.13),A(f,z,-.13),A(f,z,H),A(-f,z,H),.65)
    m.face('granite',grey,A(f,r,-.13),A(f,r-.73,-.13),A(f,r-.73,H),A(f,r,H))
   }
   m.face('dressed',grey,A(-1,r,H),A(1,r,H),A(1,r-.73,H),A(-1,r-.73,H))
   if(!lost&&i%2===0)m.box('granite',grey,0,H,r-.32,width*.96,1.42,.82)
  }else if(stage===1){
   if(lost){
    block(m,grey,0,H,r-.37,width,.44,.81,i)
    block(m,i%2?grey:deep,width*.19,H+.31,r-.38,width*.52,.43,.67,i+1)
    if(i%3)weed(m,.13,H+.35,r+.05,width,2.13,i)
   }else{
    m.box('granite',grey,0,H-.54,r-.1,width+.13,.49,.82)
    m.beam('dressed',grey,[0,-1.38,r*.82],[0,.11,r],.41,.55)
    if(i%2===0)block(m,salt,0,H+1.33,r-.32,width,.26,.93,i)
    if(i%3)weed(m,0,H-.09,r+.33,width,2.63,i)
   }
  }
 }
}

// A mast stepped into the watch floor, with a torn square sail
// still bent to the yard. The stays are belayed to the merlons.
function rig(b,r,stage){
 const at=(u,v)=>[r*(2.39*u-1.76+.19*v),r*(1.23+.52*u-.18*sin(PI*u)-v*(.79+.21*cos(6*u))),r*(.13+.39*sin(PI*v)+.13*sin(13*u+v))]
 const step=[-.09*r,-2.74,0],head=[-.74*r,2.1*r,.07*r]
 if(!stage){
  b.tube('oak',tar,[step,[-.48*r,r,0],head],t=>r*(.097-.058*t),7)
  b.tube('oak',drift,run(8,t=>at(t,0)),r*.052,6)
  for(let i=0;i<15;i++){
   if(i===3||i===12)continue
   const u=i/15,v=u+1/15
   for(let j=0;j<3;j++){
    const a=j*.26,t=j===2?.96-.37*sin(i*7)**2:a+.26
    const q=[at(u,a),at(v,a),at(v,t),at(u,j===2?t+.13*cos(i):t)]
    const c=i===0||i===14?0x92a492:i%5===1?0x28605e:0x294349
    b.face('canvas',c,...q,.62)
    b.face('canvas',c,...q.reverse(),.49)
   }
  }
 }else if(stage===1){
  for(const f of sides){
   const P=[f*r,.76,0]
   b.cord([P,head,at(f<0?0:1,0),P],.068,rope,5)
   b.cord([[0,.8,f*r],head],.064,rope,4)
  }
  for(let j=0;j<4;j++)b.cord([at(j/3,0),at(j/3,.57),at(j/3,1.12)],.024,rope,4)
 }
}

export function tower(b,r,h,style,l,stage,foot=min(-.5,-b.y-1.6)){
 const lost=style==='fallen',whole=style==='whole',n=16,R=r*cos(PI/n)
 const y=lost?h*.57:h-2.4
 if(!stage){
  b.facets('granite',deep,0,foot,0,r*1.12,2-foot,r,n,false,.34)
  b.facets('granite',grey,0,2,0,r,y-2,r,n,true,.51)
  if(!lost)b.facets('granite',grey,0,y-.84,0,r,.86,r*1.16,n)
 }
 crown(b.at(0,y,0),lost?R:R*1.16,lost?h*.43:whole?2.4:2.02,!whole,stage)
 if(whole)rig(b.at(0,h,0),r,stage)
 if(!stage)return
 // On the great stair the vanished ground floor of the watch
 // is still visible. Hang the catch between its old beam sockets.
 if(!whole&&!lost&&foot<-6){
  const a=b.at(0,.31,R+.66)
  if(stage===1){
   a.box('oak',tar,0,0,0,1.49*r,.29,.32)
   for(const f of sides){
    const x=f*r*.56
    a.beam('oak',drift,[x,-1.36,-1.49],[x,0,.16],.26)
    a.box('oak',tar,x,-.09,-.53,.32,.41,1.72)
    a.cord([[x,0,.13],[x,-1.64,.13]],.045,rope)
    float(a,x,-1.64,.13,.34)
   }
   net(a.at(0,.09,.19),r*1.06,2.13,.83)
  }else{
   // The low cut ends where the water once came through the keep.
   const mark=b.at(0,-4.98,R+.59)
   mark.box('oak',tar,0,0,-.17,2.23,.23,.55)
   for(let i=-4;i<=4;i++){
    const x=i*.224
    mark.beam('oak',i%3?tar:drift,[x,-1.36,.04],[x+.19,.22+.33*cos(i*4),.03],.21,.14)
   }
   mark.beam('oak',drift,[-1,-1.06,.18],[1,.15,.18],.16,.11)
   weed(mark,0,.19,.17,1.83,1.74,14)
   for(let i=-3;i<=3;i++){
    const m=b.at(0,-3.32,0,i*tau/n).at(0,0,R+.16)
    block(m,i%2?grey:deep,0,0,0,r*.42,.48,.49,i)
    weed(m,0,.21,.27,r*.46,1.46,i)
    if(i%2)block(m,grey,.27,.42,-.09,r*.34,.47,.57,i+1)
   }
  }
 }
 if(stage===1){
  b.facets('dressed',grey,0,1.68,0,r*1.08,.47,r*1.04,n)
  b.facets('dressed',grey,0,y-.6,0,r*1.055,.34,r*1.06,n)
 }
 for(let i=0;i<n;i++){
  const m=b.at(0,0,0,i*tau/n).at(0,0,R)
  if(stage===1){
   if(i%2===0){
    m.beam('granite',grey,[0,foot,r*.116],[0,min(y-.88,7),.025],.88,.62)
    m.box('dressed',grey,0,1.67,.14,1.08,.47,.81)
    if(y>13)arch(m.at(0,y-6.1,0),.46,2.42,i%6===0)
   }else{
    arch(m.at(0,3.13,0),.39,1.48,i%4===1)
    if(y>21){
     arch(m.at(0,11.1,0),.41,2.22,false)
     arch(m.at(0,19.2,0),.49,2.53,i%4===1)
    }
   }
   weed(m,.09,2.08,.31,1.27,1.91,i)
  }else if(i%2===0){
   if(lost&&i<6){
    // The collapse fans out from the gap, with the biggest stones
    // still against the wall and the chips at the toe of the heap.
    for(let j=0;j<7;j++){
     const t=j/7,a=m.at(.68*sin(i+j*7),0,.39+t*.61,.49*cos(i-j))
     block(a,j%2?deep:grey,0,-.048,0,.89-.57*t,.58-.42*t,.71-.52*t,i+j)
    }
    block(m,grey,-.15,.35,.51,.94,.51,.66,i)
   }
   for(let j=1;j<5;j++)block(m,j%2?grey:deep,0,1.67-j*.43,.29,1.06-.04*j,.44,.59,j+i)
   weed(m,.16,1.69,.59,.93,1.61,i)
  }
 }
 if(stage===1){
  const m=b.at(0,y-1.54,R)
  if(whole){
   b.facets('granite',grey,0,16.7,0,r*1.07,.44,r*1.06,n)
   for(let i=0;i<8;i++){
    const side=b.at(0,17,0,i*PI/4).at(0,0,R*1.09)
    side.beam('oak',tar,[0,-2.71,-.63],[0,.01,1.1],.34)
    side.box('oak',drift,0,0,.46,r*.86,.23,1.47)
    side.box('oak',tar,0,.19,.97,.19,1.46,.18)
    side.cord(run(6,t=>[(t-.5)*r*.99,1.47-1.24*t*(1-t),.97-.51*abs(t-.5)]),.068,rope,4)
    weed(side,0,.104,1.22,r*.84,3.37,i)
   }
  }
  m.box('oak',tar,0,0,.72,1.49*r,.24,2.64)
  for(const f of sides){
   m.beam('oak',drift,[f*r*.51,-2.32,-.51],[f*r*.51,.04,1.85],.26)
   m.box('oak',tar,f*r*.51,0,1.77,.17,1.53,.19)
  }
  m.cord(run(10,t=>[(t-.5)*1.02*r,1.48-1.4*t*(1-t),1.77]),.055,rope,5)
  net(m.at(0,.13,2.06),1.4*r,2.05,.69)
 }
}

export function wall(b,p,l,stage){
 const {w,d,h}=p
 if(!stage)b.box('granite',grey,0,0,0,w,h*.62,d,.45)
 breach(b.at(0,h*.62,0),w,h*.56,d,p.seed,stage)
}

// Each half still has its stem and sheer strake. The saw cut looks
// into the passage, the curved planking turns away into the pier.
function bow(b,f,x,w,h,stage){
 const at=(u,v)=>[f*(x+w*(u*(.69+.69*v)-.83*v*v)),3.04+v*(h-2.8)+1.77*v*(1-u)**3,
  1.84+v*1.12-3.17*u*u*u+.41*sin(v*PI)]
 if(!stage){
  for(let j=0;j<12;j++)for(let i=0;i<6;i++){
   const a=i/6,c=(i+1)/6,u=j/12,v=(j+1)/12
   const q=[at(a,u),at(c,u),at(c,v),at(a,v)]
   if(f<0)q.reverse()
   const col=j>8?verdigris:j===7||j===3?tar:j%2?drift:0x73513a
   b.face('oak',col,...q,.51)
   b.face('oak',tar,...q.reverse())
  }
  b.tube('oak',tar,run(7,t=>at(0,t)),.28,7)
  b.tube('oak',drift,run(8,t=>at(t,1)),.18,6)
 }else if(stage===1){
  for(let i=1;i<=5;i++)b.tube('oak',tar,run(6,t=>at(i/5,t)),.117,5)
  for(const v of [.24,.63,.75,.95])b.tube('oak',v>.7?salt:tar,run(8,t=>at(t,v)),.096,5)
  const a=at(0,1),m=b.at(...a)
  m.tube('oak',drift,[[0,-.45,0],[0,.67,.16],[f*.46,1.14,.27],[f*.91,1.18,.31],[f*1.28,.71,.39]],t=>.31-.18*t,7)
  // Carved pike. The open lower jaw carries a glass fishing float.
  const head=m.at(f*1.27,.68,.41)
  head.tube('oak',drift,[[-f*.61,.42,0],[0,.17,.039],[f*.39,.1,.11],[f*.84,-.23,.12]],t=>.45-.28*t,7)
  head.beam('oak',drift,[0,-.14,0],[f*.78,-.53,.11],.16,.35)
  for(let i=0;i<4;i++){
   const x=f*(i*.14+.24)
   head.facets('dressed',salt,x,-.41-i*.049,.19,.026,.21,.065,5)
   head.beam('brass',verdigris,[x,.26,.06],[x-f*.23,.93-i*.12,.09],.09,.13)
  }
  head.facets('brass',iron,0,.044,.39,.197,.26,.21,9)
  head.facets('fire',0x38ae86,0,.09,.53,.109,.14,.11,7)
  head.cord([[f*.73,-.51,.14],[f*.73,-1.36,.14]],.05,rope)
  float(head,f*.73,-1.36,.14,.32)
  for(let j=1;j<6;j++)weed(b,...at(j/6,.73),.61,1.72,j)
 }
}

export function recovered(b,s,k){
 if(!k){
  b.box('rock',deep,0,-.53,0,1.43*s,1.52,1.64)
  anchor(b.at(0,.74,-.85),s)
 }
 if(k===1){
  for(const f of sides){
   const x=(.19*1.29+.58*f)*s,y=.74+s*(1.41-.11*f)
   float(b,x,y,-.19,.49)
   weed(b,x,y,-.12,.72,1.62,f+4)
  }
 }
}

// The bell boats used their keel for a roof once the current rolled
// them. The iron stock still holds the rudder at the high end.
export function bellShip(b,{w,d,f,broken},stage){
 const y=broken?-.86:-.48,h=broken?2.34:2.88
 const m=b.at(0,y,0)
 hull(m,w,d,h,f>0?0x72513e:0x655343,stage,broken)
 const mast=broken?3.8:6.8+f*.61
 const at=t=>[f*(.34+t*1.14),mast*t,1.06-.88*t]
 if(!stage){
  b.tube('oak',tar,[at(-.9),at(.5),at(1)],t=>.24-.15*t,9)
  b.tube('oak',drift,[at(1),[f*1.6,mast+.47,.12]],t=>.11-.1*t,5)
  if(!broken){
   // One cross-yard survives on each side of the deep channel.
   // The Gral hang long split lengths of blue sailcloth there.
   for(const s of sides){
    const edge=(i,k)=>[s*(1.93+.42*sin(i*.38)+k),mast-.77-i*.5,.35+.17*sin(i*.61)]
    for(let i=0;i<8;i++){
     const r=j=>j>5?.59-(j-5)*.14:.59
     const a=edge(i,0),p=edge(i,-r(i)),c=edge(i+1,-r(i+1)),q=edge(i+1,0)
     const dye=i===2?salt:i===3?verdigris:0x175c78
     b.face('canvas',dye,a,p,c,q)
     b.face('canvas',dye,a,q,c,p)
    }
   }
   b.beam('oak',drift,[-2.15,mast-.78,.35],[2.15,mast-.78,.35],.18)
   b.cord([[-1.77,.48,1],at(.74),[1.77,.43,1]],.068,rope)
   b.cord([at(.91),[0,2.74,-1.82],[0,2.22,-3.71]],.048,iron)
  }
  // Splintered frames show through the missing last strakes.
  for(const side of sides)for(let i=0;i<5;i++){
   const z=(broken?1.7:2.39)+.48*i,x=side*(1.82-.18*i)
   const top=broken?.92+.4*sin(i*5+f):2.26+.22*sin(i*11)
   b.tube('oak',i%2?tar:drift,[[x,-5,z],[x,.13,z],[x*.82,top*.74,z],[x*.54,top,z+.12]],.128,5)
  }
 }else if(stage===1){
  if(!broken){
   bells(b.at(0,mast-.78,.35),4.23,.63,5,stage)
   net(b.at(0,2.37,3.87),2.72,2.9,.55)
  }
  const lamp=at(.87)
  b.beam('oak',drift,lamp,[0,lamp[1],.86],.132)
  float(b,0,lamp[1],.86,.48)
  anchor(b.at(0,-.39,4.19),broken?.89:1.42)
  for(const s of sides)weed(b,s*.98,broken?.64:1.85,3.9,.76,1.55,3*f+s)
  for(let j=0;j<6;j++)b.round('hemp',rope,...at(.76+j*.011),.16,.051,.155,7)
 }else if(!broken)bells(b.at(0,mast-.78,.35),4.23,.63,5,stage)
}

export function wreck(b,p,stage){
 const tall=p.facing*p.a>0,h=tall?9.3:6.5
 const m=b.at(0,-4.3,0)
 for(const f of sides)bow(m,f,1.84,2.16,h,stage)
 if(!stage){
  m.beam('oak',tar,[0,1.28,0],[1.74,h+4.67,0],.38)
  m.beam('oak',drift,[-2.65,h+2,0],[4.7,h+1.2,0],.23)
  m.cord([[0,2,-1],[1.74,h+4.67,0],[1,h,1]],.076,rope)
 }
 if(stage===1)bells(m.at(1,h+1.62,0),6,.83,4,stage)
}

export function gate(b,p,l,stage){
 const {opening,w,h,d}=p,k=opening/2,W=w/2-k
 if(stage===1){
  noticeBoard(b,p)
  const y=h-(p.style==='timber'?.74:p.style==='castle'?2.19:.77)
  b.box('oak',tar,0,y-.55,1.83,4.79,1.12,.43)
  for(const f of sides){
   b.box('brass',verdigris,0,y+.51*f,2.055,4.92,.084,.069)
   b.beam('oak',drift,[f*1.8,y,1.96],[f*(k+.47),h-.73,.38],.172)
  }
 }
 for(const f of sides){
  const x=f*(k+W*.5)
  if(!stage){
   b.box('granite',grey,x,-.36,0,W,h-.65,d,.45)
   b.box('granite',grey,x,2.68,0,W+.22,.44,d+.37)
   b.beam('oak',tar,[x,2.91,-1.28],[f*.63,h-.92,-1.28],.58)
  }
  bow(b,f,k+.26,W,h+2.6+.47*f,stage)
  if(stage===1){
   for(let j=0;j<6;j++)block(b,j%2?grey:deep,x,j*.45,1.66,W-.05,.47,.34,j+f)
   b.beam('oak',tar,[f*(k+.42),3.87,1.4],[f*(k+.42),3.87,2.92],.2)
   float(b,f*(k+.42),3.78,2.71,.46)
   weed(b,x,3.14,1.93,W,1.14,5+f)
  }else if(stage===2&&f<0)anchor(b.at(x-.28,0,1.94),min(1.48,W*.61))
 }
 walk(b.at(0,h-.67,.77),opening+1.33,0,.71,stage)
 bells(b.at(0,h-.42,1.87),opening+1,h<7?.38:.94,3,stage)
}

// Eleven steps on the oldest stair in Drowned Reach. Two strings of
// recovered glass keep the count, even when snow covers the pavement.
function firstStair(b){
 const blue=0x134059,polish=0xc48f4b
 for(const f of sides){
  const m=b.at(f*3.57,0,0)
  m.beam('brass',verdigris,[0,3.78,.13],[0,3.78,.92],.114)
  m.beam('brass',verdigris,[0,3.22,.12],[0,3.79,.86],.074)
  float(m,0,3.82,.89,.45)
  for(let j=0;j<3;j++){
   const y=1.28+j*.33
   m.box('brass',polish,0,y,.18,.32+j*.23,.082,.08)
  }
  b.box('brass',verdigris,2.24*f,.07,.32,.18,4.43,.24)
  for(const y of [.24,.53,2.89,3.61,4.18])b.box('brass',polish,2.24*f,y,.32,.29,.115,.33)
  b.beam('dressed',salt,[f*2.28,4.53,.29],[0,5.85,.29],.28,.71)
  b.beam('brass',verdigris,[f*2.33,4.72,.29],[0,6.04,.29],.13,.79)
 }
 for(let j=-5;j<=5;j++){
  const x=j*.4,h=1.42-.22*abs(j)
  b.box('oak',blue,x,4.22,.22,.405,h,.33)
  b.box('brass',polish,x,4.11+h*.82,.4,.403,.125,.09)
  b.box('brass',verdigris,x,4.28,.4,.079,.076,.11)
 }
 b.box('brass',polish,0,4.21,.42,4.51,.082,.12)
}
export function monument(b,p,l,stage){
 const q=greatHall(l.port.id,l.port.kind,p.landmark)
 const {w,d,t,X,Z,door,towers}=q,h=q.h,m=b.at(q.x,0,0)
 if(!stage){
  m.box('granite',grey,0,0,-d/2+t/2,w,h,t)
  for(const f of sides){
   m.box('granite',grey,f*(X+w/2)/2,0,0,w/2-X,h,2*Z)
   m.box('granite',grey,f*(door+w)/4,0,d/2-t/2,(w-door)/2,h,t)
  }
  m.box('granite',grey,0,3.95,d/2-t/2,door,h-3.95,t)
  if(q.open)for(const f of sides){
   const a=m.at(0,h,0,f<0?PI:0)
   a.face('granite',grey,[-w/2,0,d/2],[w/2,0,d/2],[0,q.rise,d/2])
   a.face('oak',tar,[w/2,0,d/2],[w/2,0,-d/2],[0,q.rise,-d/2],[0,q.rise,d/2])
  }
  else m.box('boardwood',tar,0,h-.14,0,w,.19,d)
 }else portal(m,l,d,stage)
 for(let i=0;i<4;i++){
  const len=i%2?d:w,z=(i%2?w:d)/2,a=m.at(0,0,0,i*PI/2).at(0,0,z)
  breach(a.at(0,h,-.54),len-(i%2?2.12:0),i===2?9:4.8,1.08,i+643,stage)
  if(stage!==1)continue
  a.box('granite',grey,0,h-.54,0,len+.36,.61,.78)
  for(const f of sides){
   const x=f*len*.34
   a.beam('granite',grey,[x,0,.57],[x,h,.071],1.32,1.12)
   a.box('dressed',grey,x,1.25,.53,1.62,.59,1.51)
   weed(a,x,h,.42,3.1,3.72,i+f)
   if(!i){
    const u=f*w*.455
    a.beam('oak',tar,[u,h-1.87,-.16],[u,h+.27,1.12],.36)
    a.box('oak',drift,u,h-.15,.47,.38,.34,1.71)
    a.box('brass',iron,u,h-.24,.99,.46,.58,.22)
    if(w>14)arch(a.at(f*3.57,.93,0),.77,2.94,false)
    if(f>0&&l.port.id==='white')firstStair(a)
   }
  }
  for(let j=-1;j<=1;j++)arch(a.at(j*len*.145,max(4.78,h*.43),0),len*.052,h*.32,j!==1)
 }
 for(const [i,[x,z,r]] of towers.entries()){
  tower(b.at(x,0,z),r,i?max(12,h*1.21):h+18,i?'fallen':'whole',l,stage,-.32)
 }
 bells(m.at(0,h+.19,d*.5+.96),w*.91,2.52,5,stage)
 if(towers.length<2)return
 const [[x,z,r]]=towers,[u,v,R]=towers.at(-1)
 const dx=u-x,dz=v-z,span=hypot(dx,dz),a=atan2(-dz,dx)
 const line=b.at(x,0,z,a),length=span-r-R+1.1
 const A=h+11.8,B=max(12,h*1.21)+.64
 // Begin and end on the surviving shoulders of the two towers.
 const bridge=line.at(r-.55+length*.5,A,0)
 walk(bridge,length,B-A,1.27,stage)
 if(stage===1){
  for(const f of sides){
   const u=f*(length/2-.11),y=f<0?0:B-A
   bridge.box('oak',tar,u,y-.31,0,2.89,.31,2.42)
   if(f>0)for(const k of sides)bridge.beam('oak',tar,[u,y,k*.79],[u+.41,y-6.41,k*.79],.42)
   for(const k of sides){
    bridge.box('oak',drift,u,y,k*.83,.21,2.24,.21)
    bridge.beam('oak',tar,[u,y-.18,k*.79],[u+f*2.3,y-3.24,k*.79],.3)
   }
  }
  // The mast is skew to the span on an offset terrace.
  const tip=[r*(-.74*cos(a)-.07*sin(a)),h+18+2.1*r,r*(-.74*sin(a)+.07*cos(a))]
  for(const f of sides)line.cord(run(18,t=>[tip[0]+(span-R+.44-tip[0])*t,tip[1]+(B+2.12-tip[1])*t-(16+f*9)*t*(1-t),tip[2]*(1-t)+f*.83*t]),.079,rope,5)
 }
}
