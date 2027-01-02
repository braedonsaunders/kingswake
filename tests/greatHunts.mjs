import {setRank} from '../shared/growth.js'
// node tests/greatHunts.mjs [redthroat ...]
// Start on the last approach with the hunt in the journal where there is one.
// From here only movement and action packets, delivered one lake tick late.
// By default play all 88 combinations. N=1 GEAR=local PLAY=read runs
// the arrival kit solo. GEAR=starter uses an unarmoured new hunter for Red-Throat.
// PLAY=still stops at the first warning and
// waits for damage without guarding. Use BEFORE=1 for the same inputs on an old build.
import assert from 'node:assert/strict'
import {wingHunt,across,waveSpeed} from '../shared/wingHunts.js'
import {armour} from '../shared/armour.js'
import {BEST,regionTier} from '../shared/ladder.js'
import {World} from './sailors.js'
import {dens,bell,procession,ringStones} from '../shared/greatBeasts.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {launch} from '../shared/skiffs.js'
import {allJobs,readJob,stepTarget} from '../shared/jobs.js'
import {pileDistance} from '../shared/goods.js'
import {distance} from '../shared/rules.js'

const {atan2,cos,sin,min,max}=Math
// The long journeys use the same combat decisions, with the traveller's
// actual condition and whatever weather they found at the den.
export function huntPlan(kind,w,{careful=true,mistakes=0,stone=[0],cracks=new Set(),gone=new Set()}={}){
 const h=dens[kind],v=w.province,row=h.water&&!h.bell
 const leaps=[],orders=[]
 return function plan(p,k,i,e){
  const q=p.travel
  if(!q||p.down||gone.has(p.id))return []
  let tool=kind==='quarrywarden'?'maul':'sword',cast=false,attack=false
  // Brace early on every fifth tell. The shield absorbs an ordinary
  // blow but a heavy one can crack it. Otherwise time a deflection.
  const brace=(e?.beat+k)%5===1
  const now=w.time,left=(e?.move==='stoop'?e.wind:e?.launch)-now,guard=careful&&left>0&&left<(brace?.75:.36)
  const actions=[]
  const fracture=v.fracture
  let to=e||h,pace=.41,near=1.92,depth=0,pitch=0
  if(h.fog&&stone[k]<3){
   to=procession[stone[k]];tool='hands';near=.12
   if(distance(q,to)<.85)stone[k]++
  }else if(careful&&h.ice&&fracture&&distance(q,fracture)<3.55){
   cracks.add(fracture.at)
   to={x:q.x,z:q.z+4}
  }else if(h.bell){
   if(!e){
    to=bell;near=.4;depth=min(1.86,q.depth+.18);pace=.22
    if(!k&&depth>1.4&&distance(q,bell)<1)actions.push({type:'blood',bell:true})
   }else{
    const b=ringStones[k+(careful&&e.beat%2&&!brace?2:0)]
    to={x:h.x+b.x,z:h.z+b.z}
    near=.24;pace=.23
    depth=(e.tide>1.6)?min(.9,(q.depth||0)+.13):max(0,(q.depth||0)-.18)
    cast=e.open>now
   }
  }else if(row){
   const boat=v.skiffs[q.row],d=distance(boat,h),dz=h.z-boat.z,dx=h.x-boat.x
   // One slow circle keeps a wake for Sedge-Maw. Stop for the pike.
   let speed=d>10?3.5:kind==='sedgemaw'?2.2:0
   let yaw=atan2(dx,-dz)+(d<=10?Math.PI*.48:0)
   if(careful&&!brace&&e?.wind&&left>0){
    if(kind==='ironjaw'){
     yaw=(e.mark.x>h.x?-.5:.5)*Math.PI
     speed=3.6
    }else if(left<1.15){
     yaw=atan2(boat.x-e.x,e.z-boat.z)
     speed=4.6
    }
   }
   actions.push({type:'skiff',op:'move',x:boat.x+.1*speed*sin(yaw),z:boat.z-.1*speed*cos(yaw),yaw,v:speed,look:atan2(to.x-q.x,q.z-to.z),pitch,guard,tool})
   if(e?.open>now)actions.push({type:'blood',harpoon:true})
   return actions
  }else if(wingHunt(kind)&&e){
   const miss=mistakes&&(e.beat+k)%mistakes===0
   const bird=kind==='reddrummer',side=k?-1:1
   near=.12
   if(bird){
    const a=e.aim||e,hit=left+distance(a,q)/waveSpeed
    if(e.wind&&careful&&!miss&&hit<.52&&hit>.25&&i-(leaps[k]??-100)>10)leaps[k]=i
    // One hunter calls the beat from the breast. The second waits
    // just to one side and puts a sword under the spreading ruff.
    to={x:h.x+side*.68,z:h.z+1.88}
   }else if(e.wind&&e.aim){
    const a=e.aim,u=Math.cos(a.yaw),v=Math.sin(a.yaw),d=across(a,q)
    const lane=!careful||miss?d:side*(e.stage?1.82:2.34)
    to={x:a.x+lane*u,z:a.z+lane*v}
   }else if(e.phase==='fly')to=q
   else to={x:e.x+side*1.7*Math.cos(e.yaw),z:e.z+side*1.7*Math.sin(e.yaw)}
   attack=(!careful||e.open>now)&&distance(e,q)<3.2
   pitch=atan2(e.y+1.63-q.y-1.61,distance(q,e))
  }else if(kind==='longcarry'&&e){
   const side=k?1:-1,avoid=careful&&e.wind&&e.move!=='painter'
   const u=avoid?e.move==='bill'?3:0:careful?3.42:2.65
   const v=avoid?e.move==='bill'?3.2:6.46:careful?.87:0
   const a=e.yaw
   to={x:e.x+u*sin(a)+side*v*cos(a),z:e.z-u*cos(a)+side*v*sin(a)}
   near=.09
   attack=!avoid&&(!careful||e.open>now||e.move==='painter'&&e.wind)&&distance(q,e)<4.25
   pitch=atan2(e.y+1.67-q.y-1.61,distance(q,e))
  }else if(kind==='borrower'&&e&&!careful){
   tool='bow';near=12
   pitch=atan2(e.y+.91-q.y-1.61,distance(q,e))-.016
   attack=true
  }else if(kind==='borrower'&&e&&careful){
   tool='bow';near=0
   // Run across the mark, then take the high rock and loose from there.
   const mark=e.aim,avoid=mark&&distance(mark,q)<2.8
   to=avoid?{x:q.x+(mark.x>h.x?-4:4),z:q.z}:{x:h.x-4+k*2,z:h.z-3}
   if(mark&&!avoid)to=q
   pitch=atan2(e.y+.91-q.y-1.61,distance(q,e))-.016
   attack=e.phase!=='fly'&&!avoid
   if(mark&&e.move!=='castbranch'&&left>1.74&&!(e.dazzled>now)&&!p.cast&&p.will>=12)actions.push({type:'magic'})
   if(p.cast||actions.length){
    pitch=-1.15;attack=false
   }
  }else if(e){
   attack=distance(q,e)<2.75&&!guard&&(!careful||e.open>now||!e.swung||e.burn||kind==='pineweaver'&&p.stamina>76)
   if(careful&&e.swung&&!(e.open>now)&&!e.wind&&!['pineweaver','redthroat','irontusk'].includes(kind))near=5
   if(careful&&!brace&&kind==='irontusk'&&e.wind&&left<.68&&left>-.3){
    // Cut across the charge after the antlers lock. Back out of a stamp.
    const side=e.move==='gore'?Math.PI/2:Math.PI
    to={x:q.x+4*sin(e.yaw+side),z:q.z-4*cos(e.yaw+side)}
    pace=.49;attack=false
   }
   if(careful&&!brace&&e.target===p.id&&['breach','coalroar','tines'].includes(e.move)&&left>.2&&left<=.301)actions.push({type:'combat',move:'dodge',right:1,fwd:0})
   if(q.bound>now)actions.push({type:'combat',move:'escape'})
   if(careful&&kind==='galebreaker'&&!e.pinned){
    // Pick out the sail during the stoop. Close with a sword on landing.
    tool='bow';near=10
    const air=e.phase==='fly',side=air?3.67:1.72,a=air?0:.45
    to={x:e.x-side*cos(e.yaw)+a*sin(e.yaw),z:e.z-side*sin(e.yaw)-a*cos(e.yaw)}
    pitch=atan2(e.y+1.67-q.y-1.61,distance(q,to))-.014
    attack=air&&left<2.21||e.beat>=2
   }
  }
  const d=distance(q,to),dir=atan2(to.x-q.x,q.z-to.z),yaw=(wingHunt(kind)||kind==='irontusk'||kind==='borrower'||kind==='longcarry')&&e?atan2(e.x-q.x,q.z-e.z):dir
  const step=min(pace,max(0,d-near))
  actions.unshift({type:'expedition',op:'move',tool,guard,aim:tool==='bow',x:q.x+step*sin(dir),z:q.z-step*cos(dir),yaw,pitch,depth})
  if(cast)actions.push({type:'blood',harpoon:true})
  if(wingHunt(kind)){
   // Read the gaps underfoot before looking back up to strike.
   if(kind==='lasthatch'&&careful&&e?.stage&&e.wind&&left>.35)actions[0].pitch=-.68
   actions[0].guard=false
   if(i-leaps[k]<8)actions[0].air=(i-leaps[k]+1)/10
   // Predict from the last acknowledged position and the packets in flight.
   const prev=orders[k]
   if(prev&&distance(q,prev)<2&&d>.04){
    const d1=distance(prev,to),step1=min(pace,max(0,d1-near))
    actions[0].x=prev.x+step1*(to.x-prev.x)/(d1||1)
    actions[0].z=prev.z+step1*(to.z-prev.z)/(d1||1)
   }
   orders[k]=actions[0]
  }
  const offset=h.phases&&e?.open>now?0:k
  if(attack&&!(careful&&left>0&&left<.6)&&i%(tool==='maul'?10:kind==='borrower'?12:tool==='bow'?7:6)===offset)actions.push({type:'combat',move:'attack'})
  return actions
 }
}

export function play(kind,n=2,top=false,careful=true,starter=false,{delay=100,mistakes=0,level,trial}={}){
 const tier=level??(starter||kind==='borrower'&&!top?1:top?BEST:({longcarry:5,galebreaker:7,ironjaw:9,cinderback:10,hollowking:15,frostking:15}[kind]||regionTier(dens[kind].x,dens[kind].z))-1)
 const still=import.meta.main&&process.env.PLAY==='still'
 const log=[],world=new World(null,m=>log.push(m)),{w}=world,v=w.province,h=dens[kind],id='den:'+kind+'/0'
 w.time=({lasthatch:1432,reddrummer:1060,longcarry:27,borrower:1440,cinderback:1220,redthroat:1300,drowned:2211,hollowking:6950,frostking:510})[kind]||660
 if(h.ice)w.yearStart=yearStartFor(w.time,1,9)
 const job=allJobs().find(j=>j.steps.some(s=>s.beast===kind))
 const row=h.water&&!h.bell
 const crew=Array.from({length:n},(_,i)=>{
  const key='hand'+i,p=world.add(key,key)
  p.district=''
  let at=h
  if(job){
   p.jobs.open[job.id]={s:job.steps.findIndex(s=>s.beast===kind),b:[],n:0}
   at=stepTarget(readJob(job.id,p.jobs),w.time,w,p.id)
   assert.equal(at.kind,'slay')
  }
  if(h.ice){
   // The ferry moves each winter. Wait for this year's survey.
   if(!i)world.tick()
   at=v.barrow
  }
  if(h.bell)at=bell
  const x=at.x+i*1.7+(kind==='quarrywarden'?4:0),z=at.z+(h.bell?2:h.fog?1:row?21:14)
  p.travel={x,z,y:h.ice?iceHeight:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
  if(row){
   v.skiffs[key]={...launch(x,z,0),at:w.time}
   Object.assign(p.travel,{row:key,seat:0,y:-.5})
  }
  if(h.bell)Object.assign(p.travel,{swim:true,y:-.59,depth:0})
  if(h.fog)p.tool='hands'
  if(kind==='borrower'){
   p.awakened=true;p.will=100;p.spell='light';p.focus='hand';p.gear.bow=tier
   return p
  }
  if(starter)return p
  setRank(p,'oneHanded',30)
  Object.assign(p.gear,{bow:tier,maul:tier,steel:tier,spear:tier})
  for(const [name,a] of Object.entries(armour))if(a.make===(h.ice?'warden':top?'parade':'mail')){
   p.gear[name]=tier;p.worn[a.at]=name
  }
  return p
 })
 if(trial)crew.forEach(trial.equip)
 let i=0,e,last,checked=0
 const cracks=new Set(),gone=new Set()
 const stone=crew.map(()=>0)
 const moves=new Set(),stages=new Set(),low=crew.map(p=>p.hp)
 const pending=[]
 const plan=huntPlan(kind,w,{careful,mistakes,stone,cracks,gone})
 world.tick()
 for(;i<+(process.env.TICKS||3600);i++){
  e=v.tracks[id]
  if(e?.wind)moves.add(e.move)
  if(e)stages.add(e.stage)
  crew.forEach((p,k)=>low[k]=min(low[k],p.hp))
  if(e)last=e
  for(;checked<log.length;checked++){
   const m=log[checked]
   if(m.fatal&&(m.kind==='hurt'||m.kind==='crack'))gone.add(m.id)
  }
  crew.forEach((p,k)=>{
   if(!p.travel||p.down||p.hp<=0)gone.add(p.id)
   if(gone.has(p.id))low[k]=0
  })
  if(process.env.TRACE&&i%40===0)console.error(i/10,e?.hp,e?.move,e?.stage,e?.beat,low)
  if(e?.hp===0||crew.every(p=>gone.has(p.id))||i>12&&!e)break
  if(still&&low.some(hp=>hp<100))break
  const packets=crew.map((p,k)=>{
   if(!still||!moves.size){
    const actions=plan(p,k,i,e)
    return trial?trial.direct(actions,p,e,w.time,i):actions
   }
   const q=row?v.skiffs[p.travel.row]:p.travel
   return [{type:row?'skiff':'expedition',op:'move',tool:'hands',guard:false,x:q.x,z:q.z,v:0,look:q.yaw,yaw:q.yaw,pitch:0,depth:q.depth||0}]
  })
  world.tick()
  // A quarter second lands alternately on the second and third lake tick.
  pending.push({due:i+Math.floor(delay/100+(i%2?.5:0)),packets})
  while(pending[0]?.due<=i+1)pending.shift().packets.forEach((list,k)=>list.forEach(a=>world.action(crew[k],a)))
 }
 world.tick()
 const body=v.bodies?.find(b=>b.actor===id),bag=v.loot?.find(b=>b.id===body?.id)
 const won=e?.hp===0
 const hits=crew.map(p=>log.filter(m=>m.beast&&m.enemy===id&&m.id===p.id&&m.n>0).length)
 if(import.meta.main)console.log(kind,n,starter?'starter':top?'top':'local',tier,still?'still':careful?'read':'rush',still&&low.some(hp=>hp<100)?'hurt':won?'win':i>=+(process.env.TICKS||3600)?'stop':'lost',i/10,Math.round(last?.hp??-1),low.map(Math.round).join('/'),hits.join('/'),[...moves].join(','),[...stages].join(','))
 const result={world,w,crew,log,e:last,seconds:i/10,moves,stages,cracks,low,hits,won,body,bag}
 if(trial||import.meta.main&&process.env.BEFORE)return result
 if(still){
  assert.ok(moves.size&&low.some(hp=>hp<100),kind+' never reached the stationary hunter')
  return result
 }
 if(!careful){
  assert.ok(!won&&low.every(hp=>hp===0),kind+' should punish a rush')
  for(const p of crew)for(const key of kind==='borrower'?['bow']:['steel','spear','maul','bow'])assert.equal(p.gear[key],starter&&kind!=='borrower'?undefined:tier)
  return result
 }
 assert.ok(low.every(hp=>hp>0),kind+' lost a hunter')
 assert.ok(won,kind+' ran out of time or was lost')
 assert.equal(e.hp,0)
 assert.ok(moves.size,h.name)
 if(h.phases)assert.equal(stages.size,3)
 const small=['redthroat','irontusk','pineweaver'].includes(kind)
 if(kind==='redthroat'){
  const [minTime,maxTime]=starter&&n===1?[100,140]:[60,120]
  assert.ok(i>=minTime*10&&i<=maxTime*10,kind+' took '+i/10+' s')
 }else if(n===1&&!top){
  const [minTime,maxTime]=wingHunt(kind)?[120,180]:['borrower','longcarry'].includes(kind)?[60,240]:small?[60,90]:h.phases?[180,300]:[120,180]
  assert.ok(i>=minTime*10&&i<=maxTime*10,kind+' took '+i/10+' s')
 }
 if(small&&top)assert.ok(i>=400)
 assert.deepEqual(moves,new Set(h.moves))
 const saved=JSON.parse(JSON.stringify(world.save().people))
 for(const [k,p] of crew.entries()){
  assert.ok(log.some(m=>m.beast&&m.enemy===id&&m.id===p.id&&m.n>0),kind+' hit '+k)
  assert.equal(p.blood,h.gift)
  const o=saved['hand'+k]
  assert.ok(o.gifts[h.gift])
  if(job){
   // These two hunts now return to a named witness for a choice. The
   // kill earns the gift but must not pick an ending for either hunter.
   const witness={'salt-fin':'salt.market','white-sound':'white.local'}[job.id]
   if(witness){
    const entry=readJob(job.id,o.jobs)
    assert.equal(entry.step?.do,'choose')
    assert.equal(entry.step.who,witness)
    assert.equal(o.jobs.open[job.id].b.length,0)
   }else{
    assert.ok(o.jobs.done[job.id])
    assert.ok(o.gold>=job.reward.gold)
   }
  }
  const count=k=>o.goods[k]+o.held[k]
  switch(kind){
   case 'cinderback':assert.ok(e.plates===4&&o.gear.furCoat>=10&&o.gear.maul>=10);break
   case 'galebreaker':assert.ok(e.pinned&&count('hawkfeather')>=18);break
   case 'pineweaver':assert.ok(count('stave')>=2&&count('ribs')>=2);break
   case 'hollowking':assert.ok(o.gifts.veilsight.antler&&o.kingSpear&&o.gear.spear===15);break
   case 'sedgemaw':assert.ok(o.ship.owned.includes('reedbark'));break
   case 'drowned':assert.ok(e.dived&&e.stood&&count('nsteel')>=4&&o.gear.plates>=14);break
   case 'ironjaw':assert.equal(o.gear.scalebuckler,9);break
   case 'frostking':assert.ok(o.gifts.winterblood.stone);break
   case 'quarrywarden':assert.ok(e.plates===4&&count('ore')>=8&&count('stone')>=12);break
   case 'irontusk':assert.ok(count('hide')>=4);break
   case 'redthroat':assert.ok(count('pelt')>=3)
  }
 }
 // Every hunter gets the gift. One body, where present, supplies the crew.
 if(import.meta.main&&!['cinderback','pineweaver'].includes(kind)){
  assert.ok(bag,kind)
  const p=crew[0],q=p.travel
  for(let j=0;pileDistance(q,bag)>2.5&&j<120;j++){
   const from=row?v.skiffs[q.row]:q,yaw=atan2(bag.x-from.x,from.z-bag.z)
   const pace=row?.32:.23
   const packet={type:row?'skiff':'expedition',op:'move',tool:'hands',x:from.x+pace*sin(yaw),z:from.z-pace*cos(yaw),depth:0,v:pace*10,look:yaw,yaw,pitch:0}
   world.tick()
   world.action(p,packet)
  }
  const key=Object.keys(bag.goods)[0],before=p.goods[key]
  world.tick()
  world.action(p,{type:'goods',op:'all',from:'loot',to:'pack',id:bag.id})
  assert.ok(p.goods[key]>before,kind+' pickup at '+pileDistance(q,bag))
 }
 return result
}
if(import.meta.main){
 const {N,GEAR,PLAY}=process.env
 // Trials with no damage or kill have their own interaction tests.
 const names=process.argv.length>2?process.argv.slice(2):Object.keys(dens).filter(k=>dens[k].gift&&!dens[k].work)
 for(const kind of names)for(const n of N?[+N]:[1,2]){
  for(const top of GEAR?[GEAR==='top']:[false,true])for(const careful of PLAY?[PLAY==='read']:[true,false]){
   try{play(kind,n,top,careful,(wingHunt(kind)||['longcarry','redthroat'].includes(kind))&&GEAR==='starter',{level:GEAR==='four'?4:undefined,delay:+process.env.DELAY||100,mistakes:+process.env.MISS||0})}
   catch(err){console.error(kind,n,err);process.exitCode=1}
  }
 }
}
