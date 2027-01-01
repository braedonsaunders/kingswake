// The same timber and the same craft travel from a house to its market
// stall and yard. Dimensions belong to the plan, even in a mixed street.
const {PI,sin,cos}=Math
const sides=[-1,1]
const styles={
 human:[0x694330,0xa27649,0xb5976e,0xdb8733],
 elf:[0xb19260,0xd3b884,0x6d7844,0x60b874],
 dwarf:[0x4a3530,0x95734e,0x774334,0xed8e39],
 orc:[0x462c20,0xc0a47b,0x895231,0xdf6424],
 vesk:[0x80613a,0xc1a05d,0xb79961,0xb5b146],
 gral:[0x493e36,0x8a7960,0x6a776c,0x42a783],
 krell:[0x5e4540,0xc5aa83,0x97644e,0xe0a14a]
}

function lamp(style,b,x,y,z,glow=1.8,s=1){
 const {id,wood,rim,light}=style,m=b.at(x,y,z),iron=0x312924
 const ring=(v,r,h,t,c,n=8)=>m.facets('oak',c,0,v*s,0,r*s,h*s,t*s,n)
 const rod=(a,c,r,col=iron)=>m.beam('oak',col,a.map(v=>v*s),c.map(v=>v*s),r*s)
 const orb=id==='gral',leaf=id==='elf',square=id==='dwarf'||id==='human'
 const n=orb?8:6
 if(square){
  const w=id==='dwarf'?.31:.24
  // Leave the basket open so the flame is visible between its bars.
  ring(-.49,.046,.15,.043,0xf2d699,6)
  if(b.batches.fire)m.facets('fire',light,0,-.34*s,0,.048*s,.145*s,.004*s,5)
  ring(-.52,w*.47,.055,w*.63,iron,6)
  for(const f of sides)rod([f*w*.5,-.47,w*.5],[-f*w*.5,-.24,w*.5],.021)
  m.box('oak',iron,0,-.54*s,0,(w+.08)*s,.064*s,(w+.08)*s)
  for(const f of sides)for(const k of sides)rod([f*w/2,-.51,k*w/2],[f*w/2,-.18,k*w/2],.036)
  ring(-.21,.24,.18,.042,iron,4)
  if(id==='dwarf')for(const h of [-.29,-.41])m.box('oak',rim,0,h*s,0,.35*s,.032*s,.35*s)
 }else{
  const r=orb?.192:leaf?.115:.16
  for(const [u,a,v,c] of [[-.5,.32,-.32,1],[-.32,1,-.15,orb?.4:.78]])
   m.facets(b.batches.fire?'fire':'oak',light,0,u*s,0,r*a*s,(v-u)*s,r*c*s,n,false,b.batches.fire?.44:2.1)
  ring(-.18,r*.97,.15,.035,wood,n)
  ring(-.54,.031,.081,r*.59,rim,n)
  for(let i=0;i<n;i+=2){
   const a=2*PI*i/n,at=(k,v)=>[r*k*sin(a),v,r*k*cos(a)]
   rod(at(.42,-.51),at(1.1,-.32),.021,wood)
   rod(at(1.1,-.32),at(leaf?1.57:1,id==='orc'||leaf?.05:-.13),.023,id==='orc'?rim:wood)
  }
  if(id==='vesk'||orb)ring(-.35,r*1.08,.041,r*1.08,wood,n)
  if(id==='krell')for(const f of sides)rod([0,-.51,0],[.14*f,-.72,0],.05,rim)
 }
 ring(-.08,.026,.11,.026,iron,5)
 m.effect('wick',0,-.34*s,0,.067*s,.162*s)
 if(glow)m.effect('halo',0,-.32*s,0,glow)
}

const sets={}
for(const [id,[wood,rim,cloth,light]] of Object.entries(styles)){
 const style={id,wood,rim,cloth,light}
 style.candle=lamp.bind(null,style)
 sets[id]=style
}
export const fittings=id=>sets[id]||sets.human

// Flattened rushes, the ends straggling beyond the two binding cords.
export function rushes(m,x,y,z,w,d,seed=1){
 const n=Math.ceil(d/.067),dy=d/n
 for(let i=0;i<n;i++){
  const v=z+i*dy-d/2,t=sin(i*5.26+seed),u=x+w*.47+.06*t,l=x-w*.47+.08*cos(i*2.41)
  m.face('oak',[0x9d7848,0xb38d56,0x917545,0x866332][i%4],[l,y,v+dy],[u,y+.003,v+dy],[u,y,v],[l+.03*t,y,v],.66+.14*t)
 }
 for(const f of sides)m.box('oak',0x68482b,x+w*.37*f,y+.004,z,.024,.009,d+.036)
}

// The hood starts high enough to leave the coals in sight from the door.
export function cookfire(m,h,w=1,stone=0x80705b){
 const r=w*.48
 m.box('stone',stone,0,0,0,w,.16,.92*w)
 for(const f of sides)m.box('stone',stone,f*(r-.07),.14,-.084,.16,1.09,.61*w)
 m.box('oak',0x241d17,0,.14,-.32*w,w-.22,1.08,.14)
 m.box('stone',stone,0,1.19,-.07,w+.074,.23,.76*w)
 m.box('stone',stone,0,1.4,-.18,w*.62,Math.max(.2,h-1.4),.48*w)
 m.box('oak',0x503321,0,1.36,.25*w,w+.17,.106,.23)
 for(const f of sides)m.beam('oak',0x443225,[-.27*w,.19,.15*f],[.29*w,.23,-.12*f],.1)
 m.put('embers',0,.182,0,0,[.65*w,.67,.78*w])
 m.fire(0,.23,0,.53*w,.51,{n:4,depth:.21,halo:1.85})
 m.put('cauldron',0,.59,0,.36,.72)
 m.box('oak',0x302824,0,.83,0,.024,.37,.025)
}

// Knees and hanging work sit between the cross beams. Keep both aisles
// clear, including the return beside an end bar.
export function rafters(b,w,d,h,style){
 const {id,wood,rim,cloth}=style,X=w/2-.44,Z=d/2-.49
 for(const f of sides){
  const m=b.at(0,0,f*Z,f<0?0:PI)
  for(const s of sides){
   const x=s*(X-.22)
   if(id==='elf'){
    for(let i=0;i<3;i++){
     const branch=[]
     for(let j=0;j<=6;j++){
      const a=j*PI/12
      branch.push([x-s*(1-Math.cos(a))*(2.64-i*.62),h-1.94+Math.sin(a)*(1.7-i*.15),.065+.043*i])
     }
     m.tube('oak',i===1?cloth:rim,branch,t=>.081-.044*t,6)
    }
    for(let i=0;i<7;i++)m.put('herbs',x-s*(.46+i*.191),h-.89-.12*cos(i*1.6),.11,i,.59+.25*sin(i))
   }else if(id==='dwarf'){
    for(let j=0;j<4;j++)m.box('stone',wood,x-s*.12*j,h-1.27+.24*j,0,.71+.24*j,.24,.46)
    m.beam('oak',0x251d19,[x,h-1.43,.251],[x-s*1.58,h-.21,.251],.142)
    for(let j=0;j<5;j++)m.box('oak',rim,x-s*.35*j,h-1.44+.27*j,.327,.065,.069,.044)
   }else if(id==='orc'||id==='krell'){
    // Tusk or split pinion lashed through the wall plate.
    for(let j=0;j<4;j++){
     const u=x-s*(.27+j*.45),a=h-.36
     m.tube('oak',rim,[[u,a,0],[u,a-.34,.12],[u+s*.19,a-.6,.24],[u+s*.41,a-.76,.28]],t=>(id==='orc'?.144:.083)*(1-t*.96),7)
     if(id==='krell')m.face('oak',cloth,[u,a,0],[u+s*.47,a-1.15,.21],[u-s*.18,a-.84,.12])
    }
   }else if(id==='gral'){
    m.beam('oak',wood,[x,h-1.32,0],[x-s*2.14,h-.24,.12],.19)
    for(let j=0;j<3;j++)m.put('buoy',x-s*(.53+.45*j),h-.88+.11*j,.16,j,.76,0x4d8b74)
    m.put('coil',x-s*.74,h-.91,.17,0,.79,null,PI/2)
   }else if(id==='vesk'){
    for(let i=0;i<12;i++){
     const u=x-s*i*.16
     m.beam('oak',i%3?rim:wood,[u,h-.99+.21*sin(i*.5),.05],[u,h-.21,.04],.135,.064)
    }
    for(let j=0;j<2;j++)m.box('oak',wood,x-s*.88,h-.48-.22*j,.097,2,.046,.047)
   }else{
    m.beam('oak',wood,[x,h-1.16,.02],[x-s*1.05,h-.25,.04],.174)
    m.box('oak',rim,x,h-1.2,.02,.24,1.01,.2)
   }
  }
 }
}

export function trestle(b,x,w,h,style){
 const {id,wood,rim}=style
 if(id==='dwarf'){
  b.box('stone',wood,x,.013,0,.25,h-.03,w*.69)
  for(const y of [.08,h-.16])b.box('oak',0x2c211a,x,y,0,.31,.097,w*.81)
 }else{
  for(const f of sides){
   b.beam('oak',wood,[x,0,f*w*.44],[x,h,f*w*(id==='orc'?-.23:.24)],id==='elf'?.081:.13)
   if(id==='elf')b.beam('oak',rim,[x,.23,f*w*.36],[x,h-.02,-f*w*.32],.05)
  }
 }
 b.box('oak',wood,x,h-.084,0,.15,.1,w*.97)
 b.box('oak',rim,x,.129,0,.177,.112,w*.84)
}

// Each panel stops on the surveyed posts. The rails follow the slope.
export function boundary(b,style,a,e){
 const {id,wood,rim}=style
 const p=(t,y)=>[a[0]+t*(e[0]-a[0]),a[1]+t*(e[1]-a[1])+y,a[2]+t*(e[2]-a[2])]
 const bar=(t,y,u,z,r,c=wood)=>b.beam('oak',c,p(t,y),p(u,z),r)
 if(id==='vesk'||id==='human'){
  for(let j=0;j<5;j++)bar(0,.14+j*.16,1,.19+j*.16,.092,j%2?wood:rim)
  for(let j=1;j<5;j++)bar(j*.2,0,j*.2+.02,id==='vesk'?1.14+.14*sin(j*2):.91,id==='vesk'?.119:.064)
 }else if(id==='gral'){
  for(const y of [.38,.94])b.tube('oak',rim,[p(0,y),p(.5,y-.19),p(1,y)],.035,5)
  for(const t of [.22,.78])b.facets('oak',0x508076,...p(t,.72),.094,.18,.086,7)
 }else if(id==='dwarf'){
  for(const h of [.11,.44,.8])bar(0,h,1,h,.22)
  bar(.47,0,.47,.99,.131,rim)
 }else if(id==='orc'){
  for(let i=0;i<7;i++){
   const x=(i+.5)/7,y=.77+.16*sin(i*4)
   bar(x,0,x,y,.17)
   b.facets('oak',rim,...p(x,y),.12,.3,.012,4)
  }
 }else{
  for(const f of sides){
   const t=f>0?0:1
   bar(t,.86,.5,.21,.075,rim)
   if(id==='elf')bar(t,.23,.5,.83,.066)
   else bar(t,.3,.5,1.17,.077)
  }
  bar(0,.88,1,.88,.075)
 }
}

// What crowns a stall can be seen over the heads of a crowd.
export function marketFrame(b,style,half=1.78){
 const {id,rim,wood}=style
 for(const f of sides){
  const m=b.at(f*half,2.32,1.12)
  if(id==='krell'){
   // Pinions spread away from the upright.
   for(let i=0;i<5;i++){
    const h=.69-i*.113
    m.beam('oak',rim,[0,-.24,.018],[f*(.21+i*.121),h,.08],.057,.081)
   }
   m.box('oak',wood,0,-.18,0,.31,.21,.22)
  }else if(id==='orc'){
   for(const s of sides)m.tube('oak',rim,[[0,-.25,0],[s*.14,.16,.1],[s*.39,.59,.23]],t=>.109*(1-.98*t),6)
  }else if(id==='dwarf'){
   for(const y of [-1.57,-.75,-.13])m.box('oak',0x322722,0,y,-.12,.24,.21,.29)
   m.beam('oak',wood,[0,-.66,0],[-f*.68,.03,0],.165)
  }else if(id==='elf'){
   const arc=Array.from({length:13},(_,i)=>[-f*(half-half*cos(i*PI/24)),-.63+.96*sin(i*PI/24),.06])
   m.tube('oak',rim,arc,.071,7)
   for(let i=1;i<5;i++)m.put('herbs',-f*i*.35,-.21,.016,i,.68)
  }else if(id==='gral'){
   m.put('buoy',0,-.53,.04,f,1.21,0x477766)
   m.cord([[0,.07,0],[0,-.47,.04]],.024)
  }else if(id==='vesk'){
   for(let i=0;i<9;i++)m.beam('oak',rim,[0,-.31,0],[(i-4)*.071,.55-.03*Math.abs(i-4),.17],.056)
  }else{
   m.beam('oak',wood,[0,-.58,-.11],[-f*.69,.02,0],.096)
   m.box('oak',rim,0,-.025,0,.15,.22,.41)
  }
 }
}

// A knee between a post and a plate. Both the joiner and the mason use
// this cut. x is the post, y the underside of the plate, f points in.
export function knee(style,beam,x,y,z,f,w,h,d){
 const {id,wood,rim}=style
 let step=0
 const rib=(a,b,c,e,r,tint=wood)=>beam(tint,[x+f*a*w,y-b*h,z],[x+f*c*w,y-e*h,z],d+.002*step++,r)
 if(id==='elf'){
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const a=i*PI/10,b=a+PI/10,t=j?.61:1
   rib((1-cos(a))*t,1-sin(a)*t-j*.044,(1-cos(b))*t,1-sin(b)*t-j*.044,.089-i*.009,j?wood:rim)
  }
 }else if(id==='dwarf'){
  for(let i=0;i<3;i++)rib(0,.72-.27*i,.42+.29*i,.72-.27*i,.28*h,i===1?rim:wood)
 }else if(id==='orc'){
  rib(0,1,.95,0,.19)
  rib(.07,0,.16,.37,.14,rim)
  rib(.16,.34,.41,.59,.104,rim)
  rib(.39,.58,.71,.68,.065,rim)
 }else rib(0,1,1,0,.154)
}
