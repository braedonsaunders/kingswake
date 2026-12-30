import {from} from '../shared/plan.js'
import {seeded} from '../shared/rules.js'
import {sides,iron,oak,brass} from './portsMason.js'
import {plant,crown} from './portsGreens.js'

const {PI,ceil,abs}=Math
const cream=0xffe3b7,coal=0x393434,copper=0x426a62,green=0x284b41,rust=0x80372d,blue=0x344257
const colours=[0xcba365,0x8f4535,0x8b9b97,0xd4bd97,0x617e70,0xc98d6a,0x80909b]
const box=(f,c,...args)=>f.box('plain',c,...args)

function level(b,chart){
 return (x,z)=>{
  const p=from(b,x,z)
  return chart.height(p.x,p.z)-b.y
 }
}

// Follow the ground at the wheel tracks. Leave a ragged headland
// where the plough turns back down the field.
function* strips(f,b,height,r){
 const field=b.kind==='field',n=field?ceil(b.w/1.36)*2:10,m=ceil(b.d/(field?2.1:1.15))
 const tint=field?(b.a<0?0x839045:0xba913e):0xae8861
 let prev
 for(let j=0;j<=m;j++){
  const next=[]
  for(let k=0;k<=n;k++){
   const x=((k/n-.5)*b.w+(k===0||k===n?(r()-.5)*.82:0))*(b.taper?1-.94*j/m:1)
   const z=(j/m-.5)*b.d+(field?(j===0||j===m?r():0):2*j/m-1)
   const ridge=field&&k%2?.21:0
   next.push([x,height(x,z)+.08+ridge,z])
   if(k&&j){
    const c=field?tint:abs(k-5.5)===1.5?0x866447:tint
    f.face(field?'moss':'pave',c,prev[k-1],next[k-1],next[k],prev[k],.81+.19*r())
   }
  }
  prev=next
  if(j%(field?2:8)===0)yield
 }
}

function swings(f){
 f.box('pave',0xc09b77,0,-2,0,9.6,2,9.6)
 box(f,green,0,3.39,0,7,.19,.19)
 for(const t of sides){
  for(const v of sides)f.beam('oak',oak,[t*3.22,0,v*1.19],[t*3.22,3.56,0],.17)
  box(f,green,t*3.22,1.45,0,.13,.11,1.52)
 }
 for(const x of [-2,0,2]){
  for(const v of sides)box(f,iron,x+v*.38,.63,0,.03,2.81,.03)
  box(f,x?rust:green,x,.56,0,.96,.1,.35)
 }
 // A hopscotch court chalked on the playground.
 for(let i=0;i<7;i++){
  const w=i%3===1?1.12:.56,x=i*.57-1.7
  for(const t of sides){
   box(f,cream,x,.01,3.16+t*w/2,.56,.012,.029)
   box(f,cream,x+t*.28,.01,3.16,.03,.012,w)
  }
  if(w>1)box(f,cream,x,.01,3.16,.56,.012,.03)
 }
}

function windows(f,x,y,w,h,lit,frame=cream){
 f.panel('plain',coal,x,y,.025,w+.32,h+.32)
 f.panel('plain',frame,x,y+.05,.033,w+.17,h+.22)
 f.panel(lit?'lit':'plain',lit?0xffdb93:0x384547,x,y+.14,.044,w,h)
 f.panel('plain',frame,x,y+.14,.057,.062,h)
 f.panel('plain',frame,x,y+.11+h*.5,.059,w,.071)
 box(f,frame,x,y,.073,w+.34,.13,.22)
}

function roof(f,w,d,h,rise,m,c,tile){
 for(const side of sides){
  const g=f.at(0,h,0,side<0?PI:0)
  g.face(m,c,[-w,0,d],[w,0,d],[0,rise,d])
  g.face('slate',tile,[w+.34,-.14,d+.39],[w+.34,-.14,-d-.39],[0,rise,-d-.39],[0,rise,d+.39])
  g.beam('plain',cream,[0,rise,d+.39],[w+.34,-.14,d+.39],.18,.17)
  box(g,cream,w+.29,-.29,0,.16,.22,2*d+.8)
 }
}

function belfry(f,chapel){
 const w=chapel?2.07:1.47
 for(const side of sides)for(const t of sides)box(f,cream,side*(w-.21),0,t*(w-.21),.28,2.66,.28)
 f.round('brass',brass,0,.27,0,w*.56,1.04,w*.34)
 f.round('brass',brass,0,.19,0,w*.64,.21,w*.54)
 f.round('plain',iron,0,.1,0,.14,2.68)
 for(const y of [-.22,2.56])box(f,green,0,y,0,w*2+.19,.25,w*2+.19)
 const h=chapel?8:2.16
 for(let i=0;i<4;i++){
  const g=f.at(0,2.81,0,i*PI/2)
  g.face('slate',copper,[-w-.29,0,w+.29],[w+.29,0,w+.29],[0,h,0])
  g.beam('plain',green,[w+.29,0,w+.29],[0,h,0],.091)
 }
 box(f,iron,0,h+2.61,0,.12,2.36,.12)
 if(chapel)box(f,iron,0,h+4.18,0,1.23,.15,.12)
 else f.face('plain',rust,[0,h+4.9,0],[0,h+4.03,0],[1.67,h+4.55,0])
}

function shell(f,b){
 const w=b.w/2,d=b.d/2,h=b.h,i=b.paint||0
 const chapel=b.kind==='chapel',school=b.kind==='school',shed=b.kind==='shed'
 const c=chapel?0xeee1b9:school?0xa65c40:shed?0x82503b:colours[i%colours.length]
 const tile=shed?coal:[blue,coal,green,0x803e2d][i%4]
 const m=school?'brick':'oak'
 f.box('stone',0x887061,0,-2,0,b.w+.12,2.45,b.d+.12)
 f.box(m,c,0,.43,0,b.w,h-.43,b.d)
 if(school||i%3===1)roof(f.at(0,0,0,PI/2),d,w,h,school?4.15:2.61,m,c,tile)
 else roof(f,w,d,h,chapel?5.1:shed?1.95:3.05,m,c,tile)
 if(chapel||school){
  const z=chapel?d-1.85:0,h=chapel?14.4:12.66,w=chapel?4.24:3.11
  f.box('oak',cream,0,8,z,w,h-8,w)
  belfry(f.at(0,h,z),chapel)
 }
 if(!shed&&!chapel){
  for(const side of school?sides:[1]){
   const x=(w-1.71)*side
   f.box('brick',rust,x,h-.52,-1.68,.83,4.91,.82)
   box(f,coal,x,h+4.31,-1.68,1.08,.17,1.08)
  }
 }
}

function porch(g,w,c){
 const d=1.94
 g.box('stone',0xb99473,0,-1.38,2.31,2.6,1.5,.46)
 g.box('stone',0x9b856f,0,-1.38,1.03,w*2+.5,1.62,2.06)
 g.box('oak',oak,0,.24,1.03,w*2+.58,.12,2.11)
 for(const t of sides){
  box(g,c,w*t,.35,1.57,.21,2.68,.21)
  box(g,cream,w*t,.35,1.57,.35,.65,.35)
  g.beam('plain',cream,[w*t,2.14,1.57],[(w-.79)*t,2.94,1.57],.134)
 }
 box(g,c,0,2.88,d,2*w+.94,.15,.22)
 g.box('slate',green,0,3.16,1.095,2*w+.98,.13,2.19,.9,null,null,.47)
 box(g,cream,0,2.9,2.19,2*w+1.02,.12,.11)
 for(const side of sides)g.beam('plain',c,[side*w,2.23,1.57],[side*w,3.24,.44],.12)
}

function doors(f,x,c){
 const g=f.at(x,.35,.055)
 box(g,cream,0,0,0,1.39,2.36,.11)
 g.panel('oak',c,0,0,.062,1.16,2.24)
 g.panel('lit',0xffe8ad,0,1.15,.073,.71,.74)
 for(const t of sides){
  g.panel('plain',coal,t*.216,.18,.074,.38,.72)
  g.panel('plain',c,t*.216,.21,.078,.32,.66)
 }
 box(g,brass,.46,.95,.11,.07,.07,.11)
}
function lancet(g,x){
 for(const [w,z,c] of [[1.65,.03,green],[1.39,.05,cream],[1.13,.065,coal]]){
  g.panel('plain',c,x,1.43,z,w,3.68)
  g.face('plain',c,[x-w/2,5.11,z],[x+w/2,5.11,z],[x,5.11+w*.83,z])
 }
 for(const t of sides){
  for(let i=0;i<5;i++)g.panel('stained',i%2?0xd5793d:0x55909d,x+t*.27,1.55+i*.707,.075,.47,.648)
  g.face('stained',0xbc5144,[x+t*.27-.23,5.11,.075],[x+t*.27+.23,5.11,.075],[x,5.96,.075])
 }
 box(g,cream,x,1.32,.084,2,.18,.29)
}
function* facade(f,b,sign){
 const w=b.w/2,d=b.d/2,i=b.paint||0,front=f.at(0,0,d)
 const chapel=b.kind==='chapel',school=b.kind==='school'
 const c=[green,rust,blue][i%3],back=f.at(0,0,-d,PI)
 if(b.kind==='shed'){
  windows(back,0,1.14,1.43,.98,false)
  front.panel('oak',coal,0,0,.04,4.04,2.96)
  for(const side of sides){
   const g=front.at(.96*side,0,.08)
   g.panel('oak',green,0,0,0,1.88,2.81)
   g.beam('plain',cream,[-.88*side,.18,0],[.88*side,2.62,0],.11)
   for(const y of [.18,2.62])box(g,cream,0,y,.04,1.88,.106,.09)
  }
  return
 }
 porch(front,school||chapel?2.1:w*.72,c)
 if(b.w>=12&&!school&&!chapel){
  for(const side of sides)doors(front,side*.87,c)
 }else doors(front,0,c)
 for(const side of sides){
  const g=f.at(side*w,0,0,side*PI/2)
  if(chapel){
   lancet(front,side*4.12)
   lancet(back,side*2.8)
   for(let j=-2;j<=2;j++){
    lancet(g,j*4.12)
    box(g,cream,j*4.12+1.98,0,.09,.34,8.3,.4)
   }
  }else{
   const n=school?3:1,rows=b.h>5?2:1
   for(let j=0;j<rows;j++){
    const y=(school?1.04:.92)+j*(school?3.88:2.74)
    for(let k=0;k<n;k++)windows(front,side*(school?4.37+k*3:w*.59),y,school?1.7:1.23,school?2.51:1.62,(i+j+k+side)%3!==0)
    windows(back,side*w*.56,y,school?2:1.23,school?2.31:1.45,side===1)
    for(const v of sides)windows(g,v*d*.53,y,1.15,school?2.31:1.41,(i+v+j)%2===0)
    if(j&&side>0)windows(front,0,y,1.31,1.73,true)
   }
  }
  box(g,cream,0,b.h-.27,.04,b.d,.16,.12)
  box(front,cream,side*(w-.15),.39,.023,.27,b.h-.4,.12)
  yield
 }
 if(b.kind==='home'&&i%3!==1){
  const h=b.h+.59
  windows(front,0,h,1.12,.89,false)
  for(const t of sides)box(front,c,t*.84,h,.08,.34,1.22,.095)
 }
 if(school){
  for(const y of [3.54,7.89])box(front,cream,0,y,.05,b.w+.21,.16,.28)
  for(const x of [-12.84,-2.66,2.66,12.84])f.box('brick',rust,x,0,d,.4,b.h,.56)
 }
 if(chapel||school){
  // The back of the school board rests on the two projecting brick piers.
  sign(front,school?49:50,0,3.72,school?.39:.17,school?7.16:5.12,.86)
  if(chapel){
   for(let i=0;i<8;i++){
    const a=f.at(0,8.02,d+.34)
    const x=j=>1.38*Math.sin((j+i)*PI/4),y=j=>1.38*Math.cos((j+i)*PI/4)
    a.face('stained',i%2?0xfab766:0x4790a1,[0,0,0],[x(1),y(1),0],[x(0),y(0),0])
    a.beam('plain',green,[0,0,.02],[x(1),y(1),.02],.085)
    a.beam('plain',green,[x(0),y(0),0],[x(1),y(1),0],.13)
   }
  }
  for(const side of sides)front.lamp(1.68*side,2.46,.27,1.23)
 }
}

// Keep the openings in the rail fence in line with the front door.
function* yard(f,b,height,r){
 const w=b.w/2,z=b.d/2,at=z+4.21
 const step=(x,z)=>[x,height(x,z)+.105,z]
 for(let j=2;j<(b.kind==='school'?12:9);j++)f.face('pave',0xb19778,step(-1,z+j),step(-1,z+j+1),step(1,z+j+1),step(1,z+j))
 for(const t of sides){
  const end=w-.51
  for(const x of [1.52,end])box(f,oak,t*x,height(t*x,at)-.1,at,.13,1.17,.13)
  for(const h of [.41,.89])f.beam('oak',oak,[1.52*t,height(1.52*t,at)+h,at],[end*t,height(end*t,at)+h,at],.109)
  for(let i=0;i<8;i++){
   const x=t*(1.8+r()*(end-1.85)),u=at-r()*.83
   plant(f,[0,3,8,10][i%4],x,height(x,u),u,.46+r()*.47,.56,r()*PI)
  }
  if(b.kind!=='home'||t>0&&b.paint%3===1){
   const x=t*(w-.92),u=at-1.2
   crown(f.at(x,height(x,u),u),r,13,4.89+r()*2.81,.122)
  }
  yield
 }
}
export function* schoolStreet(m,s,row,chart,sign){
 for(const [i,b] of s.extension.plots.entries()){
  if(b.plot.gone)continue
  const open=b.kind==='lane'||b.kind==='field'
  if(!!row.ground!==(open||b.kind==='playground'))continue
  const f=m.at(b.x-s.x,b.y,b.z-s.z,b.a),r=seeded(1281+i),height=level(b,chart)
  if(open)yield* strips(f,b,height,r)
  else if(b.kind==='playground')swings(f)
  else if(row.front){
   shell(f,b)
   yield
   yield* facade(f,b,sign)
  }else if(row.stock&&b.kind!=='shed')yield* yard(f,b,height,r)
  yield
 }
}
