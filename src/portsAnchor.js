import {windowBox} from './portsGreens.js'
import {balance,ironPike} from './portsTrades.js'
import {chain} from './portsFronts.js'
import {infill} from './peoples/krell.js'
import {net,float} from './peoples/gralWreck.js'
import {washing} from './portsYards.js'
import {streetRandom} from '../shared/streets.js'
// High-Anchor. Keep the lower shell in the same batch as the house. The
// joinery and contents stream independently, like the hall behind the keep.
import {sides,oak,honey,iron,brass,soot} from './portsMason.js'
import {entry,light} from './portsStreet.js'
import {furnishRoom} from './settle/rooms.js'

export function homeFront(b,p,l,k){
 const {door,ceiling:h}=p.inside,X=p.w/2,Z=p.d/2,wing=X-door/2
 if(!k){
  const m=l.style.id==='elf'?'oak':'granite',c=m==='oak'?oak:l.rock
  b.box(m,c,0,-.1,-Z+.075,p.w,h+.1,.15)
  for(const f of sides){
   b.box(m,c,f*(X-.075),-.1,0,.15,h+.1,p.d-.3)
   b.box(m,c,f*(X-wing/2),-.1,Z-.075,wing,h+.1,.15)
  }
  b.box(m,c,0,2.65,Z-.075,door,h-2.65,.15)
  b.box('oak',soot,0,h-.12,0,p.w-.3,.12,p.d-.3)
 }
 entry(b,0,Z+.11,door,2.65,k,l.dye,p)
}
export function homeRoom(b,p,l){
 const {w,d,seed}=p,{door,ceiling:h}=p.inside
 const sp={w,d,h,door,race:l.style.id,wood:l.style.wood,stone:l.rock}
 const window=at=>({kind:'window',at,w:1.03,y0:1.18,y1:2.28})
 const front=[{kind:'door',at:0,w:door,y0:.08,y1:2.71},window(-3.75),window(3.75)]
 furnishRoom({},b.at(0,-.052,0),{type:'house',id:seed},sp,{
  seed:seed%65521,place:{id:'crown'},ridge:0,frontGable:true,holes:{front,back:[window(-1.48)],left:[window(2.43)],right:[window(-2.45)]},
  hearth:{x:w/2-1.07,z:-d/2+1.07},look:{wallStyle:'plaster',trim:l.style.rim}
 })
 homeWork(b.at(0,.028,0),p.inside,l.style)
}

const {PI,sin,cos}=Math
const fir=0x51372b,green=0x305355,cream=0xe9d4a4,rust=0x8c4932
const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// The quay scales used to stand under the bins. One smaller scuttle here,
// fed from above, leaves both sides of the weighing aisle open.
function bin(b){
 b.box('oak',honey,0,2.08,0,1.55,1.06,1.65)
 for(let j=0;j<4;j++){
  const m=b.at(0,0,0,j*PI/2),w=j%2?.825:.775,d=1.6-w
  m.face('oak',oak,[-.21,1.3,.21],[.21,1.3,.21],[w,2.08,d],[-w,2.08,d])
  for(const y of [2.08,2.93])m.box('plain',iron,0,y,d,w*2,.095,.046)
  for(const x of [-.5,0,.5])m.box('oak',fir,x,2.17,d,.042,.76,.025)
 }
 for(const f of sides)for(const t of sides){
  b.box('oak',fir,f*.69,0,t*.73,.16,2.2,.16)
  b.box('plain',iron,f*.69,.04,t*.73,.19,.26,.19)
 }
 b.box('plain',iron,0,1.13,0,.46,.19,.46)
 b.beam('oak',honey,[0,1.17,0],[0,.87,.94],.42,.22)
 b.put('sack',0,0,1.13,.2,1.12)
 b.put('grain',.48,0,1.19,.55,.78)
 b.put('sack',-.42,0,-1.19,1,.94)
}
// Battened counter from the old parcels desk.
function counter(m,y,w){
 m.box('oak',green,0,.08,0,w-.13,y-.19,1.03)
 m.box('oak',oak,0,y-.11,0,w,.11,1.23)
 for(const f of sides){
  m.box('oak',fir,0,.03,f*.51,w-.08,.12,.12)
  for(let j=-3;j<=3;j++)m.box('oak',honey,j*(w-.16)/6,.13,f*.52,.046,y-.24,.04)
 }
}
function weigh(b,p,k){
 if(!k){
  for(const [x,z] of p.solids.slice(0,8))b.box('oak',fir,x,0,z,.25,3.75,.25)
  for(const f of sides){
   const m=b.at(0,0,0,f===1?0:PI)
   m.face('slate',green,[0,5.7,7.9],[2.72,3.56,7.9],[2.72,3.56,-7.9],[0,5.7,-7.9])
   m.face('oak',oak,[0,5.59,-7.9],[2.72,3.45,-7.9],[2.72,3.45,7.9],[0,5.59,7.9])
   m.box('oak',fir,2.7,3.33,0,.16,.28,15.86)
  }
  b.box('oak',fir,0,5.57,0,.22,.23,16.37)
 }else if(k===1){
  for(const z of [-7.92,-7,-2,2,7,7.92]){
   b.box('oak',fir,0,3.37,z,4.38,.21,.2)
   b.box('oak',oak,0,3.53,z,.19,2.09,.18)
   for(const f of sides){
    b.beam('oak',oak,[0,5.59,z],[2.78*f,3.41,z],.21)
    b.beam('oak',honey,[0,3.54,z],[1.41*f,4.43,z],.115)
   }
  }
  for(const [x,z] of p.solids.slice(0,8)){
   b.box('stone',0x948573,x,0,z,.34,.42,.34)
   b.box('plain',iron,x,.41,z,.31,.1,.31)
   for(const f of sides)b.beam('oak',oak,[x,2.52,z],[x,3.47,z+f*.91],.14)
  }
  for(const f of sides){
   b.box('oak',fir,f*1.43,3.41,0,.2,.2,15.84)
   b.lamp(0,3.38,7.92*f,1.28)
  }
  const m=b.at(0,0,-4.45,-PI/2)
  counter(m,.94,3.68)
  bin(b.at(0,0,4.6))
  b.lamp(0,3.36,2)
 }else{
  const m=b.at(0,0,-4.45,-PI/2)
  balance(m)
  m.put('ledger',-.3,.95,-.36,.23,.78)
  m.put('inkwell',.2,.95,-.34,-.28,.9)
  for(const f of sides){
   b.round('brass',brass,0,5.76,7.86*f,.112,.68,.025)
   for(let i=-4;i<=4;i++)b.box('oak',honey,i*.43,3.62,f*7.9,.064,1.84-Math.abs(i)*.34,.07)
  }
 }
}

// A sail stretched between two spars. The cut corner leaves space below
// for the mender and a way through under the head rope.
function sail(b,k){
 const head=t=>6.48-t*1.57-.49*sin(PI*t)
 const at=(u,v)=>[sin(PI*v)*(.32*sin(PI*u)+.046*sin(u*44)),head(u)-v*(3.27-1.7*u),6-12*u]
 if(!k){
  for(const f of sides)b.round('oak',oak,0,0,6*f,.2,f>0?7:5.4,.118,9)
  for(let j=0;j<20;j++)for(let i=0;i<4;i++){
   const x=j/20,X=x+.05,y=i/4,Y=y+.25,c=j<2||j===17?green:i===3&&j===4?0xc4a274:j%2?cream:0xd8c49b
   const a=at(x,y),e=at(X,y),g=at(X,Y),h=at(x,Y)
   b.face('canvas',c,a,e,g,h);b.face('canvas',c,h,g,e,a)
  }
 }else if(k===1){
  for(const y of [0,1])b.cord(curve(20,t=>at(t,y)),.034,0x8a6849)
  for(const f of sides){
   for(const y of [.33,.59,f>0?6.51:4.93])b.round('plain',iron,0,y,f*6,y>1?.15:.212,.12,y>1?.15:.21,9)
   b.lamp(0,2.97,f*5.47,1.12)
   b.beam('oak',fir,[0,3,6*f],[0,3,5.35*f],.11)
  }
  counter(b.at(.26,0,3,PI/2),.91,3.62)
  b.put('barrel',-.31,0,-4.86,.44,1.22)
  b.put('netheap',0,0,-3.33,.3,1.3)
  b.put('coil',.34,0,-4.29,.5,1.14)
 }else{
  for(let i=1;i<20;i++)b.cord(curve(4,t=>at(i/20,t)),.009,0x927959,4)
  const m=b.at(.26,.91,3,PI/2)
  for(let i=0;i<3;i++)m.tube('canvas',i===1?green:cream,[[-1.73,.1+.17*(i===2),-.42+i*.18],[.27+i*.16,.1+.17*(i===2),-.42+i*.18]],.097,10)
  m.box('canvas',cream,-.41,.002,.18,1.93,.019,.73)
  m.put('coil',1.12,0,.03,.78,.96)
  m.put('trowel',.32,.024,.09,-.97,.74)
 }
}

function chains(b,p,k){
 if(k!==1)return
 const winch=p.work==='winch',w=winch?2.66:3.78
 // The stair falls away towards the lake. Sink the seaward feet and
 // keep the pins and winding bars level.
 for(const f of sides)for(const x of sides)b.box('oak',fir,x*(w/2-.23),-.48,.61*f,.21,winch?.91:1.42,.24)
 if(winch){
  b.box('granite',0x796e5d,0,-.44,0,w-.16,.78,1.82)
  b.box('oak',oak,0,.34,0,w,.13,1.92)
  b.put('capstan',0,.47,0,.14,1)
  // Three turns round the drum and down to the chain below the stair.
  b.cord(curve(46,t=>[.294*sin(6*PI*t),.97-.217*t,-.294*cos(6*PI*t)]),.037,0xe2b476)
  b.cord([[0,.753,-.294],[.72,.75,-.294],[.89,.69,-.294],[.94,.58,-.294],[.94,.45,-.294]],.037,0xe2b476)
  b.round('brass',iron,.94,.47,-.294,.183,.052,.19,12)
  b.round('plain',0x211912,.94,.522,-.294,.099,.009,.1,12)
  for(const f of sides)b.box('plain',iron,1.14*f,.325,0,.105,.156,1.94)
  b.put('coil',.85,.47,.37,.15,.79)
  b.put('bucket',-.88,.47,.41,.38,.8)
 }else{
  b.box('oak',oak,0,.81,0,w,.13,1.58)
  for(const f of sides){
   b.box('oak',honey,0,.52,.6*f,3.4,.15,.18)
   b.box('plain',iron,f*1.67,.92,-.61,.27,.22,.27)
   b.box('oak',fir,f*1.67,.89,-.61,.21,1.94,.23)
   b.box('plain',iron,f*1.67,2.62,-.61,.27,.18,.27)
  }
  chain(b,[-1.73,2.6,-.58],[1.73,2.6,-.58],.97,8,0x694134)
  chain(b,[-1.59,1.08,.36],[1.59,1.08,.36],0,6)
  b.put('hammer',1.16,.95,-.22,.44)
 }
}
export function workyard(b,p,k){
 if(p.work==='line'||p.work==='lines')lines(b,p,k)
 if(p.work==='bridge'||p.work==='gallery')galleries(b,p,k)
 if(p.work==='targets'||p.work==='arms')watch(b,p,k)
 if(p.work==='weigh')weigh(b,p,k)
 if(p.work==='sail')sail(b,k)
 if(p.work==='chain'||p.work==='winch')chains(b,p,k)
}

// Cantilever the old fork galleries off the upper frame. The narrow
// cross-streets stay clear all the way through to the curtain wall.
function rail(b,w,n,c){
 b.box('oak',c,0,0,0,w,.12,.15)
 b.box('oak',c,0,.92,0,w,.12,.15)
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*w/n,h=w/n/2
  for(const f of sides)b.beam('oak',c,[x-f*h,.1,0],[x+f*h,.92,0],.065)
  if(!(i%2))b.box('oak',fir,x-h,.1,0,.125,.96,.14)
 }
 b.box('oak',fir,w/2,.1,0,.125,.96,.14)
}
function galleries(b,p,k){
 const east=p.x>0,c=east?green:oak
 if(k===2&&p.work==='gallery'){
  const rng=streetRandom(east?234:87)
  for(const f of sides){
   windowBox(b.at(f*3.72,.9,-.89),rng,{dye:c},1.61)
   for(const i of [-1,0,1]){
    const x=f*(2.51+i*.35),y=2.49+rng()*.27
    b.cord([[x,3.42,-.25],[x,y,-.25]],.013,0xbba37b)
    b.put('herbs',x,y,-.25,rng()*4,1.21,null,PI)
   }
  }
 }else if(p.work==='bridge'){
  if(!k){
   b.box('oak',fir,0,3.57,0,3.86,.28,2.26)
   for(const f of sides)b.box('oak',c,0,5.99,f*.5,3.86,.18,1.28)
  }else if(k===1){
   for(const f of sides){
    const m=b.at(0,3.83,f*1.06)
    rail(m,3.38,4,c)
    for(const t of sides){
     m.box('oak',fir,t*1.42,-.18,0,.19,2.44,.18)
     m.beam('oak',oak,[t*1.65,-1.23,0],[t*.3,-.13,0],.15)
    }
    m.box('oak',oak,0,2.07,0,3.85,.18,.23)
   }
   b.lamp(.34,3.56,0,1.12)
  }
 }else if(k===1){
  const m=b.at(0,3.59,-1.3)
  m.box('oak',fir,0,-.18,.64,9.64,.2,1.54)
  rail(m.at(0,0,1.35),9.48,10,c)
  for(const f of sides){
   rail(m.at(f*4.74,0,.68,PI/2),1.34,1,c)
   for(const u of [1.56,4.47]){
    const x=f*u
    m.beam('oak',c,[x,-1.22,.04],[x,-.13,1.23],.17)
    m.box('oak',fir,x,-.31,.64,.2,.19,1.55)
    m.box('brass',brass,x,-.33,1.35,.21,.24,.12)
   }
  }
  const f=east?1:-1
  m.lamp(-1.55*f,-.32,1.02,.82)
  b.put(east?'urnflowers':'barrel',f*3.97,0,-.84,.45,.92)
  b.put(east?'bucket':'broom',f*3.41,0,-.98,.23,.82)
  m.put('bucket',-3.1*f,.02,.56,.1,.73)
  m.put('basket',-2.3*f,.02,.66,.13)
 }
}

// Nets from the old river wharf. The corks sit on the load-bearing rope.
function drying(m){
 for(let i=-10;i<=10;i++){
  const x=i*.15,h=4.04+.135*x*x
  m.cord([[x,h,0],[x,h-1.31,.17]],.012,0x997951,4)
 }
 for(let j=0;j<10;j++){
  const line=curve(10,t=>{const x=3*t-1.5;return [x,4.04+.135*x*x-j*.145,j*.019]})
  m.cord(line,j?.01:.024,0xbfa77d,4)
 }
 for(let i=-3;i<=3;i++)m.round('oak',honey,i*.44,3.98+.135*(i*.44)**2,0,.068,.15,.061,6)
}
function lines(b,p,k){
 if(k!==2)return
 if(!p.span&&p.work==='line'&&p.x<0&&p.z>-40){
  for(const f of sides){
   const x=1.14*f
   for(const y of [2.36,3.55])b.beam('oak',oak,[x,y,.1],[1.78*f,y,.1],.14)
   b.beam('oak',fir,[x,2.22,.1],[x,4.39,.1],.13)
   b.beam('oak',oak,[x,2.36,.1],[x-.48*f,3.61,.08],.12)
   b.beam('oak',fir,[x,3.55,.1],[x,3.55,.84],.13)
   b.lamp(x,3.5,.74,.92)
  }
  b.box('oak',fir,0,4.31,.08,3.73,.14,.2)
  return drying(b)
 }
 const wide=p.work==='lines',w=p.span||(wide?12.67:3.37)
 const line=t=>[(t-.5)*w,(wide?4.85:4.15)+.42*t-(wide?.89:.46)*sin(PI*t),.55-t*1.1]
 b.cord(curve(14,line),.022,0xd6bd8a)
 washing(b,line,w,streetRandom((p.x*541-p.z*935)|0))
}
function watch(b,p,k){
 if(k!==1)return
 if(p.work==='targets'){
  for(const i of [-1,0,1]){
   const m=b.at(i*2.43,0,0,i*-.07)
   for(const f of sides)m.beam('oak',oak,[f*.57,0,.5],[0,2.24,0],.13)
   m.beam('oak',fir,[0,0,-.7],[0,2.23,0],.17)
   m.box('oak',fir,0,.72,.29,1.4,.17,.21)
   for(let j=0;j<2-i;j++){
    const x=.32*cos(i*6+j*3),y=1.55+.37*sin(i*4+j*5)
    const shaft=m.at(x,y,.42,.17*cos(j*7+i))
    shaft.beam('oak',fir,[0,0,0],[0,.095,.8],.019)
    for(const f of sides)shaft.beam('canvas',f<0?rust:cream,[0,.075,.63],[0,.09+f*.042,.77],.022)
   }
   // Bind the loose ends of each pair of ropes across the edge of the butt.
   const start=i*.59-1.54,straw=[0xdab376,cream,0xe5c388][i+1]
   const rim=(a,r,z)=>[r*cos(a),1.55+r*sin(a),z]
   for(const [r,c,z] of [[.8,oak,.28],[.76,straw,.45],[.54,rust,.48],[.36,straw,.51],[.14,soot,.54]]){
    const ring=curve(20,t=>rim(start+2*PI*t,r,z))
    for(let j=0;j<20;j++)m.face('oak',c,[0,1.55,z],ring[j],ring[j+1])
    if(r===.8){
     m.tube('hemp',honey,ring,.085,6)
     const front=ring.map(([x,y])=>[x,y,.44])
     m.tube('hemp',oak,front,.085,6)
     for(let j=0;j<20;j++){
      m.face('oak',oak,[0,1.55,.27],ring[j+1],ring[j])
      m.face('oak',fir,ring[j],ring[j+1],front[j+1],front[j])
     }
     for(let k=0;k<4;k++){
      const a=start+k*PI/2
      for(const t of [a-.024,a+.024])m.cord([rim(t,.68,.44),rim(t,.79,.54),rim(t,.89,.49),rim(t,.89,.23),rim(t,.77,.18),rim(t,.69,.29)],.024,straw)
     }
    }
   }
  }
  return
 }
 const east=p.x>0
 for(const f of sides){
  b.box('oak',fir,f*2.48,0,0,.2,2.46,.23)
  b.box('oak',oak,f*2.48,0,0,.31,.25,1.61)
  for(const t of sides)b.beam('oak',oak,[f*2.48,.18,t*.68],[f*2.48,1.14,0],.12)
  b.round('brass',brass,f*2.48,2.46,0,.142,.35,.02,8)
 }
 for(const y of [.22,1.41])b.box('oak',oak,0,y,0,5.16,.21,.2)
 const rack=b.at(0,.12,.235)
 for(let i=-4;i<=4;i++)if(east?i>0:i<2)ironPike(rack,i*.49,green,0)
 b.box('oak',fir,0,.025,-.14,5,.1,.34)
 for(let i=0;i<2;i++)b.put('shield',(east?-1:1)*(1.74-i*1.18),.27,.23,.03,1.16)
 b.put(east?'chest':'barrel',east?1.16:-1.32,0,.44,.09,.76)
}

// A landing spar above the door, with the same woven screens used under
// the high nests. On the lower shore the Gral dry their nets on the wall.
export function shoreHouse(b,p,l,k){
 if(l.style.id==='krell'&&p.w>7.6){
  const m=b.at(0,0,p.d/2+.07),len=p.w*.32
  for(const f of sides){
   const a=m.at(f*len,0,0)
   light(a,0,1.22,.03,1.37,.98,(p.seed+f)%3!==0,k)
   if(k===1){
    a.box('oak',l.tile,0,1.01,.21,1.94,.14,.55)
    a.box('oak',l.roof,0,2.46,.31,2.07,.15,.82,.77,null,null,.3)
    for(const t of sides)a.beam('oak',l.tile,[t*.78,2,.06],[t*.78,2.49,.61],.095)
   }else{
    if((p.seed+f)%3)infill(a.at(0,.29,.01),p,{w:1.72,h:.72})
    else for(const x of [-.48,.48])a.beam('oak',l.tile,[x,.36,.03],[x,1.06,.42],.095)
    a.box('oak',l.tile,0,.22,.12,1.9,.1,.22)
   }
  }
  if(k===1){
   m.beam('oak',l.tile,[0,3.25,0],[0,3.27,2.02],.19)
   m.beam('oak',l.tile,[-1.16,3.25,1.88],[1.16,3.25,1.88],.158)
   for(const f of sides)m.beam('oak',l.roof,[f*1.11,2.41,.13],[f*.86,3.24,1.83],.117)
   m.lamp(-.83,3.17,1.88,.89)
  }else for(let i=-2;i<=2;i++)m.box('hemp',l.dye,0,3.12,1.5+i*.064,.24,.26,.05)
 }else if(l.style.id==='gral'&&p.x<82&&p.w>7&&p.z>-18){
  const m=b.at(0,0,p.d/2)
  if(k===1){
   for(const f of sides){
    const x=f*(p.w/2-.55)
    m.beam('oak',fir,[x,3.26,.13],[x,3.26,1.46],.17)
    m.beam('oak',oak,[x,2.29,.23],[x,3.26,1.14],.13)
    float(m,x,3.22,1.31,.31)
   }
  }else{
   const x=p.w/2-.56,w=x*2
   net(m.at(0,3.32,1.32),w,.58,.25)
   for(let i=-3;i<=3;i++)float(m,i*w/8,3.08+.015*i*i,1.36,.1)
  }
 }
}

// At ten metres across these houses have room for a curtained bed and
// a second trade at home. Leave the main passage between the two tables.
function homeWork(b,{desk,trade},style){
 const {wood,rim,cloth}=style
 for(const x of [-2.61,2.61]){
  b.box('oak',wood,x,3.16,0,.22,.25,9.8)
  for(const z of [-4.75,4.75])b.beam('oak',rim,[x,2.51,z],[x,3.21,z*.83],.15)
 }
 b.box('oak',wood,-2.61,0,-1.44,.19,3.18,.19)
 b.box('oak',rim,-2.61,.08,-1.44,.26,.39,.26)
 b.box('oak',wood,-2.61,2.5,-3.2,.13,.14,3.63)
 b.box('oak',wood,-3.88,2.5,-1.44,2.7,.14,.13)
 b.box('oak',wood,-3.88,0,-1.44,2.6,.61,.13)
 for(const turn of [0,PI/2]){
  const m=b.at(-2.61,0,-1.44,turn)
  const pos=(t,v)=>[turn?3.47-2.43*t:-2.56*t,2.56-v*(turn?2.31:2.04)+.044*sin(t*24),(.08+v*.06)*cos(t*38)]
  for(let j=0;j<34;j++)for(const [a,e,c] of [[0,.88,cloth],[.88,.93,cream],[.93,1,cloth]]){
   const u=j/34,v=(j+1)/34,q=[pos(u,a),pos(v,a),pos(v,e),pos(u,e)]
   m.face('canvas',c,...q);m.face('canvas',c,...q.reverse())
  }
 }
 b.put('cabinet',4.58,0,3.28,-PI/2,1)
 b.put('bookshelf',-4.73,0,-.39,PI/2,.96)
 const m=b.at(desk,0,.28)
 for(const f of sides){
  m.box('oak',wood,0,.54,f*.39,1.79,.17,.09)
  for(const t of sides)m.box('oak',wood,f*.82,0,t*.36,.11,.74,.11)
  m.box('oak',rim,f*.82,.16,0,.12,.1,.86)
 }
 m.box('oak',wood,0,.16,0,1.74,.09,.09)
 for(let i=-1;i<=1;i++)m.box('oak',i?rim:wood,0,.7,i*.31,1.94,.105,.304)
 m.put('stool',.32,0,.89,.42,1.05)
 m.seat(.32,.46,.89,PI,0,'stool')
 const t=m.at(0,.81,0)
 if(trade==='spinner'){
  t.put('spinning',-.43,0,.01,-1.14,.94)
  t.put('basket',.54,0,.01,.3,.84)
  t.put('coil',.16,0,.12,.42,.38)
 }else if(trade==='fisher'){
  t.put('netheap',-.33,0,.02,.05,.72)
  t.put('coil',.49,0,0,.42,.72)
  t.put('mug',.74,0,-.23,.52)
 }else{
  t.put('ledger',0,0,.06,-.14)
  t.put('inkwell',-.38,0,.16,.18)
  t.put('tomes',-.64,0,-.12,-.21)
  t.put('scrolls',.51,0,-.16,.71)
  t.put(trade==='pilot'?'compass':'candlestick',.68,0,.17,.62)
 }
 m.cord([[0,3.42,0],[0,2.59,0]],.014,iron)
 m.lamp(0,2.59,0,1.04)
}
