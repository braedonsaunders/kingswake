import {bow} from '../wool.js'
import {hauling,float,snag} from '../../shared/corkLine.js'
import {hulls} from '../../shared/navy.js'
import {oar} from '../boatwright.js'
import {grey,log,rowboat} from '../backwoods.js'
import {iron} from '../portsMason.js'

const {sin,cos,PI,abs,hypot}=Math
const twine=0xb6a17c,dress=0xb13228

// Pine bark shaved to a barrel, the cut faces pale against the rind.
function cork(m,x,y,z,a){
 const b=m.at(x,y,z,a)
 for(const f of [-1,1]){
  b.tube('oak',0xbf8249,[[f*.008,0,0],[f*.074,0,0],[f*.09,0,0]],t=>.052-.019*t*t,8)
  b.round('oak',0xb27240,f*.08,-.04,0,.019,.08,.015,6)
  b.tube('oak',0xf1ce8c,[[f*.008,.024,0],[f*.008,0,0],[f*.008,-.023,0]],.028,6)
 }
 b.cord([[-.028,-.036,0],[.028,-.036,0]],.013,0x664223,4)
}

// The cut runs diagonally through the meshes. Pale new twine ends at
// the working knot, the unravelled old ends hang down from it.
export function tornNet(m,w,h){
 // An old lug sail keeps the rain off the hands at work. Its two
 // bolt ropes are belayed round the feet of the drying frame.
 for(const f of [-1,1]){
  log(m,[f*w/2,1.61,0],[f*w/2,2.76,-.17],.045,{tint:grey[0]})
  log(m,[f*w/2,2.38,-.79],[f*w/2,2.22,.87],.038)
  for(const k of [-1,1])m.cord([[f*w/2,2.31-k*.08,k*.8],[f*w/2,1.7,0]],.011,twine)
 }
 log(m,[-w/2-.09,2.69,-.17],[w/2+.09,2.69,-.17],.045)
 const sail=(i,j)=>[(i/12-.5)*(w+.26),2.69-.09*sin(i*PI/12)-abs(j-2)*(j>2?.24:.16)-.045*sin(j*PI/2),[-.79,-.52,-.17,.39,.87][j]]
 for(let i=0;i<12;i++)for(let j=0;j<4;j++){
  const c=i===1||i===10?0x83402e:i%2?0xd8c5a0:0xceb995
  const a=sail(i,j),b=sail(i,j+1),e=sail(i+1,j+1),d=sail(i+1,j)
  m.face('canvas',c,a,b,e,d)
  m.face('canvas',c,a,d,e,b)
  if(!(i%3))m.cord([a,b].map(p=>[p[0],p[1]-.009,p[2]]),.009,twine,4)
 }
 const pt=(i,j)=>{
  const u=(i+(j%2)*.5)/16.5,d=sin(PI*u),t=j/10
  const pull=j>5&&abs(i-7)<4?(j-5)*.038:0
  return [(u-.5)*w+pull*(i<7?-1:1),h-.08-.21*d-t*(.86+d*.48)-pull,.14*d+.06*sin(5*t+u*9)]
 }
 for(let i=0;i<=16;i++)for(let j=0;j<10;j++){
  const fresh=i>=7&&i<=10&&j<=4
  for(const k of [i,i+(j%2?1:-1)]){
   if(k<0||k>16)continue
   const a=pt(i,j),b=pt(k,j+1)
   if(j>=5&&abs(i-8+Math.floor((j-5)/2))<2){
    if(j===5&&i===k)m.cord([a,[a[0]+.04,a[1]-.18,a[2]],[a[0]-.03,a[1]-.35,a[2]+.02]],.01,twine,4)
    continue
   }
   m.cord([a,b],fresh?.012:.008,fresh?0xe7cd9e:0x7b684f,3)
  }
 }
 const top=Array.from({length:17},(_,i)=>pt(i,0))
 m.cord([[-w/2,h,.02],...top,[w/2,h,.02]],.023,twine)
 for(let i=1;i<17;i+=2)cork(m,...top[i],.04*sin(i))
 const a=pt(8,5)
 m.cord([a,[.13,.55,.24],[.2,.46,.25],[.39,.42,.22],[.51,.6,.19]],.009,twine)
 m.beam('oak',0xd6ab76,[.5,.48,.21],[.55,.86,.19],.048,.016)
 for(let i=0;i<8;i++)m.cord([[.48,.6+i*.012,.22],[.56,.6+i*.012,.22]],.007,twine,4)
 m.put('netheap',-.98,0,.53,.3,.87)
}

// Raised above the spray. The spare red jib is laced to the two yards.
// Split whitefish hang tail up, their pale bellies turned to the lake.
function dryingStage(m){
 const high=5.6
 for(const [z,h] of [[.6,3.26],[5,high],[9.4,3.26]]){
  log(m,[0,-1.46,z],[0,h,z],.1,{tint:grey[1],sides:9})
  for(const f of [-1,1])log(m,[0,1.53,z],[0,2.86,z+f*.75],.048)
  for(let i=0;i<4;i++)m.cord([[.12,2.76+i*.047,z-.13],[.13,2.81+i*.047,z+.13],[-.12,2.76+i*.047,z+.13],[-.12,2.81+i*.047,z-.13],[.12,2.76+i*.047,z-.13]],.024,twine)
 }
 log(m,[0,2.88,-.29],[0,2.88,10.29],.076)
 const point=(i,j)=>{
  const t=i/20,u=j/5,h=(1-Math.abs(2*t-1))*2.24
  return [.13+.59*sin(PI*t)*sin(PI*u)+.06*sin(31*t),3.06+h*u,.64+t*8.72]
 }
 for(let i=0;i<20;i++)for(let j=0;j<5;j++){
  const c=j===0||i===9||i===10?0xe3c999:j===3&&i===15?0x873824:i%3?0xa23f2c:0xb94e36
  const a=point(i,j),b=point(i+1,j),d=point(i+1,j+1),e=point(i,j+1)
  m.face('canvas',c,a,b,d,e);m.face('canvas',c,d,b,a,e)
 }
 for(const j of [0,5])m.cord(Array.from({length:21},(_,i)=>point(i,j)),.028,twine)
 for(let i=0;i<=20;i++){
  const [x,y,z]=point(i,0)
  m.cord([[x,y,z],[.085,2.86,z],[-.085,2.85,z],[x,y,z]],.014,twine)
 }
 for(const j of [0,1]){
  const at=t=>[.15,2.73-.39*sin(t*PI),.6+(j+t)*4.4]
  m.cord(Array.from({length:17},(_,i)=>at(i/16)),.022,twine)
  for(let i=1;i<12;i++){
   const [x,y,z]=at(i/12),b=m.at(x,y,z,1.23+.54*sin(i*3.5+j))
   if(i%4===0){cork(b,0,0,0,0);continue}
   const k=1+.15*sin(17*i+j),p=(h,r,n)=>[r*cos(n*PI/4),-h*k,r*.48*sin(n*PI/4)]
   b.cord([[0,0,0],[0,-.26*k,0]],.012,twine)
   for(const [a,r,d,s] of [[.24,.036,.53,.148],[.53,.148,.78,.115],[.78,.115,.92,.025]]){
    for(let n=0;n<8;n++)b.face('plain',n===0||n===7?0x3c535a:n===1||n===6?0x8ba8aa:0xe6d9b6,p(a,r,n),p(a,r,n+1),p(d,s,n+1),p(d,s,n))
   }
   for(const f of [-1,1]){
    const tail=[[0,-.3*k,0],[.13*f,-.08*k,0],[0,-.155*k,.02]]
    b.face('plain',0x766556,...tail);b.face('plain',0x766556,...tail.reverse())
    b.facets('plain',0x252421,.035,-.81*k,.049*f,.017,.021,.015,5)
    b.cord([[-.02,-.27*k,.016*f],[-.11,-.5*k,.05*f],[-.086,-.74*k,.032*f]],.017,0xc78565,4)
   }
  }
 }
 bow(m,.06,high-.1,5)
}

// Let a passing canoe brush the float alongside. The slack comes out
// of the line at this end only. Nev keeps hold of the far end.
const dx=snag.x-float.x,dz=snag.z-float.z,span=hypot(dx,dz)
export function giveWay(net,site,boats){
 let x=float.x,z=float.z,nearest=16
 if(boats)for(const {at} of boats.values()){
  const u=at.x-site.x,v=at.z-site.z
  const X=site.c*u-site.n*v-float.x,Z=site.n*u+site.c*v-float.z
  const d=X*X+Z*Z
  if(d>=nearest)continue
  nearest=d
  const a=cos(at.yaw+site.yaw),b=sin(at.yaw+site.yaw)
  const across=X*a+Z*b,along=X*b-Z*a
  const gap=1.55*Math.min(1,(4-abs(along))*.65)
  const last=(float.x-net.position.x)*a+(float.z-net.position.z)*b
  const side=across+.3*last<0?-1:1
  const push=side*Math.max(0,gap-side*across)
  x=float.x-push*a;z=float.z-push*b
 }
 const u=snag.x-x,v=snag.z-z
 net.position.x=x;net.position.z=z
 net.rotation.y=Math.atan2(u*dz-v*dx,u*dx+v*dz)
 net.scale.x=net.scale.z=hypot(u,v)/span
}

function rescue(kit){
 const y=-kit.site.y
 let boat,net,proof,spare
 function links(b,x,y,z){
  for(let i=0;i<9;i++){
   const m=b.at(x,y-i*.144,z,i*PI/2)
   m.tube('plain',iron,Array.from({length:13},(_,k)=>[.066*cos(PI*k/6),.115*sin(PI*k/6),0]),.022,6)
   if(i)continue
   // Flattened weld on the first link. The same stamp comes ashore
   // with the net if the player keeps the iron.
   m.tube('brass',0x78543a,[[-.053,.09,0],[-.033,.11,0],[.033,.11,0],[.053,.09,0]],.035,12)
   for(const side of [-1,1]){
    const z=side*.034
    m.tube('plain',0xffe1a0,Array.from({length:17},(_,k)=>[.02*cos(PI*k/8),.11+.02*sin(PI*k/8),z]),.0028,5)
    m.tube('plain',0xffe1a0,[[0,.107,z],[0,.114,z]],.004,6)
   }
  }
 }
 function lay(m){
  m.facets('oak',0xfff8de,0,.075,0,.34,.5,.34,12)
  m.round('oak',0x765035,0,.25,0,.036,1.25,.028,6)
  m.round('plain',dress,0,.15,0,.36,.075,.35,12)
  for(let i=0;i<8;i++){
   const p=t=>[.45*t,1.42-.23*i/8-.13*t,.12*sin(t*PI*1.3)]
   const strip=[p(0),p(1),p(1).map((v,k)=>k===1?v-.035:v),p(0).map((v,k)=>k===1?v-.035:v)]
   m.face('canvas',0xfff1d3,...strip);m.face('canvas',0xfff1d3,...strip.reverse())
  }
  const at=(t,r=0)=>[(snag.x-float.x)*t+sin(t*7)*1.1,.08-.12*t-.05*sin(PI*t*12)-r,snag.z*t-float.z*t]
  const row=Array.from({length:62},(_,i)=>at(i/61))
  m.cord(row,.021,twine)
  for(let i=1;i<62;i++)cork(m,...row[i],1.87)
  for(let i=0;i<5;i++)m.cord([at(1-i*.008),[snag.x-float.x-1,.48,38-i*.25],at(1-i*.008,1)],.016,twine)
 }
 return ({g,t})=>{
  const rec=g.p?.jobs?.open?.['corkwater.line'],done=g.p?.jobs?.done?.['corkwater.line']
  const out=hauling(kit.site,g.players),show=out||rec?.s===1||rec?.s===2
  if(show&&!net){
   net=kit.part(lay,float.x,y,float.z)
   boat=rowboat(kit,snag.x-2.38,snag.z,0,{...hulls.skiff,y:y+.09,load(m){
    links(m,1.53,.55,0)
    for(const z of [-.044,0,.044])m.cord([[1.38,.32,z],[1.51,.45,z],[1.61,.5,z],[1.57,.56,z],[1.43,.46,z],[1.38,.32,z]],.013,twine)
    m.put('netheap',-.95,.12,1.46,.2,.9)
    m.put('coil',.8,.12,-1.44)
   }})
  }
  if(net){
   boat.visible=!!show
   net.visible=show&&rec?.s!==3
   if(show){
    boat.bob(t)
    net.position.y=y+.044*sin(1.5*t)
    giveWay(net,kit.site,g.skiffs?.drawn)
   }
  }
  const choice=done?.b?.[0]
  if(choice===1&&!proof){
   const p=kit.site.settle.props.find(p=>p.torn)
   proof=kit.part(m=>{
    const b=m.at(0,0,0,p.a)
    links(b,1.38,1.65,.08)
    b.cord([[1.38,1.58,.08],[1.38,1.82,-.04],[1.38,1.8,.07],[1.38,1.58,.08]],.018,twine)
   },p.x,kit.ground(p.x,p.z),p.z)
  }
  if(proof)proof.visible=choice===1
  if(choice===0&&!spare)spare=kit.part(m=>{
   m.put('fishbasket',0,0,0,.7,1.06)
   m.put('fishbasket',.72,.01,.14,-.26,.94)
  },-14.3,kit.ground(-14.3,.2),.2)
  if(spare)spare.visible=choice===0
 }
}

export function landings(kit){
 const {site,b}=kit,props=site.settle.props
 const pier=props.find(p=>p.id==='line'),stage=props.find(p=>p.id==='short')
 const m=b.at(pier.x,pier._y,pier.z),side=-pier.w/2
 const post=(x,z,h)=>{
  log(m,[x,-1.35,z],[x,h,z],.085,{tint:grey[1],end:0xc4ad8d,sides:9})
  for(let j=0;j<3;j++)m.cord(Array.from({length:11},(_,k)=>[x+.091*sin(k*PI/5),h-.18+.029*j,z+.091*cos(k*PI/5)]),.016,twine,5)
 }
 for(let i=0;i<5;i++)post(side,1+3.6*i,1.04)
 for(let i=0;i<4;i++){
  const pt=t=>[side,.89-.31*sin(t*PI),1+3.6*(i+t)]
  m.cord(Array.from({length:13},(_,k)=>pt(k/12)),.019,twine,5)
  for(let j=0;j<6;j++)cork(m,...pt((j+.5)/6),PI/2)
 }
 post(side,22.6,.58)
 m.cord([[side,.36,15.4],[-2.72,.08,17.1]],.018,twine)
 m.cord([[side,.42,22.6],[-2.9,.06,21.3]],.018,twine)
 // Spare oar, knot hole, the low light by the hiding place.
 oar(m,[side+.26,.01,4],[side+.16,.83,6.8],{flat:[1,0,0]})
 m.facets('oak',0x302318,.46,.001,7.51,.052,.004,.041,9)
 m.beam('oak',grey[2],[side,.44,8.2],[side-.37,.44,8.2],.07)
 m.lamp(side-.29,.43,8.2,.76,{glow:2.2})
 kit.lights.push({x:side-.29,y:pier._y+.18,z:pier.z+8.2,colour:0xffab62,power:6,on:g=>g.day<.72})
 bow(m,side,.84,15.47)
 const short=b.at(stage.x,stage._y,stage.z)
 dryingStage(short.at(1.16,0,1.4))
 short.box('oak',0xccaa7c,0,0,2.3,stage.w,.014,.19)
 for(const x of [-1.06,1.06])short.round('plain',iron,x,.014,2.3,.012,.004)
 short.cord([[1.13,.02,6],[2.1,.11,6.9]],.016,twine)
 short.cord([[1.13,.02,12],[2.3,.11,11]],.016,twine)
 // These two boards are the dry shelf between the cribs. Gravy's
 // blanket stays below, just clear of the wash.
 for(const x of [.93,1.23,1.53])m.box('oak',grey[2],x,-.46,6.4,.29,.046,1.55)
 for(const z of [5.75,7.05])m.beam('oak',grey[3],[1.05,-.52,z],[1.5,-.14,z],.08)
 m.put('bedroll',1.32,-.4,6.4,.05,.65)
 m.put('bowl',1.35,-.41,6.96,-.1,.85)
 // Split cork on a tether, the last thing Sella watched.
 const water=-site.y-pier._y
 m.cord([[side,.03,8.2],[side-.05,water+.04,8.22],[side-.39,water+.02,8.33]],.011,twine)
 cork(m,side-.39,water+.03,8.33,-.22)
 m.put('fishbasket',side+.36,.01,9.4,-.13,.96)
 m.put('netheap',side+.43,.01,10.1,1.1,.86)
 m.put('coil',side+.45,.01,14.3,.1,.78)
 short.put('fishbasket',-.86,.01,8,.22,.84)
 short.put('keg',-.89,0,8.6,.13,.87)
 for(const p of [stage,pier]){
  const tip=b.at(p.to[0]+p.w*.42,p._y,p.to[1]-.4)
  tip.beam('plain',iron,[0,2.11,0],[0,2.11,.25],.024)
  tip.tube('plain',iron,[[0,2.11,.2],[0,2.03,.2],[0,2.03,.23]],.013,5)
 }
 const end=pier.to[1]-.4
 bow(b,pier.w*.42,pier._y+1.42,end+.09)
 // The talk camera and the normal greeting still belong to the people
 // system. For her first breath, keep her gaze on the escaping bubbles.
 const key=site.id+'.sella'
 const line=rescue(kit)
 let last=null,watch
 kit.turn=({eye,g,t})=>{
  line({g,t})
  const sella=g.talking===key&&g.mode==='dialog'&&g.population?.live.get(key)
  if(!sella)watch=null
  else if(sella.at?.jetty===pier){
   watch??={start:t,next:0}
   const age=t-watch.start
   if(age<2.3){
    const at=kit.toWorld(side-.21,sella.at.z+1.55-age*.63)
    g.population.hold(key,at)
    if(age>=watch.next){
     g.ripple?.(at.x,at.z,.14)
     watch.next+=.45
    }
   }
  }
  if(!eye||g.mode!=='play'||!g.walker?.steps||g.walker.row)return
  const deck=eye.x<5?pier:stage
  const on=abs(eye.x-deck.x)<deck.w/2&&eye.z>deck.z&&eye.z<deck.to[1]&&abs(g.walker.y-site.y-deck._y)<.24
  if(!on){last=null;return}
  if(last&&hypot(eye.x-last.x,eye.z-last.z)<2.4)return
  if(last&&t-last.t>.45)g.sound?.emit('creak',{at:{...kit.toWorld(eye.x,eye.z),y:g.walker.y},v:.48,rate:.78+.17*sin(eye.z)})
  last={x:eye.x,z:eye.z,t}
 }
}
