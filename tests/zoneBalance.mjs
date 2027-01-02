// node tests/zoneBalance.mjs [seeds]. Two ways of fighting against the
// same foes on the Ash road: reading the blows, with a person's delay and
// mistakes, and swinging as fast as the arm allows. Gear, skill and the
// foe's region go up together. zoneBalance.test.js holds the wanted times.
import {World} from './sailors.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {setRank,maxHealth,maxStamina,base} from '../shared/growth.js'
import {suggestions} from '../shared/beginnings.js'
import {zones,zoneOf} from '../shared/duel.js'
import {armour} from '../shared/armour.js'
import {fighters} from '../shared/combat.js'
import {armCaptain} from '../shared/heavy.js'
import {visible} from '../server/combat.js'
import {bodyHeight} from '../shared/hunt.js'
import {powerAt} from '../shared/ladder.js'
import {distance} from '../shared/rules.js'
import {walkable} from '../shared/lakeside.js'
import {clearing} from './huntSites.mjs'
const camp=byRoad.get('road-ash')
// 'spent' is the points a player of that standing would have in each of
// strength, stamina and health. START=1 in the environment gives the starter
// the fighter's ready answer to who they were.
const stages={starter:{rank:1,tier:1,spent:0},middle:{rank:50,tier:5,spent:10},late:{rank:100,tier:10,spent:20}}
const start=process.env.START?suggestions[0]:null

// The same seed gives the same fight, whatever ran before it.
function seeded(seed){
 let a=seed*2654435761>>>0
 return ()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
}
// Each class of weapon with the skills that go with it. 'pair' is a sword
// with a knife in the other hand.
const weapons={
 sword:['oneHanded','blade'],maul:['twoHanded','hammer'],waraxe:['twoHanded','axe'],boardingaxe:['oneHanded','axe'],
 spear:['twoHanded'],pair:['dualWield','oneHanded','blade'],hands:[]
}
function dress(p,stage,weapon='sword',strength){
 const {rank,tier,spent}=stages[stage]
 p.tool=weapon==='pair'?'sword':weapon;p.district=''
 if(weapon==='pair'){p.belt=['knife'];p.gear.knife=rank>1?tier:1}
 else if(weapon!=='sword'&&weapon!=='hands')p.gear[weapon]=rank>1?tier:1
 for(const tree of [...weapons[weapon],'block','heavyArmor'])setRank(p,tree,rank)
 if(rank>1){
  if(weapon==='sword'||weapon==='pair')p.gear.steel=tier
  for(const [k,a] of Object.entries(armour))if(a.make===(rank===50?'mail':'parade')){p.gear[k]=tier;p.worn[a.at]=k}
  for(const stat of ['strength','stamina','health'])p.growth.spent[stat]=spent
 }
 if(start&&rank===1){p.growth.spent={...start.give};for(const tree of start.majors)setRank(p,tree,10)}
 if(strength)p.growth.spent.strength=strength-base
 p.hp=maxHealth(p);p.stamina=maxStamina(p)
}

function fight(stage,kinds,plan,seed=1,{players=1,limit=150,gentle,weapon,strength}={}){
 const was=Math.random,random=seeded(seed);Math.random=random
 try{return run(stage,kinds,plan,random,players,limit,gentle,weapon,strength)}finally{Math.random=was}
}
function run(stage,kinds,plan,random,players,limit,gentle,weapon,strength){
 const gone=new Set()
 const world=new World(null,m=>{if(m.fell||m.kind==='hurt'&&m.fatal)gone.add(m.only??m.id)}),{w}=world,v=w.province
 w.time=500+random()
 const crew=[]
 for(let i=0;i<players;i++){const p=world.add('p'+i,'Walker '+i);dress(p,stage,weapon,strength);crew.push(p)}
 let foes
 if(kinds[0]==='wolf'){
  const p=crew[0],{id}=clearing(world,p,'wolf',7+2*random())
  dress(p,stage,weapon,strength);world.tick()
  foes=Object.values(v.tracks).filter(o=>o.group===v.tracks[id].group)
 }else{
  const x=camp.x+9,z=camp.z+9
  for(const n of nearbyGrove(world.atlas.source,x,z,40))v.felled[n.id]=-1
  crew.forEach((p,i)=>p.travel={x:x+i*1.9,z,y:world.atlas.height(x+i*1.9,z),yaw:0,pitch:0,steps:0})
  Object.assign(v.encounters[camp.id],{spawned:true,looted:false,cleared:false})
  foes=kinds.map((kind,i)=>{
   const at={x:x+(i%2?-1:1)*Math.ceil(i/2)*1.5,z:z-2.4-1.5*random()-(i>2?1.5:0)}
   const e={id:++w.serial,kind,wild:true,index:i,group:camp.id,...at,y:world.atlas.height(at.x,at.z),
    angle:Math.PI,walk:0,next:w.time+i*.3,wind:0,beat:Math.floor(random()*6),target:crew[i%players].id,alert:w.time+5,tier:stages[stage].tier,gentle}
   if(kind==='dwarf'){armCaptain(e,'hammer');e.look={people:'dwarf'};e.full=e.hp=Math.round(e.hp*powerAt(e.tier))}
   else e.full=e.hp=Math.round(fighters[kind].hp*powerAt(e.tier))
   v.enemies.push(e);return e
  })
  world.tick()
 }
 const hands=crew.map(p=>({p,q:p.travel,seen:new Map(),line:'right',down:false}))
 // The last of a pack runs off and does not come back.
 const live=o=>o.hp>0&&!(o.flee>w.time)&&!o.fled&&!o.yield&&!o.surrendered&&!(o.beast&&!o.target&&distance(o,crew[0].travel)>30)
 const done=(won,t)=>({won,t,hp:Math.max(0,Math.round(100*crew.reduce((n,p)=>n+(gone.has(p.id)?0:p.hp/maxHealth(p)),0)/players)),left:foes.filter(live).length})
 for(let i=1;i<limit*10;i++){
  for(const h of hands)if(!h.down&&(gone.has(h.p.id)||h.p.down||h.p.travel!==h.q||h.p.hp<=0))h.down=true
  if(!foes.some(live))return done(true,i/10)
  if(hands.every(h=>h.down))return done(false,i/10)
  for(const h of hands)if(!h.down)act(world,h,foes.filter(live),plan,random)
  world.tick()
 }
 return done(false,limit)
}

// One player's hands for a tenth of a second.
function act(world,h,foes,plan,random){
 const {p,q}=h,{w}=world,t=w.time
 if(!foes.length)return
 // A person sees a blow begin, and again when its line changes, and needs
 // a moment for either. Each is pressed a little early or late, now and then
 // in the wrong line, and now and then not at all.
 let threat=null,soon=Infinity
 for(const e of foes){
  const end=e.beast?e.launch:e.wind
  if(!(end>t)||e.target!==p.id)continue
  const key=e.id+':'+end.toFixed(1)+':'+zoneOf(e)
  let read=h.seen.get(key)
  if(!read){
   // One that starts outside the view is noticed late, if at all.
   const off=Math.abs(Math.atan2(Math.sin(Math.atan2(e.x-q.x,q.z-e.z)-q.yaw),Math.cos(Math.atan2(e.x-q.x,q.z-e.z)-q.yaw)))>.9
   h.seen.set(key,read=plan==='new'?{at:t+.32+.25*random()+(off?.2:0),lead:.08+.3*random(),miss:random()<.35,wrong:random()<.35}:
    {at:t+.2+.12*random()+(off?.12:0),lead:.1+.14*random(),miss:random()<(off?.2:.07),wrong:random()<.07})
  }
  if(end-t<soon){soon=end-t;threat={e,read,left:end-t}}
 }
 // Otherwise finish whoever is nearest done, if they are close enough.
 const reach=p.tool==='spear'&&!foes[0].beast?3.4:p.tool==='hands'?1.9:2.4
 const near=o=>distance(q,o)<reach?o.hp/(o.full||o.hp):2+distance(q,o)
 const e=threat?.e||foes.sort((a,b)=>near(a)-near(b))[0]
 const d=distance(q,e)
 q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
 if(e.beast)q.pitch=Math.atan2(e.y+bodyHeight(e)*.68-q.y-1.61,d)
 // Step round whatever stands between them.
 const hidden=d<3&&!visible(world.marches,q,e),way=q.yaw+(hidden?1.6:0)
 if((d>(p.tool==='spear'&&!foes[0].beast?2.6:p.tool==='hands'?1.35:1.7)||hidden)&&!(p.stagger>t)){
  const x=q.x+.26*Math.sin(way),z=q.z-.26*Math.cos(way)
  if(walkable(world.atlas,q,x,z,w.province)){q.x=x;q.z=z}
 }
 const cool=!(world.marches.cool.get(p.id)>t)
 if(plan==='wild'){
  p.guard=false
  if(d<reach+.2&&cool)swing('attack',zones[Math.floor(random()*4)])
  return
 }
 // The same, leaning on the heavy stroke.
 if(plan==='flail'){
  p.guard=false
  if(d<reach+.2&&cool)swing(p.stamina>45?'heavy':'attack',zones[Math.floor(random()*4)])
  return
 }
 const guard=!!threat&&!threat.read.miss&&t>=threat.read.at&&threat.left<=threat.read.lead+.05
 p.guard=guard
 if(guard){
  p.zone=threat.read.wrong?zones[(zones.indexOf(zoneOf(e))+1)%4]:zoneOf(e)
  return
 }
 // Somebody new to it swings when it occurs to them, into whatever is there.
 if(plan==='new'){
  if(d<reach+.05&&cool&&soon>.3&&random()<.2)swing('attack',zones[Math.floor(random()*4)])
  return
 }
 if(soon<(p.tool==='maul'||p.tool==='waraxe'?.8:.55)||d>=reach+.05||!cool||p.stamina<=24)return
 const open=e.open>t||e.stun>t
 // Wait for an opening. Now and then try a line the guard is not on.
 if(!open&&random()>(e.beast?.5:.12))return
 // The slow edges are made to break a guard: put their weight into one.
 const power=(e.plate>0&&e.open>t||['maul','waraxe','boardingaxe'].includes(p.tool)&&!open&&e.guard)&&p.stamina>48
 const lines=['right','top','left','low'].filter(z=>z!==h.line&&!(e.guard&&z===(e.zone||'right')))
 h.line=lines[Math.floor(random()*lines.length)]
 swing(power?'heavy':'attack',h.line)
 // A knife in the other hand follows from behind a raised blade.
 function swing(move,zone){
  if(p.belt?.includes('knife')&&p.tool==='sword'&&move==='attack'&&random()<.5){
   p.guard=true;world.action(p,{type:'combat',move:'pair',zone});return
  }
  world.action(p,{type:'combat',move,zone})
 }
}

const median=list=>{const s=[...list].sort((a,b)=>a-b);return s.length?s[s.length>>1]:NaN}
function trial(stage,kinds,plan,seeds,options){
 const runs=Array.from({length:seeds},(_,i)=>fight(stage,kinds,plan,i+1,options))
 const wins=runs.filter(r=>r.won),losses=runs.filter(r=>!r.won)
 return {wins:wins.length,seeds,
  time:median(wins.map(r=>r.t)),mean:wins.reduce((n,r)=>n+r.t,0)/wins.length,worst:Math.max(...wins.map(r=>r.t)),
  hp:median(wins.map(r=>r.hp)),fall:median(losses.map(r=>r.t))}
}
const foeSets={
 raider:['bandit'],soldier:['vanguard'],dwarf:['dwarf'],'wolf pack':['wolf'],
 'three raiders':['bandit','bandit','bandit'],'two against five':['bandit','bandit','bandit','bandit','bandit']
}
const firstFight=['bandit','bandit','archer']
if(process.argv[1]?.endsWith('zoneBalance.mjs')){
 const seeds=+process.argv[2]||10,only=process.argv[3],weapon=process.argv[4]
 const text=r=>(r.wins?r.time.toFixed(1)+' s (worst '+r.worst.toFixed(1)+', '+r.hp+'% left)':'—')+' '+r.wins+'/'+r.seeds+(r.wins<r.seeds?', falls '+r.fall.toFixed(1):'')
 for(const [name,kinds] of Object.entries(foeSets))if(!only||name===only)for(const stage of Object.keys(stages)){
  const options={players:name==='two against five'?2:1,weapon}
  console.log(name.padEnd(17),stage.padEnd(8),'read',text(trial(stage,kinds,'read',seeds,options)).padEnd(46),'wild',text(trial(stage,kinds,'wild',seeds,options)))
 }
 // Bare fists have no tree: what a stronger arm is worth at each stage.
 if(!only||only==='fists')for(const name of ['raider','soldier'])for(const stage of Object.keys(stages))for(const strength of [5,30,55,100]){
  console.log(('fists, '+name).padEnd(17),stage.padEnd(8),('strength '+strength).padEnd(12),'read',text(trial(stage,foeSets[name],'read',seeds,{weapon:'hands',strength})))
 }
 // The opening's three scavengers against somebody new to games.
 if(!only||only==='first fight')for(const gentle of [true,false])
  console.log('first fight      ',gentle?'gentle  ':'ordinary','new ',text(trial('starter',firstFight,'new',seeds,{gentle})).padEnd(46),'wild',text(trial('starter',firstFight,'wild',seeds,{gentle})))
}
export {trial,foeSets,firstFight}
