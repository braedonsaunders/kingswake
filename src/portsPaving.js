// The cart road runs from the landing through the gate. Work in the
// coordinates of each surveyed deck, including the two changes of pitch.
// Nothing here changes the floor underneath a foot or a wheel.
import {quarter} from '../shared/peoples.js'
import {streetRandom} from '../shared/streets.js'
import {sides} from './portsMason.js'
import {plant} from './portsGreens.js'

const {sin,cos,PI,min,floor}=Math
// Field, edging, replacement stone and the direction and scale of the courses.
const work={
 human:['pave',0xcfb79b,0x8a715b,0x9c856b,0,4.1],
 elf:['flags',0xbcc0a0,0x507364,0xb2ad90,PI/4,3.8],
 dwarf:['flags',0x979797,0x484851,0x8b705c,0,3.3],
 orc:['pave',0xb59883,0x674031,0x8c6049,PI/2,5.3],
 gral:['pave',0x97a8a5,0x354a52,0x829798,PI/4,5],
 vesk:['pavers',0xb28969,0x795637,0xcb9d6a,PI/2,3.1],
 krell:['flags',0xb9a383,0x634d3c,0xa2774b,-PI/4,4.6]
}

export function roadbed(b,p,town,stage){
 const W=p.w/2,D=p.d/2,rise=(p.end-p.y)/p.d
 const rng=streetRandom(town.seed^Math.round(173*p.front))
 const point=(x,z,h=0)=>[x,(D-z)*rise+h,z]
 // Each strip replaces its share of the top. The curved lips and shallow
 // channel therefore survive the view along the street without decals.
 function course(l,r,front,back,mat,c,h=0,k=h,turn=0,scale=4.3){
  const u=rng(),v=rng(),a=cos(turn)/scale,t=sin(turn)/scale
  const uv=(x,z)=>[u+x*a+z*t,v+x*t-z*a]
  b.face(mat,c,point(l,front,h),point(r,front,k),point(r,back,k),point(l,back,h),1,
   [...uv(l,front),...uv(r,front),...uv(r,back),...uv(l,back)])
 }
 if(!stage)course(-2.48,2.48,D,-D,'pave',0xd2c2a8,0,0,0,4.85)
 for(const f of sides){
  const style=x=>work[quarter(town.port,p.x+f*x,p.z)]
  const strip=(a,c,...args)=>f>0?course(a,c,...args):course(-c,-a,...args)
  const [,,edge]=style(5)
  if(!stage){
   strip(2.48,2.73,D,-D,'flags',0xc9b595)
   strip(2.73,2.82,D,-D,'flags',edge,...(f>0?[0,-.046]:[-.046,0]))
   strip(2.82,3.06,D,-D,'pave',0x615844,-.046)
   strip(3.06,3.17,D,-D,'flags',edge,...(f>0?[-.046,.022]:[.022,-.046]))
   strip(3.17,3.54,D,-D,'flags',0xae9f86,.022,.022,PI/2)
   strip(3.54,3.62,D,-D,'flags',edge,...(f>0?[.022,0]:[0,.022]))
   // Set the walks across the run of the road. The outer yards belong
   // to the households behind the stalls, not the market ward.
   let x=3.62
   for(const end of [8.45,13.72,30,43,W]){
    if(x>=W)break
    const r=min(W,end),[mat,tint,border,,angle,span]=style((x+r)/2)
    const walk=x<8,cut=r<W?.22:0
    if(p.type==='dais'&&x>=8){
     // Across the top of the royal stair the watch has its own
     // course of slate, edged in pale stone on both sides.
     const line=(a,c,m,tint,turn,size)=>strip(x,r-cut,D-a,D-c,m,tint,0,0,turn,size)
     line(0,3.84,mat,tint,angle,span)
     line(3.84,4.04,'flags',0xd6c6ad,0,2.8)
     line(4.04,7.32,'flags',0x929699,PI/4,3.52)
     line(7.32,7.52,'flags',0xd6c6ad,0,2.8)
     line(7.52,p.d,mat,tint,angle,span)
    }else strip(x,r-cut,D,-D,walk?'flags':mat,walk?0xbfb19a:tint,0,0,walk?PI/2:angle,walk?3.35:span)
    if(cut)strip(r-cut,r,D,-D,'flags',border)
    x=r
   }
   continue
  }
  // Iron combs catch the straw. Leave the bed visible between teeth.
  for(let z=D-1-rng()*2;z>-D+1;z-=5+rng()*5){
   strip(2.78,3.12,z+.35,z-.35,'dressed',0x211c18,-.024)
   for(let i=-4;i<=4;i++)strip(2.77,3.11,z+i*.075+.018,z+i*.075-.018,'dressed',0x6e5946,.002)
   for(const u of [2.77,3.11])strip(u-.022,u+.022,z+.36,z-.36,'dressed',0x503f32,.008)
  }
  // Replaced setts, short of the gutter, and patches where a market
  // stall has been re-laid. Do not let the patch straddle the kerb.
  for(const row of [1.87,6,10.7,16,30.5,43.3]){
   if(row+1>W)break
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
   if(i%4===0)plant(b,10,f*3.08,-.046,z,.1+rng()*.13,.24,rng()*PI,{color:0xa2a15a})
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
  // High hooks leave the side lanes clear. A house at the edge of
  // town lights its own stoop instead of borrowing a shop light.
  const hook=outside?!k&&W>gap+.8&&p.seed%3===1:k===2&&Math.abs(p.x)<30&&p.z< -23
  if(hook){
   const x=W-.58,h=2.85
   m.box('oak',wood,x,h-.28,.032,.126,.48,.154)
   m.beam('oak',rim,[x,h-.19,.062],[x,h+.17,.32],.066)
   m.box('oak',wood,x,h+.11,.23,.105,.096,.54)
   m.beam('brass',dark,[x,h+.13,.39],[x,h,.39],.027)
   m.lamp(x,h,.39,1.03,{glow:outside?2.74:2.4})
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
