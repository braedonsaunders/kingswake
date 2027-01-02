import {pressTime} from './fencing.js'
import {oarStrength} from '../shared/life.js'
import {stages,stageSlip} from '../shared/countryFerries.js'
import {redBoat,punt} from '../shared/longSlip.js'
import {bowLike} from '../shared/weapons.js'
import {awake} from '../shared/greatBeasts.js'
import {armedAtOars} from '../shared/waterMeetings.js'
import {caveNear} from '../shared/caves/index.js'
import {flood} from './foundering.js'
import * as T from 'three'
import {makeSkiff,skiffHull} from './boats.js'
import {floorWater,bilgeMaterial} from './webgpu/lakeBilge.js'
import {bilge} from './webgpu/lakeBucket.js'
import {hull,seats,scoop,pull,launch,near,ownId,reachable,shallows,slipOf,landing} from '../shared/skiffs.js'
import {distance} from '../shared/rules.js'
import {movingSiteById,carrySkiffOnMovingSite,movingSiteTieSpot,isTiedToMovingSite} from '../shared/movingSites.js'
import {holdTool} from '../shared/kit.js'
import {pad,cap} from './pad.js'
// The rowing skiffs, and whoever is in them. The one at the player's own oars is
// worked out here and told to the lake; all the others are drawn where the lake
// says, running on a little between one word and the next.
const {sin,cos,abs,min,max,exp,hypot,atan2}=Math
const far=420,wrap=a=>atan2(sin(a),cos(a)),up=new T.Vector3(0,1,0)
export function makeSkiffs(scene,chart,g,{wave,send,sky}){
 // The first public skiff comes into view at 420 m. Cut its shared
 // planks during a sailing start, leaving its gear and oars for then.
 if(g.p?.ship?.active&&!g.p.travel)skiffHull()
 const drawn=new Map(),land=()=>g.w.province,tilt=new T.Quaternion(),turn=new T.Quaternion(),level=new T.Quaternion(),spot=new T.Vector3(),line=new T.Vector3(),collar=new T.Vector3(),lean=.15
 const waterShapes=new WeakMap()
 let waterMaterial
 let boat=null,asked=0,told=-1,sent='',swell=0,shy=0,dryAt=0
 const all=()=>land().skiffs||{},rowing=()=>g.walker?.row?g.walker:null
 const free=k=>(!k||k==='sword'||bowLike(k))&&!!armedAtOars(g.w,g.p)
 const armed=()=>!!rowing()&&!g.walker.seat&&g.p.tool!=='hands'&&free(g.p.tool)
 const crewOf=id=>(g.players||[]).filter(p=>p.id!==g.p.id&&p.travel?.row===id)
 // --- Afloat ------------------------------------------------------------------
 function settle(m,at,dt){
  // The ends and sides give her trim. The weight sits amidships.
  const s=sin(at.yaw),c=cos(at.yaw),h=(u,v)=>at.dry?0:at.cave?.012*sin((at.x+s*u)*.8+(at.z-c*u)*.7+(g.clock||0)*1.3):wave(at.x+s*u+c*v,at.z-c*u+s*v),bow=h(1.5,0),aft=h(-1.5,0),r=h(0,.7),l=h(0,-.7),k=1-exp(-dt*(10-(m.load||0)*.84))
  const lift=(bow+aft+r+l+2*h(0,0))/6,load=m.load||0
  m.lift=m.lift===undefined?lift:m.lift+(lift-m.lift)*k
  m.pitch+=(atan2(bow-aft,3)*.8+(at.surge||0)*.011-m.pitch)*k
  m.roll+=(atan2(r-l,1.4)*.6+(at.lean||0)-m.roll)*k
  m.root.position.set(at.x,(at.y||0)+m.lift-.015*load-m.draft,at.z)
  m.root.rotation.set(m.pitch,-at.yaw,m.roll,'YXZ')
 }
 function show(id,s,dt){
  let m=drawn.get(id)
  if(!m){const root=makeSkiff(id.startsWith('own.'),id===redBoat,id.startsWith('jolly.'));if(s.cave)root.userData.caveKeep=true;m={root,at:{x:s.x,z:s.z,yaw:s.yaw,y:s.y||0,cave:s.cave||''},pitch:0,roll:0,beat:0,rate:0,l:0,r:0};scene.add(root);drawn.set(id,m)}
  const mine=boat&&rowing()?.row===id&&!g.walker.seat
  if(mine){Object.assign(m.at,{x:boat.x,z:boat.z,yaw:boat.yaw,y:boat.y,surge:boat.surge,lean:boat.lean});Object.assign(m,{beat:boat.beat,rate:boat.rate,l:boat.l,r:boat.r})}
  else{
   const crewed=crewOf(id).some(p=>!p.travel.seat),v=crewed?s.v||0:0,late=min(.3,g.line?.lag?.()||0),x=s.x+sin(s.yaw)*v*late,z=s.z-cos(s.yaw)*v*late,a=m.at
   if(hypot(x-a.x,z-a.z)>14)Object.assign(a,{x,z,yaw:s.yaw})
   const k=1-exp(-dt*6);a.x+=sin(a.yaw)*v*dt;a.z-=cos(a.yaw)*v*dt;a.x+=(x-a.x)*k;a.z+=(z-a.z)*k;a.yaw+=wrap(s.yaw-a.yaw)*k;a.y=s.y||0
   const work=crewed?max(abs(s.l||0),abs(s.r||0)):0;m.l+=((crewed?s.l||0:0)-m.l)*k;m.r+=((crewed?s.r||0:0)-m.r)*k
   m.rate+=((work>.05?(v>5.9?5.3:3.7):0)-m.rate)*k;m.beat+=m.rate*dt
   if(work>.15&&!g.far&&!(s.portage&&s.y))dabble(m,dt,.5)
  }
  if(m.lx!==undefined&&dt>0){const v=min(8,hypot(m.at.x-m.lx,m.at.z-m.lz)/dt);m.way=(m.way||0)+(v-(m.way||0))*(1-exp(-dt*4));if(m.way>.3&&!mine&&!(s.portage&&s.y))g.trails?.pass('b'+id,m.at.x,m.at.z,m.at.yaw,m.way,4.2,1.35)}
  m.lx=m.at.x;m.lz=m.at.z
  m.load=(g.walker?.row===id?1:0)+crewOf(id).length
  // She settles as water comes aboard. A full boat still floats
  // so both people can bail her out.
  const draft=.21*min(1,(s.bilge||0)/100)
  m.draft=draft+((m.draft??draft)-draft)*exp(-dt*1.6)
  m.at.dry=!!(s.portage&&m.at.y)
  settle(m,m.at,dt)
  const leap=g.w.time-s.heaveAt
  if(leap>=0&&leap<1.35){
   m.root.position.y+=1.08*sin(Math.PI*leap/1.35)
   m.root.rotation.z+=.27*sin(5.5*leap)
   if(mine&&m.lastHit!==s.heaveAt){m.lastHit=s.heaveAt;g.shake?.(.48)}
  }
  flood(m.root,land().damageAtSea?.['r'+id],g.w.time,2)
  if(s.bilge&&!m.pool)pool(m)
  m.pool?.update(s.bilge,m.pitch,m.roll,m.beat,max(abs(m.l),abs(m.r)),g.clock,dt)
  m.root.oars(m.l,m.r,m.beat,m.load&&(mine?!armed()&&g.p.waking==null&&(!g.conjuring||g.conjuring.rowing):crewOf(id).some(p=>!p.travel.seat&&p.tool==='hands'))?1:0,dt,1-(g.day??1),m.load>1)
  m.root.updateMatrixWorld(true);return m
 }
 // Each blade leaves a little eddy turning away from the boat.
 function dabble(m,dt,v){
  const was=m.bite,bite=cos(m.beat)>0;m.bite=bite
  if(was===undefined||was===bite||max(abs(m.l),abs(m.r))<.2)return
  m.root.blades.forEach((b,i)=>{
   if(m.root.second?i&&m.load<2:abs(i?m.r:m.l)<.2)return
   b.getWorldPosition(spot);g.ripple?.(spot.x,spot.z,bite?.47:.33,{wet:bite?.5:.8,spin:i?1:-1})
  })
  if(bite)g.sound?.emit?.('row',{v:v*(.75+.35*Math.random()),rate:.94+.14*Math.random(),at:{x:m.at.x,y:.3,z:m.at.z}})
  else if(Math.random()<.4)g.sound?.emit?.('creak',{v:v*.3,rate:1.25+.3*Math.random(),at:{x:m.at.x,y:.6,z:m.at.z}})
 }
 function update(dt,camera){
  const eye=camera.position,live=new Set(),book=all(),want=(id,s)=>{if(s&&!live.has(id)&&hypot(s.x-eye.x,s.z-eye.z)<far){live.add(id);show(id,s,dt)}}
  if(!rowing()){boat=null;tilt.identity()}
  for(const id in book)want(id,book[id])
  for(const p of stages)if(!book[p.key]&&abs(eye.x-p.x)<far+10)want(p.key,stageSlip(chart,p.key))
  for(const o of chart.ports)if(!live.has(o.id)&&!book[o.id]&&hypot(o.x-eye.x,o.z-eye.z)<far+260)want(o.id,slipOf(chart,o.id))
  const cc=caveNear(eye.x,eye.z);if(cc)for(const b of cc.boats||[]){const cid='cave:'+cc.id+':'+b.id;if(!live.has(cid)&&!book[cid])want(cid,slipOf(chart,cid))}
  for(const [id,m] of drawn)if(!live.has(id)){m.pool?.dispose();scene.remove(m.root);drawn.delete(id)}
 }
 // --- At the oars ----------------------------------------------------------------
 function tell(q){
  if(g.clock-told<.074)return
  told=g.clock
  if(q.seat)return send('expedition',{op:'move',x:q.x,z:q.z,yaw:q.yaw,pitch:q.pitch,tool:g.p.tool,zone:g.zone,pressSeen:pressTime(g),guard:!!g.p.guard,aim:!!g.aim})
  const n=(v,k=1e3)=>Math.round(v*k)/k,b=boat,[a,c]=[sin(b.yaw),-cos(b.yaw)]
  send('skiff',{op:'move',tool:g.p.tool,zone:g.zone,pressSeen:pressTime(g),guard:!!g.p.guard,aim:!!g.aim,...g.footsteps?.packet(q),x:n(b.x),z:n(b.z),yaw:n(b.yaw,1e4),v:n(b.vx*a+b.vz*c),l:n(b.l),r:n(b.r),look:n(q.yaw,1e4),pitch:n(q.pitch,1e4)})
 }
 function step(input,dt){
  const q=g.walker,id=q.row,s=all()[id],m=drawn.get(id)
  g.pace=0;q.lift=0;q.swim=false
  if(q.seat){
   // A guest is taken along, and turned with her.
   boat=null
   if(m){if(q.under!==undefined)q.yaw+=wrap(m.at.yaw-q.under);q.under=m.at.yaw;place(q,m.at,q.seat)}
   return tell(q)
  }
  // The client keeps its own tool selection. Stow it as the server does
  // when taking both oars, including a change of seats out on the lake.
  const defend=armed()&&!input.fwd&&!input.right
  if(!defend&&g.p.tool!=='hands')holdTool(g.p,'hands')
  if(!boat||boat.id!==id){if(!s)return;boat={...launch(s.x,s.z,s.yaw,s.y||0),id,cave:s.cave||(id.startsWith('cave:')?id.split(':')[1]:'')}}
  const open=g.mode==='play',b=boat,yaw=b.yaw,v0=b.vx*sin(yaw)-b.vz*cos(yaw)
  const drive=open&&!g.angling?.active?{fwd:input.fwd,turn:input.right,rush:input.run}:{fwd:0,turn:0}
  if(isTiedToMovingSite(s)){
   if(abs(drive.fwd)>.05||abs(drive.turn)>.05){delete s.tied;delete b.tied}
   else{
    b.tied=s.tied
    carrySkiffOnMovingSite(b,g.w.time,land().sites?.state)
    b.vx=b.vz=b.w=b.l=b.r=0
   }
  }
  if(g.angling?.active){b.vx*=exp(-dt*4);b.vz*=exp(-dt*4)}
  if(!isTiedToMovingSite(b))pull(b,drive,dt,{chart,land:land(),sea:s,dry:!!s?.portage,rower:g.p,strong:(s?.lostOars>g.w.time?.12:1)*oarStrength(g.p)*(awake(g.p,'bloodcurrent',g.w.time)?1.65:1),fend:g.shoves})
  const v=b.vx*sin(b.yaw)-b.vz*cos(b.yaw)
  b.surge=(b.surge||0)+(((v-v0)/max(dt,.004))-(b.surge||0))*(1-exp(-dt*5));b.lean=max(-.09,min(.09,-b.w*v*.016))
  q.yaw+=wrap(b.yaw-yaw);place(q,b,0)
  if(b.y&&s?.portage){
   if(m&&g.clock>(m.scrape||0)&&abs(v)>.5){
    m.scrape=g.clock+.61
    g.sound?.near('creak',b,q,.59)
   }
  }else if(m)dabble(Object.assign(m,{beat:b.beat,l:b.l,r:b.r}),dt,1)
  if(b.hit>.12&&!(shy>g.clock)){shy=g.clock+.55;g.sound?.emit?.('knock',{v:min(1,.35+b.hit),rate:.8});g.shake?.(.05+.14*b.hit);pad.rumble?.(b.hit*.5,b.hit*.3,90)}
  tell(q)
 }
 const place=(q,b,seat)=>{const {u}=seats[seat];q.x=b.x+sin(b.yaw)*u;q.z=b.z-cos(b.yaw)*u;q.y=(b.y||0)-.5}
 // The eye goes with the boat, and takes a little less of her roll than she does.
 function pose(camera,q,dt){
  const m=drawn.get(q.row);if(!m)return false
  const s=seats[q.seat||0];spot.set(0,1.18+(m.root.hull.seatDrop?.[q.seat||0]||0)+(g.scope?.k?.04:0),-s.u);m.root.localToWorld(spot)
  // Backs swing with the stroke.
  const work=m.load?max(abs(m.l),abs(m.r)):0,reach=q.seat?0:sin(m.beat)*work*(m.l+m.r<0?-1:1)
  spot.x+=sin(m.at.yaw)*.11*reach;spot.z-=cos(m.at.yaw)*.11*reach;spot.y-=.045*abs(reach)
  // The head turns on its neck, so the eye goes round it. The body hangs from there.
  collar.set(spot.x-sin(m.at.yaw)*lean,spot.y-.19,spot.z+cos(m.at.yaw)*lean)
  const look=q.yaw;spot.x=collar.x+sin(look)*lean;spot.z=collar.z-cos(look)*lean
  // Sit up to look over a passenger. Keep the neck at the oars.
  if(!q.seat)spot.y+=.105
  camera.position.copy(spot)
  turn.setFromAxisAngle(up,m.at.yaw)
  level.copy(m.root.quaternion).multiply(turn)
  turn.identity().slerp(level,g.options?.steadyDeck?.04:.38)
  tilt.slerp(turn,1-exp(-dt*5.4))
  camera.quaternion.premultiply(tilt);return true
 }
 // --- What E means ---------------------------------------------------------------
 const mineName=id=>String(id).startsWith('jolly.')?'the jolly boat':id===redBoat?'Kee’s red skiff':id===punt?'Nora’s punt':id===ownId(g.p)?'your canoe':String(id).startsWith('own.')?(g.players.find(p=>ownId(p)===id)?.name||'somebody')+'’s canoe':String(id).startsWith('regatta:')?'the regatta skiff':'the skiff'
 function handy(q){
  for(const o of near(chart,land(),q,6.5)){
   const m=drawn.get(o.id),s=m?{...o.s,...m.at}:o.s;if(!reachable(s,q))continue
   const crew=crewOf(o.id);if(crew.length>=seats.length)continue
   return {id:o.id,x:s.x,z:s.z,y:s.y||0,seat:crew.some(p=>!p.travel.seat)?1:0,host:crew[0]}
  }
  return null
 }
 // From dry land or the water: into her.
 function entry(q){
  const o=handy(q);if(!o)return null
  return {...o,text:o.seat?'Sit in the stern  ·  '+o.host.name+(String(o.id).startsWith('own.')?' has the lead paddle':' has the oars'):(String(o.id).startsWith('own.')?'Take the paddle  ·  ':'Take the oars  ·  ')+mineName(o.id).replace(/^./,c=>c.toUpperCase()),go:()=>send('skiff',{op:'take',id:o.id})}
 }
 // A skiff of one's own goes wherever its owner does.
 function carried(q){
  if(!g.p.gear?.skiff||q.swim||q.row||g.clock<asked)return null
  const s=all()[ownId(g.p)];if(s&&distance(s,q)<40)return null
  asked=0
  if(!carried.at||g.clock-carried.at>.35){carried.at=g.clock;carried.spot=shallows(chart,land(),q)}
  return carried.spot?{text:'Put your canoe in the water',go:()=>{asked=g.clock+2;send('skiff',{op:'launch'})}}:null
 }
 function offer(q){
  const m=drawn.get(q.row),b=q.seat?m?.at:boat;if(!b)return null
  if(q.seat&&!crewOf(q.row).some(p=>!p.travel.seat))return {text:'Take the oars',go:()=>send('skiff',{op:'take',id:q.row})}
  const speed=q.seat?abs(all()[q.row]?.v||0):hypot(b.vx,b.vz)
  if(g.clock-swell>.2){swell=g.clock;step.shore=speed<3.2?landing(chart,land(),b,q.yaw):null}
  const leave=()=>send('skiff',{op:'leave',yaw:q.yaw})
  const tiedCraft=movingSiteById(all()[q.row]?.tied?.site)
  if(q.row===punt&&all()[punt]?.bilge)return {text:'Bail the punt · '+Math.ceil(all()[punt].bilge/scoop)+' scoops',go:()=>send('skiff',{op:'bail'})}
  if(step.shore)return {text:tiedCraft?'Step onto '+tiedCraft.label:step.shore.y>(b.y||0)+.95?'Climb ashore':'Step ashore',go:leave}
  if(!q.seat&&tiedCraft)return {text:'Cast off from '+tiedCraft.label,go:()=>{delete all()[q.row]?.tied;if(boat)delete boat.tied;send('skiff',{op:'untie'})}}
  const tieSpot=!q.seat&&speed<2.8?movingSiteTieSpot(b,g.w.time,land().sites?.state):null
  if(tieSpot)return {text:'Tie alongside '+tieSpot.label,go:()=>send('skiff',{op:'tie'})}
  const water=all()[q.row]?.bilge||0
  if(water){
   dryAt=g.clock+1.6
   const n=Math.ceil(water/scoop)
   const warning=water>=95?'Skiff awash  ·  ':water>=60?'Taking water  ·  ':''
   return {text:warning+'Bail  ·  '+n+(n===1?' scoop':' scoops'),go:()=>send('skiff',{op:'bail'})}
  }
  // Give both hands time to notice the last bucket went overboard.
  if(speed<1.1&&g.clock>=dryAt)return {soft:true,text:'Slip over the side',go:leave}
  return null
 }
 const keys=()=>g.walker?.seat?(pad.on?[]:[['K','Fish'],['T','Spyglass']]):pad.on?[[cap('LS'),'Row and turn'],[cap('L3'),'Long strokes']]:[['W','Pull · Shift for long strokes'],['A','D','Turn'],['S','Back water'],['K','Fish'],['T','Spyglass']]
 function splash(x,z){
  g.sound?.emit?.('splash',{v:.8,at:{x,y:0,z}})
  g.ripple?.(x,z,2.2,{wet:2})
 }
 function pool(m){
  const hull=m.root.hull
  if(!waterShapes.has(hull))waterShapes.set(hull,floorWater(hull))
  return m.pool??=bilge(m.root,waterShapes.get(hull),waterMaterial??=bilgeMaterial(sky),(x,z)=>{
   m.root.localToWorld(spot.set(x,0,z));splash(spot.x,spot.z)
  })
 }
 function event(m){
  if(m.op==='launch')splash(m.x,m.z)
  if(m.op==='bail'){
   const boat=drawn.get(m.id)
   if(boat)pool(boat).bail(m.seat,g.clock)
  }
 }
 // For the wake, the friends and the hands.
 const under=()=>{const q=rowing(),m=q&&drawn.get(q.row);if(!m)return null;const b=m.at,v=q.seat?all()[q.row]?.v||0:boat?hypot(boat.vx,boat.vz):0;return {x:b.x,z:b.z,yaw:b.yaw,speed:v,length:hull.L,beam:hull.B,skiff:m.root}}
 const seatOf=p=>{if(p.travel===g.walker&&armed())return null;const m=p.travel?.row&&drawn.get(p.travel.row);if(!m)return null;const s=seats[p.travel.seat||0];spot.set(0,-.09+(m.root.hull.seatDrop?.[p.travel.seat||0]||0),-s.u);m.root.localToWorld(spot);return {x:spot.x,y:spot.y,z:spot.z,yaw:m.at.yaw,q:m.root.quaternion,oars:p.travel.seat?(m.root.second&&m.load>1?{l:m.l,r:m.r,beat:m.beat,root:m.root.second}:null):m,bucket:m.pool?.hands[p.travel.seat||0],neck:collar}}
 // Both hands are free between strokes while the watch is overhead.
 const mine=k=>{const q=rowing();return q&&!q.seat&&!free(k)?drawn.get(q.row):null}
 return {update,step,pose,entry,carried,offer,keys,event,under,seatOf,mine,armed,get boat(){return boat},drawn}
}
