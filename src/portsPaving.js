// The cart road runs from the landing through the gate. Work in the
// coordinates of each surveyed deck, including the two changes of pitch.
// Nothing here changes the floor underneath a foot or a wheel.
import {millWalk,burnLane,fireLine,waterGlass,oldSills} from './powderStreet.js'
import {sleepers,shells} from './webgpu/roadStone.js'
import {quarter} from '../shared/peoples.js'
import {streetRandom} from '../shared/streets.js'
import {sides} from './portsMason.js'
import {plant,verge} from './portsGreens.js'

const {sin,cos,PI,min,floor}=Math
// A negative first number turns the courses diagonally. A negative
// second number means the edges are more closely dressed. These are
// whole multiples of 1/64 stones per metre for the moving origin.
const work={
 human:[[3,3.875],0xcfb79b,0x8a715b,0x9c856b],
 elf:[[-1.75,-3.25],0xbcc0a0,0x507364,0xb2ad90],
 dwarf:[[2.25,-2.25],0xaba8a2,0x484851,0x8b705c],
 orc:[sleepers,0xb59883,0x674031,0x8c6049],
 gral:[shells,0x97a8a5,0x354a52,0x829798],
 vesk:[[6,-3.25],0xb28969,0x795637,0xcb9d6a],
 krell:[[-3.5,1.75],0xb9a383,0x634d3c,0xa2774b]
}
// The bell road at the abbey, the customs street, the crown market,
// the hill fort and the clinker wash from the forge.
const highStreet={
 saint:[[-2.375,-3],0xe0d5c6],
 elm:[[4.75,3.25],0xd2c2a8],
 salt:[[-2.25,-3.625],0xead5ac],
 rook:[[2.75,4.875],0xa29b94],
 ash:[[-2.125,3.75],0xb57c60]
}
export function bond([x,y]){return [x,y,x,y,x,y,x,y]}
export const laidBy=id=>bond(work[id][0])

// Carry the survey's bends through the joints, gutter and wheel marks.
// Keep the outside edges fixed at the walls of the original deck.
export function cartway(p,town){
 // A second wharf may sit well outside the market on the same level.
 const points=p.x?[]:town.square?.through||[]
 const turns=points.map(([x,z])=>[x,z-p.z])
 const cuts=turns.map(q=>q[1]).filter(z=>z<p.d/2&&z>-p.d/2)
 const axis=z=>{
  for(let i=1;i<turns.length;i++){
   const [x,u]=turns[i-1],[y,v]=turns[i]
   if(z<=u&&z>=v&&u>v)return x+(y-x)*(u-z)/(u-v)
  }
  return 0
 }
 function sections(front,back,panel){
  for(const z of cuts)if(z<front&&z>back){panel(front,z);front=z}
  panel(front,back)
 }
 return {axis,sections}
}

// Pieces set into an existing walk. All four corners follow its pitch.
// Board ends, iron keys and shell fans are cut into the same local frame.
function layWalk(b,id,point,f,D,rng,boards,sections){
 const edge=work[id][2]
 const face=(material,col,x,r,z,v,h,shade=1)=>{
  const [a,c]=f>0?[x,r]:[-r,-x]
  sections(z,v,(u,t)=>b.face(material,col,point(a,u,h),point(c,u,h),point(c,t,h),point(a,t,h),shade))
 }
 const reed=id==='vesk',cedar=id==='elf',burnt=id==='orc'
 if(cedar||reed||burnt||id==='krell'){
  const step=burnt?.94:cedar?.34:reed?.221:.43
  const span=burnt?.23:step-.009
  const stock=cedar?[0xaf794e,0xac845d,0x89674a]:reed?[0x92754c,0xad955c,0x997641]:burnt?[0x493831,0x372c25,0x675043]:[0x86604a,0xb39066,0xac7e4d]
  if(!boards)for(let i=0,z=D;z>-D+.02;z-=step,i++){
   const back=Math.max(z-span,-D)
   face('boardwood',stock[floor(rng()*3)],3.63,8.18,z,back,.006,.76+rng()*.23)
   if(burnt||i%3===1)for(const x of [3.84,7.91]){
    face('dressed',burnt?0x201916:edge,x-.03,x+.03,z-.05,z-.095,.009)
   }
  }
  if(cedar){
   // Damp moss gathers in the gap between two long cedar sills.
   for(const x of [3.71,8.29])for(let z=D-.19;z>-D+.8;z-=.7+rng()*2){
    const a=point(f*x,z,.007)
    plant(b,10,a[0],a[1]-.033,z,.095+rng()*.082,.29,0,{color:0x788741})
    face('moss',0x707c45,x-.089,x+.089,z,z-.32-rng()*.39,.01)
   }
  }
  if(reed){
   for(let z=D-.68;z>-D+2.4;z-=4.69){
    for(let j=0;j<30;j++){
     const t=z-j*.069,k=rng()*.08
     face('oak',j%7<2?0x78583a:j%2?0xc8ab66:0xe0c188,4.03+k,6.22-k,t,t-.068,.014,.8)
    }
    for(const x of [4.27,5.12,5.97])face('hemp',0x72532d,x,x+.035,z+.01,z-2.08,.018)
   }
  }
  if(id==='krell')for(let z=D-.35;z>-D+1;z-=.55){
   b.beam('hemp',0xd3b881,point(f*3.78,z,.013),point(f*4.16,z-.39,.013),.032)
   b.beam('hemp',0xa38559,point(f*4.16,z-.39,.013),point(f*4.55,z,.013),.032)
  }
 }else if(id==='dwarf'){
  // Iron cramps in paired dovetail sockets hold the cut flags together.
  for(const x of [3.89,7.86]){
   face('dressed',0x413b3b,x-.094,x+.094,D,-D,.003)
   face('brass',0xae834a,x-.014,x+.014,D,-D,.005)
   for(let z=D-.44;z>-D+.35;z-=1.78){
    for(const sign of sides){
     const p=(u,v)=>point(f*x+sign*u,z+sign*v,.008)
     b.face('dressed',0x363332,p(0,.042),p(.178,.092),p(.178,-.092),p(0,-.042))
    }
    face('brass',0xd7a961,x-.028,x+.028,z+.034,z-.034,.011)
   }
  }
 }else if(id==='gral'){
  // Small fans of shell crushed into the wet edge of the slabs.
  for(let z=D-.62;z>-D+.45;z-=1.13+rng()*.48){
   const x=4.02*f
   for(let j=-3;j<=3;j++){
    const tip=(a,r)=>point(x+sin(a*.36)*r,z+cos(a*.36)*r,.008)
    b.face('marble',j%2?0xe1d7c9:0x92c0b7,tip(0,0),tip(j-.46,.29),tip(j+.46,.29))
   }
  }
 }
}

// On piled quays the square itself is timber. Keep the walk flush
// with the old joists. Leave the original backing below the joints.
function boardwalk(b,p,town,rng){
 const W=p.w/2,D=p.d/2,id=town.port.people[0]
 const cedar=id==='elf',reed=id==='vesk',burnt=id==='orc'
 const width=cedar?.32:reed?.238:.415
 const rows=Math.ceil(p.d/width),step=p.d/rows
 const stock=cedar?[0x955136,0xba774a,0xb46d49,0xa36142,0xb27c56]:
  reed?[0x827453,0x9e834a,0x97805b,0xa18762,0x7e6948]:
  [0x634b39,0x75523f,0x473831,0x514135,0x765640]
 const strip=(m,c,l,r,z,v,h)=>b.face(m,c,[l,h,z],[r,h,z],[r,h,v],[l,h,v])
 // Wet moss gathers on the inside of the sill. The charred timbers
 // are held down in crushed slag, with an iron dog at either end.
 const half=cedar?2.62:reed?1.64:2.48
 const bend=t=>min(.82,(D-t)*.6,(D+t)*.6)
 if(burnt)b.face('street',work.orc[1],[-half,0,D],[half,0,D],[half,0,-D],[-half,0,-D],1,bond(sleepers))
 for(const f of sides){
  const x=f*half
  strip('boardwood',cedar?0x573825:reed?0x5c5033:0x322622,x-.1,x+.1,D,-D,.005)
  if(!burnt)for(let z=D-.32;z>-D+.7;z-=.61+rng()*.56){
   if(cedar){
    const w=.04+rng()*.12
    strip('moss',0x708146,x-w,x+w,z,z-rng()*.49,.009)
    plant(b,10,x,-.018,z,.06+rng()*.082,.21+rng()*.16,f,{color:0x76884a})
   }else if(reed){
    for(let i=0;i<3;i++)strip('hemp',i===1?0x815228:0xc8a156,x-.14,x+.14,z-i*.044,z-i*.044-.035,.009)
   }
  }
 }
 // Pair alternating wings on either side of a cedar spine. The two
 // boards line up at the joints, even at the two ends of the deck.
 if(cedar)strip('boardwood',0x6e422c,-.056,.056,D,-D,.004)
 for(let j=0;j<rows;j++){
  const z=D-j*step,v=z-step+.012
  const plank=(l,r)=>{
   const u=rng(),t=rng(),k=(r-l)*.34,s=(z-v)*.62
   b.face('boardwood',stock[floor(rng()*5)],[l,0,z],[r,0,z],[r,0,v],[l,0,v],.86,
    [u,t,u+k,t,u+k,t+s,u,t+s])
  }
  for(const f of sides){
   let a=half+.09
   while(a<W){
    const end=W-a<7.8?W:a+rng()*2.1+3.5
    if(f<0)plank(-end,-a-.013)
    else plank(a+.013,end)
    a=end
   }
  }
  if(cedar){
   const x=half-.085,tip=bend(z),heel=bend(z-step)
   const wing=(l,r,f)=>{
    const u=rng(),t=rng()
    b.face('boardwood',stock[floor(rng()*5)],[l,0,z-(f<0?tip:0)],[r,0,z-(f>0?tip:0)],
     [r,0,v-(f>0?heel:0)],[l,0,v-(f<0?heel:0)],.89,[u,t,u+.97,t,u+.97,t+.21,u,t+.21])
   }
   wing(-x,-.048,-1)
   wing(.048,x,1)
  }else if(!burnt)plank(.084-half,half-.084)
  else if(j%2===0){
   const back=z-.245
   strip('boardwood',j%6?0x392b24:0x6c4631,.08-half,half-.08,z,back,.007)
   for(const f of sides){
    const x=f*(half-.23)
    strip('dressed',0x211b19,x-.051,x+.051,z-.048,back+.048,.01)
   }
  }
 }
}

export function roadbed(b,p,town,stage){
 const W=p.w/2,D=p.d/2,rise=(p.end-p.y)/p.d
 const rng=streetRandom(town.seed^Math.round(173*p.front))
 const powder=town.port.id==='powder'
 const crown=town.port.id==='crown',folk=town.port.people[0]
 const {axis,sections}=cartway(p,town),main=crown?'human':folk
 const point=(x,z,h=0)=>[x+axis(z)*min(1,(W-Math.abs(x))/(W-8.45)),(D-z)*rise+h,z]
 const side=f=>quarter(town.port,p.x+axis(0)+f*6,p.z)
 if(p.type==='boards'){
  if(stage){
   if(powder)return millWalk(b,p)
   boardwalk(b,p,town,rng)
   for(const f of sides)layWalk(b,side(f),point,f,D,rng,true,sections)
  }
  return
 }
 if(powder&&stage&&p.x===0){
  if(p.type==='quay')fireLine(b,p)
  if(p.type==='court')burnLane(b,p)
 }
 b.roadAxis=axis
 // Each strip replaces its share of the top. The curved lips and shallow
 // channel therefore survive the view along the street without decals.
 function course(l,r,front,back,pattern,c,h=0,k=h){
  const panel=(a,t)=>b.face(stage?'dressed':'street',c,point(l,a,h),point(r,a,k),point(r,t,k),point(l,t,h),1,
   stage?undefined:bond(pattern))
  sections(front,back,panel)
 }
 const kerb=[2.75,-5.5],walk=[2.625,-3.25]
 const abbey=town.port.kind==='abbey'&&main==='human'
 const royal=town.port.id==='salt'
 if(!stage){
  if(powder){
   course(-2.48,2.48,D,-D,[-2.75,-3.875],0xb8ac96)
  }else if(town.port.id==='thorn'){
   // Tusk Water kept the old quay cobbles between its new drains.
   sections(D,-D,(a,t)=>{
    const face=[point(-2.48,a),point(2.48,a),point(2.48,t),point(-2.48,t)]
    b.face('pave',0xc39e88,...face,1,face.flatMap(([x,,z])=>[(p.x+x)/4.3,-(p.z+z)/4.3]))
   })
  }else{
   const [pattern,tint]=main==='human'?highStreet[town.port.id]||[[3.625,4.25],0xd2c2a8]:work[main]
   if(town.port.id==='rook'&&p.type==='stairs'&&p.front===-5){
    // Two files of checkers cut into the slope, flush with the cobbles.
    course(-1.64,1.64,D,-D,pattern,tint)
    const step=p.d/24
    for(const f of sides){
     const x=f*2.06
     for(let i=0;i<24;i++)for(const s of sides){
      const u=x+s*.21
      course(u-.21,u+.21,D-i*step,D-(i+1)*step,pattern,(i%2?1:-1)===s?0x473b38:0xe9c996)
     }
    }
   }else if(town.port.id==='ash'&&p.type==='stairs'&&p.front===-5){
    // The smiths know the way by the trail of cinders at the coal bins.
    course(-2.48,1.49,D,-D,pattern,tint)
    course(1.49,1.61,D,-D,[2,6],0xe2a15f)
    for(let j=0;j<12;j++){
     const burnt=[0x3b3433,0x6b4234,0x423637,0x864335][j%4]
     course(1.61,2.48,D-j*1.5,D-(j+1)*1.5,[-2.125,3.75],burnt)
    }
   }else if(town.port.id==='kiln'&&p.type==='stairs'&&p.front===-5){
    // A border of glazed seconds follows the bend behind the kilns.
    course(-1.92,1.92,D,-D,pattern,tint)
    for(let i=0;i<36;i++)for(const f of sides){
     const x=2.2*f
     const tile=[0x26746f,0xb1542b,0xe5b573,0xb1542b][i%4]
     course(x-.28,x+.28,D-i*.5,D-(i+1)*.5,[2,2],tile)
    }
   }else if(town.port.id==='tarn'&&p.type==='stairs'&&p.front===-5){
    // The two boat colours carry on uphill past the starting line.
    course(-2.48,-1.82,D,-D,pattern,0x407769)
    course(1.82,2.48,D,-D,pattern,0xd39635)
    course(-1.82,1.82,D,D-1.1,pattern,tint)
    course(-1.82,1.82,D-1.1,D-1.48,pattern,0xf1e2be)
    course(-1.82,1.82,D-1.48,-D,pattern,tint)
   }else course(-2.48,2.48,D,-D,pattern,tint)
  }
 }
 for(const f of sides){
  const id=side(f),style=x=>work[quarter(town.port,p.x+axis(0)+f*x,p.z)]
  const granite=id==='dwarf'||main==='dwarf'
  const lip=granite?[2.25,-4.5]:kerb
  const strip=(a,c,...args)=>f>0?course(a,c,...args):course(-c,-a,...args)
  const [,,edge]=style(5)
  if(!stage){
   strip(2.48,2.73,D,-D,lip,granite?0x615d60:abbey?0x785045:0xc9b595)
   strip(2.73,2.82,D,-D,kerb,edge,...(f>0?[0,-.046]:[-.046,0]))
   strip(2.82,3.06,D,-D,[5,3],powder?0x234649:0x615844,-.046)
   strip(3.06,3.17,D,-D,kerb,edge,...(f>0?[-.046,.022]:[.022,-.046]))
   strip(3.17,3.54,D,-D,lip,granite?0x88878b:0xae9f86,.022)
   strip(3.54,3.62,D,-D,kerb,edge,...(f>0?[.022,0]:[0,.022]))
   // The outer yards belong to the households behind the stalls.
   let x=3.62
   for(const end of [8.45,13.72,30,43,W]){
    if(x>=W)break
    const r=min(W,end),[pattern,tint,border]=style((x+r)/2)
    const cut=r<W?.22:0
    if(powder&&p.type!=='dais'){
     // Oak exchange to the west, water carts on the east. Tile edges
     // carry the wet and dry sides of the street around the tower.
     const tint=f<0?0xba7550:0x567672
     if(x<8){
      strip(x,4.02,D,-D,[3,-5],tint)
      strip(4.02,7.78,D,-D,[2.25,-2.75],0xcbbca0)
      strip(7.78,r-cut,D,-D,[3,-5],tint)
     }else strip(x,r-cut,D,-D,f<0?[2.75,-4]:[-2.375,2.75],f<0?0xaa8975:0x8a968f)
    }else if(p.type==='dais'&&x>=8){
     // A broad walk across the top of the palace stair.
     const line=(a,c,m,tint)=>strip(x,r-cut,D-a,D-c,m,tint)
     line(0,3.84,pattern,tint)
     line(3.84,4.04,kerb,0xd6c6ad)
     line(4.04,7.32,[-2,-2],0x929699)
     line(7.32,7.52,kerb,0xd6c6ad)
     line(7.52,p.d,pattern,tint)
    }else if(royal&&x<8){
     // Crown Shore: limestone between paired courses of kiln brick.
     strip(x,4.14,D,-D,[3.25,-6],0xb66848)
     strip(4.14,7.65,D,-D,[2.375,-2.5],0xe0c297)
     strip(7.65,r-cut,D,-D,[3.25,-6],0xb66848)
    }else strip(x,r-cut,D,-D,x<8&&crown?walk:pattern,x<8&&crown?0xbfb19a:tint)
    if(cut)strip(r-cut,r,D,-D,kerb,border)
    x=r
   }
   continue
  }
  // The Pine-Reach fort lays replaceable pine slats over the
  // drain. At the forge, perforated iron trays catch stray clinker.
  if(town.port.id==='rook'||town.port.id==='ash'){
   const fort=town.port.id==='rook'
   for(let z=D-.12;z>-D+1.49;z-=fort?3.74:5.44){
    for(const x of [2.79,3.11])strip(x-.024,x+.024,z,z-1.4,'dressed',0x423830,.014)
    for(let j=0;j<10;j++){
     const t=z-.14*j
     if(fort){
      const x=f*2.753,r=f*3.141
      b.face('boardwood',j%4?0x7d593d:0x99734c,point(min(x,r),t,.022),point(Math.max(x,r),t,.022),
       point(Math.max(x,r),t-.112,.022),point(min(x,r),t-.112,.022))
     }else{
      strip(2.76,3.13,t,t-.06,'dressed',0x48372e,.022)
      strip(2.921,2.967,t-.06,t-.14,'dressed',0x8c5932,.019)
     }
    }
   }
  }
  if(royal){
   // A wave of blue slate and gold stone set into the brick edging.
   for(const x of [3.88,7.92]){
    for(let z=D-.02;z>-D+.57;z-=.56){
     for(const j of sides){
      const a=f*x,u=a+j*.2,v=z-.31
      const l=min(u,a),r=Math.max(u,a)
      const at=(t,w)=>point(t,w-(t===a?.22:0),.004)
      b.face('dressed',j===f?0x445767:0xd69947,at(l,z),at(r,z),at(r,v),at(l,v))
     }
    }
   }
  }
  if(powder){
   // Scupper grills have no iron on the wet side. Copper fastenings
   // and paired oak combs, with a gap down the centre for the brush.
   for(let z=D-.53;z>-D+1.35;z-=3.65){
    for(const x of [2.77,3.11])strip(x-.022,x+.022,z,z-1.12,'dressed',0xb17949,.016)
    for(let j=0;j<12;j++){
     const t=z-.09*j
     strip(2.76,2.919,t,t-.052,'dressed',j%4?0x594331:0xa06a3c,.019)
     strip(2.961,3.13,t-.023,t-.075,'dressed',j%4?0x674934:0xb47640,.019)
    }
   }
  }else if(!crown)layWalk(b,id,point,f,D,rng,false,sections)
  // Iron combs catch the straw. Leave the bed visible between teeth.
  if(!powder&&town.port.id!=='rook'&&town.port.id!=='ash')for(let z=D-1-rng()*2;z>-D+1;z-=5+rng()*5){
   strip(2.78,3.12,z+.35,z-.35,'dressed',0x211c18,-.024)
   for(let i=-4;i<=4;i++)strip(2.77,3.11,z+i*.075+.018,z+i*.075-.018,'dressed',0x6e5946,.002)
   for(const u of [2.77,3.11])strip(u-.022,u+.022,z+.36,z-.36,'dressed',0x503f32,.008)
  }
  // Replaced setts, short of the gutter, and patches where a market
  // stall has been re-laid. Do not let the patch straddle the kerb.
  for(const row of [1.87,6,10.7,16,30.5,43.3]){
   if(row+1>W)break
   if(!crown&&row===6&&id!=='human')continue
   const [,,rim,cut]=style(row)
   for(let z=D-1-rng()*5;z>-D+1;z-=5+rng()*7){
    const x=row+(rng()-.5)*(row<2?.19:1.5)
    for(let j=0;j<3;j++){
     const n=1+floor(rng()*3),a=x-n*.148+rng()*.08
     for(let i=0;i<n;i++){
      const l=a+i*.295,t=z-j*.235
      // Dress the arrises down to the old road. The centre of
      // each replacement stays proud by about a finger.
      const left=f>0?l:-l-.28,h=.009+rng()*.008
      const hue=rng()<.24?rim:rng()<.55?cut:0xa7967f
      const corners=[[.021,0],[.257,.003],[.28,.018],[.276,.199],[.254,.218],[.019,.221],[0,.198],[.002,.015]]
      const q=corners.map(([u,v])=>point(left+u,t-v,.002))
      const cap=corners.map(([u,v])=>point(left+.019+u*.85,t-.016-v*.84,h))
      for(let k=0;k<8;k++){
       const next=(k+1)%8
       b.face('dressed',hue,q[k],q[next],cap[next],cap[k],.43)
       if(k>0&&k<7)b.face('dressed',hue,cap[0],cap[k],cap[next])
      }
     }
    }
   }
  }
  for(let i=0;i<p.d*.78;i++){
   const z=(D-.32)*(2*rng()-1),x=2.94+.08*(rng()-.5)
   for(let j=0;j<6;j++){
    const a=rng()*PI,u=sin(a)*.1,v=cos(a)*.1,s=z+.34*(rng()-.5)
    const y=-.036+j*.0017
    b.face('oak',j%2?0xc7a25a:0xa48941,point(f*x-u,s-v,y),point(f*x+u,s+v,y),
     point(f*x+u+v*.105,s+v-u*.105,y),point(f*x-u+v*.105,s-v-u*.105,y))
   }
   if(i%4===0){
    const [u,y]=point(f*3.08,z,-.054)
    plant(b,10,u,y,z,.1+rng()*.13,.24,rng()*PI,{color:0xa2a15a})
   }
  }
 }
}

// Follow the stone at the foot of each wall. Find the ground again on
// both ends of every block, since a high sill can stand above a slope.
export function footing(b,p,d){
 const rng=streetRandom(p.seed^0x26de),{id,wood,rim}=b.style
 const [,stone,dark,cut]=work[id]
 const outside=p.use==='outskirts',gap=Math.max(1.65,(p.inside?.door||2.6)/2+.63)
 for(let k=0;k<4;k++){
  const W=(k%2?p.d:p.w)/2,Z=(k%2?p.w:p.d)/2
  const m=b.at(0,0,0,k*PI/2).at(0,0,Z)
  const level=(x,z)=>{
   const [u,,v]=m.point(x,0,z)
   return d.level(u,v)-m.y
  }
  const end=outside?.14:.117
  function lay(start,stop){
   for(let x=start;x<stop;){
    const a=x,t=stop-a<1.55?stop:a+.56+rng()*.83
    x=t
    const low=level(a,end),high=level(t,end)
    if(Math.abs(high-low)>.51)continue
    const h=.12+rng()*.16,e=end+rng()*.039
    const hue=rng()<.19?cut:dark
    // A stained face, pits in the joint and a chamfer shedding rain.
    const l=[a,low+h,e],r=[t-.009,high+h,e]
    m.face('dressed',hue,[a,low-.17,e],[t-.009,high-.17,e],r,l,.26)
    m.face('dressed',stone,l,r,[t-.009,high+h+.045,-.016],[a,low+h+.045,-.016],.52)
    m.face('dressed',hue,[a,low-.17,-.016],[a,low-.17,e],l,[a,low+h+.045,-.016],.39)
    m.face('dressed',hue,[t-.009,high-.17,e],[t-.009,high-.17,-.016],[t-.009,high+h+.045,-.016],r,.39)
    if(rng()<.39){
     const x=a+.21,u=level(x,e+.025)
     const h=.2+rng()*.39
     const kind=id==='elf'||id==='vesk'?7:(p.seed+floor(a))%7?10:4
     plant(m,kind,x,u-.066,e+.024,h,h*1.36,0,{color:0xada569,lean:.082})
     // Only the broken faces of these chips emerge from the mortar.
     for(let j=0;j<2;j++){
      const q=x+(rng()-.5)*.46,z=e+rng()*.07,y=level(q,z),r=.04+rng()*.067
      const tip=[q,y+r*.56,z],corner=i=>[q+r*sin(i*PI/2),y-.027,z+r*cos(i*PI/2)]
      for(let i=0;i<4;i++)m.face('dressed',j?dark:cut,corner(i),corner(i+1),tip,null,.49)
     }
    }
   }
  }
  if(!k){lay(-W,-gap);lay(gap,W)}
  else lay(-W,W)
  if(d.port.id==='powder'&&p.z< -25&&p.z> -57&&
   (p.x===34&&k===3||p.x>15&&p.x<22&&k===2))oldSills(m,W,p.seed)
  if(outside){
   const seed=streetRandom(p.seed^(173+k))
   if(k!==2||seed()>.5)verge(m,d,seed,(seed()>.5?1:-1)*(W-.53),.296,.172,true)
  }
  // High hooks leave the side lanes clear. A house at the edge of
  // town lights its own stoop instead of borrowing a shop light.
  const hook=outside?!k&&W>gap+.8&&p.seed%3===1:k===2&&Math.abs(p.x)<30&&p.z< -23
  if(hook){
   const x=W-.58,h=2.85
   m.box('oak',wood,x,h-.28,.032,.126,.48,.154)
   m.beam('oak',rim,[x,h-.19,.062],[x,h+.17,.32],.066)
   m.box('oak',wood,x,h+.11,.23,.105,.096,.54)
   m.beam('brass',dark,[x,h+.13,.39],[x,h,.39],.027)
   if(d.port.id==='powder')waterGlass(m,x,h,.36)
   else m.lamp(x,h,.39,1.03,{glow:outside?2.74:2.4})
  }
  if(k||W<gap+1)continue
  const x=(W-.62)*(p.seed%2?1:-1),y=level(x,.2)
  // Spares under the eaves, bound with iron or withies and kept off
  // the step. Water runs from a short shoe onto the splash stone.
  if(id==='dwarf'||id==='human'||id==='gral'){
   const top=2.46,z=.115
   m.facets('dressed',cut,x,y+.27,z,.074,top-.27,.089,8)
   for(const h of [.36,1.37,top-.14])m.facets('brass',0x665340,x,y+h,z,.098,.075,.098,8)
   m.beam('dressed',cut,[x,y+.31,z],[x,y+.172,.247],.135)
   m.box('dressed',stone,x,y-.048,.173,.43,.109,.32)
   m.box('dressed',dark,x,y+top-.1,.072,.37,.17,.22)
  }else{
   for(let j=-1;j<=1;j++){
    const l=x+j*.14,t=1.04+rng()*.71
    m.beam('oak',j?wood:rim,[l,y-.04,.217],[l+j*.063,y+t,.052],.105,.071)
   }
   m.beam('oak',dark,[x-.27,y+.75,.2],[x+.27,y+.75,.2],.061)
  }
 }
}
