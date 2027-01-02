// A census, not a sample: every kind of foe as he is drawn on the road, every
// move he has. A fault of the kind shows up here whoever is wearing it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {roadFighter} from '../src/road.js'
import {makePerson} from '../src/people.js'
import {bladeLength} from '../server/blade.js'
import {blows,fighters} from '../shared/combat.js'
import {heavy} from '../shared/heavy.js'
import {World} from './sailors.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'

const everybody=[
 ...Object.keys(fighters).map(kind=>({kind})),
 ...Object.entries(heavy).map(([danger,h])=>({kind:h.kind,danger,size:h.scale,leader:true,group:'x'}))
]
const moves=Object.keys(blows).filter(m=>m!=='arrow'&&m!=='shot')
const figure=(who,move)=>{
 const e={id:1,index:0,x:0,y:0,z:0,hp:100,target:2,move,duration:.7,wind:0,swung:0,stun:0,...who}
 return {e,a:roadFighter(e),frame(now){this.a.update(now,0,0,false,this.e,now);this.a.group.updateMatrixWorld(true)}}
}

test('nobody’s head or hand jumps, whether a blow lands, is knocked aside, is heard early or meets a ball',()=>{
 const names=['head','hand1','hand-1'],at=new Vector3(),faults=[]
 for(const who of everybody)for(const move of moves)for(const scene of ['lands','knocked aside','heard early','shot drawing back','shot striking']){
  const f=figure(who,move),{e}=f
  let was,worst=0
  for(let i=0;i<130;i++){
   const now=1+i/60
   if(i===30)e.wind=now+.7
   // The stamp for a blow can be a little ahead of the time guessed by the page.
   if(e.wind&&now>=e.wind){e.swung=now+(scene==='heard early'?.05:0);e.wind=0}
   if(scene==='knocked aside'&&i===55){e.wind=0;e.stun=now+.7}
   // A ball arrives on the body at once, and takes the blow out of the arm.
   if(scene==='shot drawing back'&&i===62||scene==='shot striking'&&i===77)f.a.struck(0,1,1,0,{ball:.8,hard:true,part:'chest',side:1,x:0,z:1,time:now})
   f.frame(now)
   const pose=names.map(n=>f.a.bones[n].getWorldPosition(at).clone())
   if(was&&i>10)worst=Math.max(worst,...pose.map((q,k)=>q.distanceTo(was[k])))
   was=pose
  }
  // A clean swing carries a hand about 14 cm in a sixtieth of a second, and a
  // long-armed brute further. Half a metre or a metre is a snap.
  if(worst>.35*(who.size||1))faults.push([who.danger||who.kind,move,scene,+worst.toFixed(2)].join(' '))
 }
 assert.deepEqual(faults,[])
})

test('no foe can hit from further off than the weapon he is drawn with',()=>{
 const hilt=new Vector3(),tip=new Vector3(),faults=[]
 for(const who of everybody)for(const move of moves){
  // A shove is the body behind a shield. A knife belongs to those who follow up with one.
  if(move==='shove'||move==='knife'&&!['bandit','corsair'].includes(who.kind))continue
  const f=figure(who,move),{e}=f
  e.wind=2
  for(let i=0;i<=60;i++)f.frame(1+i/60)
  e.wind=0;e.swung=2
  let drawn=0
  for(let i=0;i<8;i++){f.frame(2+i/60);if(f.a.edge(hilt,tip))drawn=Math.max(drawn,-tip.z)}
  if(Math.abs(bladeLength(e,move)-drawn)>.1)faults.push([who.danger||who.kind,move,'drawn',drawn.toFixed(2),'allowed',bladeLength(e,move)].join(' '))
 }
 assert.deepEqual(faults,[])
})

// Every kind, stood by a camp's fire, and a rifleman well outside the camp who
// fires once and misses. Nobody carries on as he was, and nobody stands there.
test('a shot from far off is answered by every kind of foe, even a miss',()=>{
 const faults=[],camp=byRoad.get('road-oak'),fire={x:camp.x,z:camp.z},from={x:fire.x+90,z:fire.z}
 for(const who of everybody){
  const events=[],w=new World(null,v=>events.push(v)),p=w.add('rowan','Rowan'),m=w.marches
  for(const n of nearbyGrove(w.atlas.source,(from.x+fire.x)/2,(from.z+fire.z)/2,100))m.w.felled[n.id]=-1
  p.travel={...from,y:w.atlas.height(from.x,from.z),yaw:0,pitch:0,steps:0};p.district='';p.tool='musket';p.gear.musket=true;Object.assign(p.goods,{ammo:4});p.loaded={musket:1}
  Object.assign(m.w.encounters[camp.id],{spawned:true,looted:false,cleared:false,discovered:true})
  w.tick()
  const gun=who.danger?heavy[who.danger].gun:fighters[who.kind].gun
  const e={id:++m.w.serial,hp:100,full:100,name:who.kind,gun,wild:true,index:0,group:camp.id,...fire,y:w.atlas.height(fire.x,fire.z),angle:0,walk:0,stun:0,next:0,wind:0,beat:0,size:1,...who,leader:undefined,group:camp.id}
  m.w.enemies.length=0;m.w.enemies.push(e)
  // Three metres wide of him.
  p.travel.yaw=Math.atan2(e.x-p.travel.x,p.travel.z-e.z)+.033;p.travel.pitch=0
  w.action(p,{type:'combat',move:'attack',seed:1})
  for(let t=0;t<130;t++){p.hp=100;w.tick()}
  const answered=events.some(v=>(v.kind==='report'||v.kind==='loose')&&v.id===e.id),closed=90-Math.hypot(e.x-from.x,e.z-from.z)
  if(e.hp<100||!answered&&closed<14)faults.push([who.danger||who.kind,'closed',closed.toFixed(0),'target',e.target,'moved',Math.hypot(e.x-fire.x,e.z-fire.z).toFixed(1),'still here',m.w.enemies.includes(e),'hp',e.hp].join(' '))
 }
 assert.deepEqual(faults,[])
})

test('nobody who fights skates, going ahead, back or sideways: the down foot stays put',()=>{
 const faults=[],watch={kind:'vanguard',watch:true}
 const ways=[['ahead',0,-1],['back',0,1],['left',-1,0],['right',1,0]]
 for(const who of [...everybody,watch])for(const speed of [1.6,fighters[who.kind].speed,4.9])for(const [way,dx,dz] of ways){
  const f=figure(who,'cut'),a=who.watch?makePerson('vanguard','guard'):f.a,{e}=f,slides=[]
  let was
  for(let i=0;i<200;i++){
   e.x=dx*speed*i/60;e.z=dz*speed*i/60;a.group.position.set(e.x,0,e.z)
   a.update(1+i/60,Math.min(1,speed*.32),0,false,{...e,swung:-5},1+i/60);a.group.updateMatrixWorld(true)
   const feet=[1,-1].map(s=>a.bones['foot'+s].getWorldPosition(new Vector3()))
   const k=feet[0].y<feet[1].y?0:1
   if(i>60&&Math.abs(feet[0].y-feet[1].y)>.03&&was[k].y<=was[1-k].y)slides.push(Math.hypot(feet[k].x-was[k].x,feet[k].z-was[k].z)*60)
   was=feet
  }
  slides.sort((x,y)=>x-y)
  const median=slides[slides.length>>1]
  if(!(median<speed*.2))faults.push([who.watch?'watch':who.danger||who.kind,way,'at',speed,'slides',median?.toFixed(2)].join(' '))
 }
 assert.deepEqual(faults,[])
})
