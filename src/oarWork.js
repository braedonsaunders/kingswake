import {shoreWork} from './shoreWork.js'
import {watchWork} from './watchWork.js'
import {towWork} from './towWork.js'
import {easternWork} from './letGoWork.js'
import {stepTarget} from '../shared/jobs.js'
import {postDecks} from '../shared/seaDecks.js'
import {floatingPoint,floatingPose} from '../shared/floatingDeck.js'
import {yardPatterns,yardVerbs} from './powderWork.js'
import {warmPatterns,warmVerbs,supper} from './warmWork.js'
import {Vector3} from 'three'
// Small work done on the town bench. Everything below is in metres.
// The work stays under the player's eye until the last hand lets go.
import {Mason,iron,brass} from './portsMason.js'
import {lathe} from './timbers.js'
import {calendar} from '../shared/season.js'
import {bow} from './wool.js'

const {PI,sin,cos,min,max}=Math
const cream=0xe5cca3,blue=0x315682,red=0x992821,pine=0x254e42,ash=0xad7749
const strip=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const ring=(x,y,z,r)=>strip(20,t=>[x+r*cos(t*PI*2),y,z+r*sin(t*PI*2)])
const clamp=k=>max(0,min(1,k))
function plump(b,col,x,y,z,w,h,d,m='canvas'){
 // Shared rings give the cap, cheeks and bone a continuous normal.
 for(let j=0;j<=12;j++)for(let i=0;i<=24;i++){
  const a=i*PI/12,t=j*PI/12,u=cos(a)*sin(t),v=cos(t),l=sin(a)*sin(t)
  const r=Math.hypot(u/w,v/h,l/d)
  const k=b.vertex(m,col,[x+w*u,y+h*v,z+d*l],[u/w/r,v/h/r,l/d/r],a*w,t*h)
  if(!i||!j)continue
  if(j!==1)b.link(m,k-26,k-25,k)
  if(j!==12)b.link(m,k-26,k,k-1)
 }
}
// Wadded folds, a chain stitch running through both lips of the seam.
function fold(b,col,x,y,z,w,d,h,trim){
 const front=z+d/2
 const at=(i,j)=>{
  const u=i/18,v=j/8
  return [x+w*(u-.5)+.005*sin(7*v+31*y),y+h*(.82+.19*sin(v*PI)+.1*sin(12*u+v)+.074*cos(18*u-3*v))+.004*cos(18*u-7*v),z+d*(v-.5)+.008*sin(8*u+21*y)]
 }
 for(let i=0;i<18;i++){
  for(let j=0;j<8;j++)b.face('canvas',col,at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j))
  const a=at(i,8),c=at(i+1,8)
  b.face('canvas',col,[a[0],y,a[2]],[c[0],y,c[2]],c,a)
  b.tube('plain',trim,[a,[c[0]-.003,c[1]-.007,c[2]+.002]],.002,4)
 }
 for(const i of [0,18])for(let j=0;j<8;j++){
  const a=at(i,j),c=at(i,j+1)
  b.face('canvas',col,[a[0],y,a[2]],[c[0],y,c[2]],c,a)
  b.face('canvas',col,[c[0],y,c[2]],[a[0],y,a[2]],a,c)
 }
 b.cord(strip(15,t=>[x+w*(t-.5),y+.004,front+.003*sin(9*t)]),.004,trim,5)
}

function hem({part,spot,cold}){
 const tops=[],counts=[10,8,4],highs=[.207,.17,.108]
 counts.forEach((n,i)=>{
  const x=(i-1)*.278,h=highs[i],d=.45-i*.061,col=[pine,red,blue][i]
  part(b=>{
   for(let j=0;j<n;j++)fold(b,j%2?col:cream,x+.009*sin(17*j),j*h/n,.014*cos(12*j+i),.247,d,h/n,j%2?cream:col)
   for(const f of [-1,1])b.cord([[x+.08*f,h,-d*.5],[x+.08*f,h+.004,d*.5],[x+.08*f,.003,d*.51]],.007,0xb5996e,6)
  })
  tops.push(part(b=>{
   fold(b,col,0,0,0,.253,d,.031,cream)
   for(let j=0;j<n;j++){
    const x=-.105+.021*j
    b.tube('canvas',cream,strip(12,t=>[x+.0015*sin(8*t),.033+.005*sin(PI*t),.02+.064*t]),.004,5)
   }
   for(const z of [-d*.41,-d*.365])b.tube('canvas',cream,strip(40,t=>[.246*(t-.5),.035+.003*sin(16*t),z+.006*sin(7*t)]),.003,5)
   if(i===2){
    b.tube('plain',red,strip(17,t=>[.11-.23*t,.033,.12+.012*sin(10*t)]),.006)
   }
  },x,h,0))
  if(i===2){
   const knot=part(b=>bow(b,0,0,0))
   knot.scale.setScalar(.18)
   knot.rotation.x=-PI/2
   knot.position.set(.046,.043,.084)
   tops[i].add(knot)
  }
  spot(x,h+.036,.045,['Lift the long hem','Lift the middling hem','Ease out the red thread'][i])
 })
 return {hint:[cold?'Rub the frost off the long hems first':'Count the long hems first','Ten long. Now the middle bundle.','Ten and eight. Pull the little red loop.'],
  result:'Four small. Twenty-two. A whole side comes open.',sound:'page',
  move:(n,k)=>{for(let i=0;i<3;i++){
   tops[i].rotation.x=.98*k(i)
   tops[i].position.y=.73+highs[i]+(.45-i*.061)*.415*k(i)
   tops[i].position.z=-k(i)*.061
  }}}
}
function joint({part,spot,cold}){
 part(b=>{
  lathe(b,'oak',0x775035,0,0,0,[[.24,0],[.25,.055],[.24,.068],[0,.068]],24)
  for(let i=0;i<5;i++)b.tube('oak',0x543321,ring(0,.069,0,.06+i*.036),.002,4)
  b.tube('plain',cream,[[-.37,.113,0],[.25,.115,0]],.029)
  plump(b,cream,-.35,.112,0,.047,.043,.055,'plain')
 })
 const cuts=[-.122,.006,.134].map((x,i)=>part(b=>{
  const r=i===1?.136:.112
  plump(b,0x7c3628,0,0,0,.092,.091,r,'plain')
  for(const z of [-.069,.035,.08])b.tube('plain',0xc87b54,strip(10,t=>[(t-.5)*.13,.076+.014*sin(t*PI)-z*z*3,z+.01*cos(6*t)]),.008)
  b.cord(strip(18,t=>[0,.097*cos(t*PI*2),r*sin(t*PI*2)]),.005,cream)
 },x,.16,0))
 const blade=part(b=>{
  b.box('plain',iron,.026,.004,0,.02,.095,.215)
  b.beam('brass',cream,[.025,0,-.106],[.025,0,.106],.006,.011)
  b.tube('oak',ash,[[.026,.068,.09],[.026,.113,.24]],.025)
 },-.082,.245,0)
 for(const x of [-.06,.07])spot(x,.231,0,cold?'Saw through the frozen joint':'Cut through the score')
 return {hint:['Find the first score beside the bone','One more, by the short end'],result:'It comes away clean. Enough for forty.',sound:'thump',
  move:(n,k)=>{blade.position.x=-.086+.13*k(0);blade.position.y=.98-.155*(sin(k(0)*PI)+k(1));cuts[0].position.x=-.122-.082*k(0);cuts[2].position.x=.134+.078*k(1)}}
}
function tub({part,spot,cold}){
 const tub=part(b=>{
  lathe(b,'oak',0x70472f,0,0,0,[[.27,.02],[.237,.315],[0,.315],[.001,.29],[.22,.28],[.25,.02],[.27,.02]],24)
  for(let i=0;i<24;i++){
   const a=PI*i/12
   b.beam('oak',0x39241b,[.27*sin(a),.02,.27*cos(a)],[.237*sin(a),.31,.237*cos(a)],.005)
  }
  for(const y of [.05,.262])b.round('plain',iron,0,y,0,.272-.104*y,.026,.269-.104*y,24)
  b.cord([[-.08,.212,.249],[-.075,.153,.309],[0,.14,.342],[.075,.153,.309],[.08,.212,.249]],.017,cream)
  for(const x of [-.08,.08])plump(b,brass,x,.212,.25,.021,.021,.019,'brass')
 })
 part(b=>{
  for(let i=0;i<13;i++)plump(b,i%2?0x2b2726:0x444142,.12*sin(i*4),.026,.13*cos(i*4),.048,.029,.04,'plain')
  if(cold)for(let i=0;i<6;i++)plump(b,0xb3d1d9,.21*cos(i),.014,.21*sin(i),.062,.015,.039,'glass')
 })
 spot(0,.16,.31,cold?'Ease the frozen handle free':'Lift the rope handle')
 spot(0,.42,.14,'Knock on the hollow stave')
 return {hint:['Lift at the rope. The back edge stays down.','Tap the rim. Listen underneath.'],result:'Two taps. A little way apart.',echo:true,
  move:(n,k)=>{const a=.67*k(0);tub.rotation.x=-a;tub.position.y=.73+.27*sin(a)+.012*sin(k(1)*PI)}}
}
function flue({part,spot,cold}){
 const pipe=part(b=>{
  lathe(b,'plain',iron,0,0,0,[[.112,0],[.082,.25],[.112,.26],[.112,.286],[.087,.287],[.068,.12]],16)
  for(const y of [.058,.23])b.round('brass',0xac633a,0,y,0,.114-y*.092,.021,.112-y*.092,18)
  b.cord([[-.091,.2,0],[0,.371,0],[.091,.2,0]],.011,cream)
 },-.22,0,.02)
 part(b=>{
  for(let i=0;i<15;i++)b.tube('oak',i%3?ash:0x77512e,strip(24,t=>[.16+(.169+.018*cos(i))*cos(t*2*PI),.025+.007*i+.023*sin(16*t+i),.135*sin(t*2*PI+i*.05)]),.009,5)
  const post=[-.22,.647,-.218],end=[-.22,.647,.02]
  b.beam('oak',ash,[-.22,.015,-.218],post,.044)
  b.beam('oak',ash,post,end,.044)
  b.beam('oak',ash,[-.22,.42,-.218],[-.22,.647,-.063],.036)
  b.cord([end,[-.136,.653,.024],[-.047,.153,.216]],.008,cream)
  for(let j=0;j<4;j++)b.cord(ring(-.22,.586+j*.014,-.218,.033),.008,ash)
  for(const x of [-.08,.08])b.round('oak',ash,x,.005,.216,.027,.16,.027)
  b.tube('oak',0x77512e,[[-.14,.145,.216],[.15,.145,.216]],.029)
  for(let i=-4;i<=4;i++)b.cord(strip(15,t=>[i*.014,.145+.036*cos(t*PI*2),.216+.036*sin(t*PI*2)]),.008,cream,5)
 })
 const fall=part(b=>b.cord([[0,0,0],[0,-.276,0]],.009,cream),-.22,.647,.02)
 const wire=part(b=>{
  for(let i=0;i<3;i++)b.tube('brass',0xdf853e,strip(22,t=>[.13*cos(8*t+i),.044*cos(11*t),.1*sin(8*t)]),.006)
  b.tube('plain',iron,strip(15,t=>[.087+.052*cos(5*t),.023+.056*sin(5*t),0]),.012)
 },.16,.15,0)
 spot(0,.15,.216,'Wind the spare flue up')
 spot(.16,.144,0,'Free the copper strands')
 return {hint:[cold?'Wind slowly. The rope is stiff with frost.':'Turn the spindle between the posts','Lift the loose wire from the thatch'],result:'Half cut clean through. The rest pulled apart.',sound:'rope',
  move:(n,k)=>{
   pipe.position.y=.73+.26*k(0);fall.scale.y=1-.26/.276*k(0)
   wire.position.y=.88+.18*k(1);wire.rotation.x=.95*k(1)
  }}
}
function coat({part,spot,cold},map=false){
 const c=map?blue:pine
 part(b=>{
  fold(b,cream,0,.004,0,.72,.45,.037,c)
  for(const f of [-1,1]){
   const arm=b.at(f*.28,.045,-.02,-f*.36)
   fold(arm,c,0,0,0,.122,.39,.038,cream)
   fold(arm,0x8b643c,0,.005,.17,.13,.069,.039,cream)
  }
  if(map){
   for(let i=0;i<8;i++){
    const x=-.106+i*.015,z=.14-i*.033
    b.beam('canvas',0x66432d,[x,.058,z],[x+.071,.058,z],.011)
    b.tube('plain',iron,ring(x+.083,.061,z,.009),.003,5)
    if(i<5)b.beam('canvas',0x81442d,[-.154,.06,-.004-.021*i],[-.11,.06,-.004-.021*i],.007)
   }
   b.tube('plain',blue,[[-.15,.056,.18],[-.11,.056,.14],[.01,.056,-.095],[.082,.056,-.089],[.14,.056,.091]],.008)
   b.tube('plain',red,[[.11,.06,.09],[.17,.06,.09],[.17,.06,.15],[.11,.06,.15],[.11,.06,.09]],.006)
  }else{
   b.tube('brass',brass,[[-.067,.064,.034],[.138,.064,.034],[.138,.064,.094]],.014)
   b.tube('brass',brass,ring(-.105,.064,.034,.048),.012)
   b.beam('brass',brass,[.099,.064,.034],[.099,.064,.081],.017)
   b.cord([[-.14,.071,.046],[-.18,.067,.099],[-.17,.048,.22]],.006,red)
   plump(b,ash,-.146,.086,.162,.046,.028,.024,'oak')
   plump(b,ash,-.113,.115,.151,.021,.021,.021,'oak')
   b.tube('oak',0xe8a144,[[-.108,.114,.15],[-.075,.111,.151]],.008)
   plump(b,iron,-.108,.131,.16,.004,.004,.004,'plain')
   lathe(b,'brass',brass,-.14,.006,-.253,[[0,0],[.047,.004],[.032,.05],[.029,.07],[.005,.089]],16)
   b.cord([[-.14,.085,-.253],[-.09,.04,-.228],[-.071,.066,-.209]],.006,ash)
  }
 })
 const flaps=[-1,1].map(f=>part(b=>{
  fold(b,c,0,.001,0,.206,.429,.044,cream)
  b.face('canvas',c,[-.102,0,-.212],[.102,0,-.212],[.102,0,.212],[-.102,0,.212])
  b.tube('canvas',cream,[[-.084,-.002,-.204],[-.086,-.002,.188],[.09,-.002,.196],[.087,-.002,-.204]],.004)
  for(let j=-2;j<=2;j++)b.round('brass',brass,-f*.074,.043,j*.066,.012,.009,.012,8)
  b.tube('canvas',cream,[[-f*.086,.056,-.205],[f*.061,.066,-.145],[-f*.052,.053,-.022]],.015)
 },f*.104,.083,0))
 spot(-.075,.129,-.113,map?'Turn back the blue lapel':'Free the bell line')
 spot(.075,.129,.106,map?'Unfold the lining':'Unpin the other sleeve')
 return {hint:[map?(cold?'Warm the stiff collar in your hands':'Start at the collar'):cold?'Work the ice out of the cord by the collar':'Start at the bell, by the collar','Ease the right side open'],result:map?'Big stair. Little stair. The blue goes out.':'A key, sewn into the lining.',sound:map?'page':'bell-ship',
  move:(n,k)=>flaps.forEach((o,i)=>{const f=i?1:-1,u=k(i);o.rotation.z=f*u*2.91;o.position.x=f*(.104+.17*u);o.position.y=.813+.125*sin(u*PI)+.051*u})}
}
function litter({part,spot,cold}){
 const bed=part(b=>{
  fold(b,cream,0,.015,0,.69,.41,.056,ash)
  for(const f of [-1,1]){
   if(cold)b.tube('oak',0x73432c,[[-.48,.104,.186*f],[-.43,.027,.186*f],[-.33,.018,.186*f],[.43,.018,.186*f]],.026)
   b.tube('oak',ash,[[-.43,.073,.186*f],[.43,.073,.186*f]],.027)
   for(let i=0;i<4;i++)b.cord(strip(14,t=>[-.32+.014*i,.073+.035*cos(PI*2*t),.186*f+.035*sin(PI*2*t)]),.006,red)
  }
  b.cord(ring(.21,.073,.004,.069),.012,0x674927)
 })
 const rope=part(b=>b.cord(strip(20,t=>[.3,.12+.22*sin(PI*t),.19-.38*t]),.014,cream))
 spot(-.303,.092,.17,cold?'Bind the runner':'Bind the pole')
 spot(.3,.18,0,'Take the weight')
 return {hint:['Bind the near pole with the red cord','Listen. Wait for two knocks before you lift.'],wait:2.5,echo:true,result:'“I’ve got you.” Now his hand opens.',move:(n,k)=>{
   bed.position.y=.73+.147*k(1);rope.position.y=bed.position.y
   bed.rotation.z=rope.rotation.z=.084*k(1)
  }}
}
const patterns={...shoreWork,...watchWork,...towWork,...easternWork,...warmPatterns,...yardPatterns,hem,joint,tub,flue,coat,map:ctx=>coat(ctx,true),litter}
const verbs={...warmVerbs,...yardVerbs,joint:'Take the knife.',tub:'Lift the tub.',flue:'Wind up the pipe.',coat:'Draw in the line.',map:'Open the coat.',litter:'Rig the poles.'}
export const oarVerb=key=>verbs[key]||'Take a closer look.'
// Keep the piece in front of both players through the question. The gun
// port comes before the first blow. The other questions follow the work.
export function workAtChoice(e){
 const {step,index,job}=e
 if(step.do!=='choose'||step.work||step.x==null)return
 for(const i of [index-1,index+1]){
  const piece=job.steps[i]
  if(piece?.work&&piece.yaw!=null&&piece.x===step.x&&piece.z===step.z)
   return {...e,step:piece,settled:i<index}
 }
}
export function workPose(entry,w){
 const s=entry.step,t=stepTarget(entry,w.time,w)
 const yaw=s.yaw,r=s.reach??.98,x=t.x+r*sin(yaw),z=t.z-r*cos(yaw)
 const deck=s.post&&!t.ice&&postDecks.get(s.post)
 if(!deck)return {x,y:t.y??s.floor,z,yaw:-yaw}
 const {pitch,roll}=floatingPose(deck,w.time)
 return {...floatingPoint(deck,x-deck.x,z-deck.z,w.time),yaw:-yaw,pitch,roll}
}
export function placeWork(root,pose){
 const {x,y,z,yaw,pitch=0,roll=0}=pose
 root.position.set(x,y,z)
 root.rotation.set(pitch,yaw,roll,'YXZ')
}

export const benchWork={thing:true,make(root,say,g,entry){
 const height=entry.step.yaw==null?.73:0
 const pieces=[],taps=[],cold=entry.step.bank?!!stepTarget(entry,g.w.time,g.w)?.ice:calendar(g.w).season==='Winter'
 const part=(draw,x=0,y=0,z=0)=>{
  const b=new Mason()
  draw(b)
  const palette=g.sites.palette
  const o=b.finish({...palette,canvas:palette.plain});o.position.set(x,height+y,z);root.add(o)
  return o
 }
 const spot=(x,y,z,action)=>pieces.push({p:[x,height+y,z],b:{i:pieces.length},action})
 const a=patterns[entry.step.work]({part,spot,cold,plump,work:entry.step.work,ladder:!!g.p?.jobs?.done?.['fair.sail'],branch:entry.record?.b?.[0]})
 let other=false
 const side=a.either&&{b:{i:'other'},p:a.either.point,action:a.either.label}
 let until=0
 return {
  begin:()=>say.card(a.hint[0]),
  list:()=>side&&taps.length===a.either.at?[...pieces.slice(taps.length),side]:pieces.slice(taps.length),verb:(on,hit)=>hit.action,
  tap:()=>until?'Wait':null,
  use(on,t,hit){
   const i=taps.length
   if(until||!hit)return
   if(hit===side)other=true
   else if(hit!==pieces[i]){say.card(a.hint[i]);return}
   if(i&&t-taps[i-1]<(a.wait||.33)){if(a.wait)say.card('Wait for his answer.');return}
   say.grip?.(hit.p)
   taps.push(t)
   say.sound(a.sound||'knock',{v:.5,rate:1.14-.16*i})
   if(a.knocks&&i+1===pieces.length)a.knocks.forEach((s,j)=>say.later(s,()=>say.sound('knock',{v:j<5?.66:.39,rate:j<5?1.3:2.1})))
   if(a.echo&&i===(a.wait?0:1))for(const s of [.88,1.68])say.later(s,()=>say.sound('knock',{v:.72,rate:1.6}))
   if(i===1&&(entry.id==='salt.dawn'||entry.step.work==='jess'))say.later(.23,()=>say.answer?.())
   if(i+1===pieces.length)until=t+(a.duration??(a.echo&&!a.wait?2.65:1.65))
   say.card(until?a.result:a.hint[i+1])
  },
  update(dt,t){
   const k=(i,d=.48)=>entry.settled?1:taps[i]==null?0:clamp((t-taps[i]-.18)/d)
   a.move(entry.settled?pieces.length:taps.length,k,other)
   if(other&&a.smoke&&k(0)>.3&&k(0,2.6)<1&&t-(a.last||0)>.075){
    const p=root.localToWorld(new Vector3(...side.p))
    g.coldMist?.(p.x,p.y+.12,p.z,.55,1.4,-.43)
    a.last=t
   }
   if(a.wait&&taps.length===1&&t-taps[0]>=a.wait)say.card('Two knocks. Now lift.')
   if(until&&t>=until)say.read()
  },state:()=>({n:taps.length})
 }
}}

// The passenger takes the whole weight. Under the coverlet the baby
// stays asleep. There is no health, clock, collision or target on this prop.
export function basket(palette){
 const b=new Mason(),oval=(h,r,z=0)=>strip(72,t=>{
  const a=t*PI*2,w=r+.004*cos(18*a+z)
  return [.335*w*cos(a),h+.002*sin(6*a+z),.167*(r+.004*cos(18*a+z))*sin(a)]
 })
 for(let j=0;j<16;j++)b.tube('oak',j%3?0xb17b46:0x84522c,oval(.009*j,.86+.009*j,j*PI),.0058,5)
 for(let i=0;i<36;i++){
  const a=i*PI/18
  b.tube('oak',0xd09c66,strip(16,t=>[.337*(.87+.14*t)*cos(a),.14*t,.168*(.87+.14*t)*sin(a)]),.005)
 }
 b.cord(oval(.146,1),.012,ash)
 for(const f of [-1,1])b.cord(strip(20,t=>[f*(.315+.06*sin(PI*t)),.145+.078*sin(PI*t),.06*cos(PI*t)]),.015,cream)
 plump(b,cream,0,.082,0,.321,.072,.142)
 plump(b,blue,.045,.137,0,.232,.097,.129)
 // A knitted cap pulled well over the eyes, with a folded ribbed brim.
 plump(b,0x995340,-.163,.163,0,.084,.074,.079,'plain')
 plump(b,0x843531,-.201,.18,0,.079,.092,.089)
 for(let i=0;i<4;i++)b.tube('canvas',i%2?0xc65a41:0xdb835a,strip(21,t=>[-.174+.007*i-.019*sin(PI*t),.168+.096*sin(PI*t),.087*cos(PI*t)]),.006,6)
 for(let i=-1;i<=1;i+=2)b.tube('plain',0x442721,strip(8,t=>[-.143+.004*sin(PI*t),.234-.004*t,i*(.015+t*.023)]),.0018,5)
 plump(b,0xb97552,-.13,.233,0,.011,.01,.012,'plain')
 for(let i=0;i<5;i++){
  const x=-.104+.06*i
  b.tube('canvas',i%2?0x577877:0x456563,strip(19,t=>[x+.055*t,.13+.089*sin(PI*t),.118*cos(PI*t)]),.037,9)
 }
 b.tube('canvas',cream,strip(20,t=>[-.119+.046*t,.134+.101*sin(PI*t),.116*cos(PI*t)]),.013)
 for(let i=0;i<7;i++)b.cord(strip(9,t=>[.036+.07*t,.25-.08*t*t,.059+.014*sin(9*t+i)]),.003,0xe8b765)
 return b.finish({...palette,canvas:palette.plain})
}
export function carryingBaby(g){
 return !g.conjuring&&!g.angling?.active&&hasBasket(g.p,g.walker)
}
export function hasBasket(p,q){
 const rec=p?.jobs?.open?.['carry.cradle']
 return rec?.s===1&&q&&!q.swim&&!q.ride&&!q.deck&&!p.down&&!p.fishing&&!p.cast&&
  (q.row?q.seat:!rec.helping)&&Math.hypot(q.x+16784,q.z-11398)<54
}

// These pieces use the same life and distance checks as the other job marks.
// Each oar has a scarf joint just above the leather, under three turns of line.
function rack(b){
 for(const z of [-4.52,-2.26,0,2.26,4.52]){
  b.box('oak',0x67472d,0,0,z,.13,1.53,.11)
  b.beam('oak',ash,[-.19,.04,z],[0,.48,z],.083)
 }
 for(const h of [.13,1.14])b.box('oak',ash,-.066,h,0,.103,.115,9.26)
 for(let i=0;i<40;i++){
  const z=(i-19.5)*.224,H=2.48+.11*sin(i*17)
  const m=b.at(-.16,0,z,.26*cos(5*i)),c=[0xaa6532,0xbc8b58,0x75432c][i%3]
  m.round('oak',c,0,.023,0,.035,H-.59,.028,8)
  m.round('oak',0x4b2d21,0,.75,0,.04,.35,.04,8)
  for(let j=0;j<3;j++)m.round('hemp',cream,0,1.24+j*.026,0,.038,.023,.038,8)
  let last
  for(const [h,r] of [[-.7,.033],[-.53,.052],[-.18,.093],[-.055,.091],[0,.067]]){
   const row=[[-.019,H+h,-r],[.019,H+h,-r],[.019,H+h,r],[-.019,H+h,r]]
   if(last)for(let k=0;k<4;k++){
    const j=(k+1)%4
    m.face('oak',h>-.18?(i%5?pine:red):c,last[k],row[k],row[j],last[j])
   }
   last=row
  }
  m.face('oak',c,...last.reverse())
 }
}
function lastRing(b){
 b.round('oak',0x64422c,0,-.15,0,.142,1.13,.124,12)
 for(const y of [.08,.82,.941])b.round('plain',iron,0,y,0,.149,.047,.148,12)
 for(let j=0;j<6;j++)b.cord(ring(0,.44+j*.038,0,.161),.022,cream)
 b.tube('plain',iron,strip(26,t=>[.161*cos(2*PI*t),.655+.17*sin(2*PI*t),-.167-.034*sin(2*PI*t)]),.024)
 // Coal rubbed into a nail scratch. A second, pale cut catches the sun.
 const cuts=[[.102,-.01],[.157,-.045],[.121,-.056],[.068,-.053],[.027,-.031],[-.076,-.034],[-.14,-.063],[-.107,.003],[-.059,.033],[.064,.038],[.1,.015],[.102,-.01]]
 for(const path of [cuts,[[.019,-.031],[.047,-.087],[.091,-.1],[.119,-.076],[.12,-.055]],[[.01,-.003],[-.042,.01],[-.084,-.009]]]){
  for(const edge of [1,0])b.tube('plain',edge?0xb88757:0x29211e,path.map(([x,z])=>[x,.004,-.346+z+edge*.004]),edge?.004:.005,5)
 }
}
export function crossingMark(kind,palette){
 const b=new Mason()
 if(['gap','whole','home','hidden'].includes(kind))supper(b,kind,plump)
 else if(kind==='oars')rack(b)
 else if(kind==='ring')lastRing(b)
 else{
  fold(b,0x765336,0,-.11,0,.94,.55,.16,cream)
  fold(b,cream,0,.035,0,.87,.51,.087,red)
  for(let i=0;i<3;i++)b.tube('canvas',i===1?red:blue,[[-.415,.125,.12+i*.019],[0,.116,.13+i*.019],[.415,.12,.12+i*.019]],.009)
 }
 const o=b.finish(palette)
 if(kind==='ring'){
  const wool=new Mason()
  bow(wool,0,0,0)
  const knot=wool.finish(palette)
  knot.rotation.y=PI;knot.scale.setScalar(.57)
  knot.position.set(0,.468,-.205);o.add(knot)
 }
 if(kind==='pillow-full'){
  const infant=basket(palette)
  infant.position.y=.124;o.add(infant)
 }
 return o
}

// The rower sees the same wicker, cap and blanket in the passenger’s lap.
// Use the skiff’s existing two-hand grip in the seated figure’s frame.
const palm=new Vector3(),handle=new Vector3(),fingers=new Vector3()
export function holdBasket(actor,held,palette,t){
 if(actor.cradle)actor.cradle.visible=held
 if(!held)return
 if(!actor.cradle){
  actor.cradle=basket(palette)
  actor.group.add(actor.cradle)
 }
 const y=actor.bones.hips.position.y+.128+.008*sin(t*1.7)
 actor.cradle.position.set(0,y,-.38)
 actor.group.updateMatrixWorld(true)
 for(const side of [-1,1]){
  actor.hold(side,palm.set(.357*side,y+.201,-.38),handle.set(0,0,-1),1,fingers.set(-.21*side,-.93,-.17))
  actor.grasp(side,.94)
 }
}
