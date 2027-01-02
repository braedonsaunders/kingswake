import {attr,learn,perk} from '../shared/growth.js'
import {crowns} from '../shared/purse.js'
import {greatFish,mountKey} from '../shared/greatFish.js'
import {worked} from './westWaters.js'
import {seenBy} from './season.js'
import {nearbyGalley,crossed} from '../shared/fishingTraffic.js'
import {railSpot,crewAtRail,newBoarder} from '../shared/railFishing.js'
import {helmOf} from '../shared/crewmates.js'
import {benefit} from '../shared/meals.js'
import {give as credit,reward as award} from './goods.js'
import {granted} from './holds.js'
import {clamp,castLane,canStand,openWater,spot,seam,charge,rod,ranks,lureSkill,species,lures,specimen,yieldFor,kept,kg,cupLength,haunt,gramsAt,netReach} from '../shared/angling.js'

// Fish, strike time and future runs live only in this lake's transient map.
// A save can contain a fish already netted, never a resumable fight or RNG.
export function initAngling(world,fresh){
 world.lines=new Map()
 if(fresh)world.w.fishery={records:{},hall:[],cup:{round:Math.floor(world.w.time/cupLength),board:[]}}
}
export function joinAngling(world,p,fresh){
 if(fresh)p.angling={landed:0,released:0,best:{},catch:null}
 leaveAngling(world,p)
}
export function leaveAngling(world,p){
 // A dropped connection cannot take the only animal off the lake.
 if(p.angling?.catch?.great)harvest(world,p,'release')
 world.lines.delete(p.id)
 p.fishing=null
}
// No lake position comes from the client. A helmsman picks a side,
// a walking captain has to be standing alongside that rail already.
function origin(world,p,side){
 if(!(p.hp>0)||p.down)return null
 if(p.travel&&!p.travel.aboard)return canStand(p.travel)?p.travel:null
 if(!p.ship)return null
 let deck
 if(!p.travel&&(p.mate||p.ship.wheel)&&helmOf([...world.active.values()],p.ship)!==p.id){
  deck=world.helms.get(p.id)?.deck
  if(!deck||deck.ship!==p.ship.id||deck.hull!==p.ship.hull)return null
 }
 return railSpot(p,side,deck)
}
function inPlace(world,p,line){
 const q=origin(world,p,line.side)
 if(!q||(q.rail?q.side:undefined)!==line.side)return null
 if(q.rail&&line.local){
  if(Math.hypot(q.rail.x-line.local.x,q.rail.z-line.local.z)>.8)return null
  if(q.side===0){
   // Preserve the distance astern through a turn. The usual open-water
   // and galley checks below still apply at the new float position.
   const f=p.fishing,lane=line.lane,turn=q.out-line.out
   if(lane&&Number.isFinite(f?.x)){
    const c=Math.cos(turn),s=Math.sin(turn),x=f.x-line.x,z=f.z-line.z
    f.x=q.x+c*x-s*z;f.z=q.z+s*x+c*z
    const {dx,dz}=lane
    lane.dx=c*dx-s*dz;lane.dz=s*dx+c*dz
   }
   line.out=q.out
  }
  if(q.side===0||p.ship.wheel===-1)Object.assign(line,{x:q.x,y:q.y,z:q.z})
 }
 if(Math.hypot(q.x-line.x,q.z-line.z,q.y-line.y)>=.8)return null
 if(q.rail&&(p.ship.rev!==line.rev||newBoarder(world.active.values(),p,line.crew)))return null
 return q
}
function lose(world,p,reason){
 leaveAngling(world,p)
 p.fishing={phase:'lost',reason,at:world.w.time}
}
function weigh(board,entry,key){
 const index=board.findIndex(c=>c.who===entry.who)
 if(index>=0){
  if(board[index][key]>=entry[key])return
  board.splice(index,1)
 }
 board.push(entry)
 board.sort((a,b)=>b[key]-a[key])
 board.length=Math.min(board.length,6)
}
function land(world,p,line){
 const {angling:book,fishing:f}=p,fish=line.fish,{w}=world
 const {records,hall,cup}=w.fishery
 const record={...fish,who:p.id,name:p.name,place:f.place,lure:f.lure,at:w.time}
 const personal=fish.g>(book.best[fish.id]?.g||0)
 // The first of its kind is written down, but nothing has been beaten yet.
 const best=records[fish.id]?.g||0,first=!best,champion=fish.g>best
 if(personal)book.best[fish.id]={cm:fish.cm,g:fish.g,trophy:fish.trophy}
 if(champion)records[fish.id]=record
 weigh(hall,record,'g')
 weigh(cup.board,record,'points')
 book.landed++;worked(world,p,'fish');granted(world,p,fish.id)
 const effort=18+(personal?2:0)+(fish.trophy?4:0)+(f.precise?1:0)+(f.worked?1:0)
 const xp=Math.round(learn(world,p,'fishing',effort))
 leaveAngling(world,p)
 book.catch={...fish,...f.ice?{ice:true}:{},place:f.place,lure:f.lure,personal,champion:champion&&!first,first,xp,at:w.time,worked:f.worked,precise:f.precise}
 if(champion&&!first||fish.trophy){
  world.msg(p.name+' landed '+(fish.great?greatFish[fish.id].name:(fish.trophy?'a trophy ':'a ')+species[fish.id].name)+' · '+kg(fish.g)+(champion&&!first?' · Lake record':''),'',0)
 }
}
function harvest(world,p,choice){
 const book=p.angling,fish=book.catch,{time}=world.w
 if(!fish)return
 const {food,gold,xp}=yieldFor(fish)
 if(choice!=='release'&&(fish.great||!kept(fish.id)))return
 if(choice==='cook'){
  award(world,p,{food})
  p.food=Math.min(100,p.food+(fish.ice?40:35))
  p.fed=Math.max(p.fed||0,time+60)
  world.msg((fish.ice?'Fish chowder · +40 food':'Shore lunch')+' · +'+food+(food===1?' ration':' rations')+' · Stamina for 1 minute','food',p.id)
 }else if(choice==='sell'){
  credit(p,{gold})
  world.msg('Fishmonger · +'+crowns(gold),'coin',p.id)
 }else if(choice==='release'){
  book.released++
  const gained=Math.round(learn(world,p,'fishing',xp))
  if(fish.great){
   const releases=book.great??={},first=!Object.hasOwn(releases,fish.id)
   releases[fish.id]=time
   if(first){
    const stores=p.stores,key=mountKey(fish.id)
    stores[key]=(stores[key]||0)+1
   }
   world.msg(greatFish[fish.id].name+' swims free. '+(first?'Life-size replica in stores · Furniture / Decor. ':'')+'+'+gained+' Fishing XP','treasure',p.id)
  }else world.msg((kept(fish.id)?'Released':'She goes down slowly, without looking back')+' · +'+gained+' Fishing XP','plop',p.id)
 }else return
 book.catch=null
}
function wind(world,p,a){
 if(!p.angling.rod||world.w.shanty.phase==='raid')return
 const q=origin(world,p,a.side),lure=a.lure
 if(!q||!Number.isInteger(lure)||!lures[lure]||lures[lure].level>lureSkill(p))return
 const now=world.w.time
 const line={x:q.x,y:q.y,z:q.z,at:now,lure}
 if(q.rail)Object.assign(line,{local:q.rail,side:q.side,out:q.out,rev:p.ship.rev,crew:crewAtRail(world.active.values(),p)})
 world.lines.set(p.id,line)
 p.fishing={phase:'wind',at:now,lure}
 if(q.rail)p.fishing.rail=q.rail
}
function cast(world,p,a,line,q){
 const time=world.w.time,t=world.atlas
 if(q.rail){
  if(!Number.isFinite(a.yaw)||Math.abs(a.yaw-q.out)>Math.PI*2)return lose(world,p,'shore')
  q.yaw=a.yaw
 }
 const boats=nearbyGalley(t,world.w,q)
 const lane=castLane(t,q,rod(p),q.yaw,boats),held=time-line.at
 if(!lane&&boats.length&&castLane(t,q,rod(p)))return lose(world,p,'galley')
 if(!lane||held>10)return lose(world,p,'shore')
 // Subtick release precision is supplied by the client within a small
 // envelope around the server-measured duration of the backswing.
 const duration=Number.isFinite(a.held)?clamp(a.held,Math.max(0,held-.18),held+.18):held
 const power=charge(duration),mark=seam(q,lane,line.at)
 const target=spot(t,q,lane,power,time,world.w),accurate=Math.abs(mark-power)<=.104
 if(!openWater(t,target.x,target.z,!!lane.ice))return lose(world,p,'shore')
 const home=!target.level&&world.w.province?.holds?.find(h=>Math.hypot(h.x-target.x,h.z-target.z)<150);if(home)target.place=home.name
 const {lure}=line,rng=world.anglerRandom||Math.random
 const flight=.41+Math.sqrt(target.distance)*.117
 line.rng=rng
 line.splash=time+flight
 // An optional lift as the bait reaches its fishing depth. Missing it
 // leaves a normal drift. Only one twitch is possible per cast.
 const id=accurate&&haunt(target,lure)
 const tale=id&&time-(p.angling.great?.[id]??-Infinity)>=2400?greatFish[id]:null
 const tugAt=line.splash+Math.max(.48,.67+Math.min(1.86,target.depth*lures[lure].sink)+(tale?.lift||0))
 line.first=tugAt+1.3+rng()*1.12+(accurate?0:.78)
 line.strike=1.38+(benefit(p,'fish')?.7:0)+(accurate?.22:0)+(perk(p,'fineRod')?.24:0)
 line.seed=rng()*6.28
 line.lane=lane
 p.fishing={phase:'flight',at:time,flight,lure,...target,accurate,yaw:q.yaw,tugAt,...tale?{trail:id}:{}}
 if(q.rail)p.fishing.rail={...q.rail,yaw:q.yaw-p.ship.yaw}
}
function workBait(world,p,line){
 const f=p.fishing,time=world.w.time
 if(f.tug!=null||!Number.isFinite(f.tugAt))return
 f.tug=time
 f.worked=time>=f.tugAt&&time<=f.tugAt+.92
 if(f.worked)line.first=Math.min(line.first,time+.68)
 else line.first+=.72
}
// A precise cast followed by a deliberate lift finds the animal in its
// own water. A second angler in the same hole sees ordinary fish.
function named(world,p,f){
 if(!f.worked||!f.accurate||p.preview)return
 const id=haunt(f,f.lure)
 if(!id||world.w.time-(p.angling.great?.[id]??-Infinity)<2400)return
 for(const l of world.lines.values())if(l.fish?.great&&l.fish.id===id)return
 for(const o of world.active.values())if(o.angling?.catch?.great&&o.angling.catch.id===id)return
 const {cm}=greatFish[id],s=species[id]
 return {id,cm,g:Math.round(gramsAt(s,cm)),points:Math.round(1000*(cm/s.max)**3),trophy:true,great:true}
}
function approach(world,f,line,p){
 const fish=line.fish=named(world,p,f)||specimen(f,f.lure,f.accurate,line.rng,f.worked,p.keeps?.includes('scute')?.12:0,attr(p,'luck'))
 if(fish.great&&fish.id==='whitefish')line.strike-=.27
 const affinity=species[fish.id].bait[f.lure]
 line.bite=line.first+1.18+line.rng()*1.28+.76*(1-affinity)
 if(fish.trophy)line.strike-=.18
 // A hook has very little to hold on to in a beak.
 if(species[fish.id].bony)line.strike*=.8
}
function hook(world,p,line){
 const f=p.fishing,now=world.w.time
 if(f.phase!=='bite')return lose(world,p,'early')
 const precise=Math.abs((now-line.bite)/line.strike-.38)<.22
 const s=species[line.fish.id]
 line.force=s.power*(.83+Math.min(1.18,line.fish.points/1000)*.5)
 line.change=now+(precise&&perk(p,'cleanHook')?3.2:.73)
 line.slack=0
 Object.assign(f,{phase:'fight',at:now,id:line.fish.id,cm:line.fish.cm,precise,drag:0,run:0,...f.ice?{down:f.depth}:{},side:line.seed<3?-1:1,
  ...line.fish.great?{great:true}:{},tension:.42,energy:precise?.91:1,reeling:true,lean:0,range:f.distance})
}
export function anglingAction(world,p,a){
 if(!p.angling)return
 if(a.op==='stop')return leaveAngling(world,p)
 if(a.op==='harvest')return harvest(world,p,a.choice)
 if(p.angling.catch)return
 const line=world.lines.get(p.id),f=p.fishing
 if(!line){
  if(a.op==='assist'){
   const owner=world.active.get(a.who),other=world.lines.get(a.who)
   if(!other||!owner||!netReach(origin(world,p),owner.fishing)||owner.fishing.until<world.w.time||
      owner.fishing.at!==a.at||!inPlace(world,owner,other))return
   land(world,owner,other)
   owner.angling.catch.netter=p.name
   const gain=Math.round(learn(world,p,'fishing',3,'net'))
   world.msg(p.name+' netted the fish for '+owner.name+' · +'+gain+' Fishing XP for the net','success')
   return
  }
  if(a.op==='wind')wind(world,p,a)
  return
 }
 const q=inPlace(world,p,line)
 if(!q)return leaveAngling(world,p)
 if(a.op==='cast'&&f.phase==='wind')return cast(world,p,a,line,q)
 if(a.op==='tug'&&f.phase==='wait')return workBait(world,p,line)
 if(a.op==='strike'&&['wait','nibble','bite'].includes(f.phase))return hook(world,p,line)
 if(a.op==='play'&&f.phase==='fight'){
  if([-1,0,1].includes(a.drag))f.drag=a.drag
  f.reeling=a.reeling===true
  f.lean=a.lean===1?1:a.lean===-1?-1:0
 }
 if(a.op==='net'&&f.phase==='net')return land(world,p,line)
}
function partner(world,p,line){
 for(const other of world.active.values()){
  if(other===p||!world.lines.has(other.id)||other.fishing?.phase==='wind')continue
  const q=world.lines.get(other.id)
  if(Math.hypot(q.x-line.x,q.z-line.z)<14)return other.name
 }
 return ''
}
// Fixed 10 Hz lake simulation. A run raises drag even with the reel open.
// Counter-steering spills load and tires the fish. Continuously cranking
// breaks the line, but neglecting it through a lull can throw the hook.
function play(world,p,line,now){
 const f=p.fishing,style=species[f.id].style,age=now-f.at
 if(age>60)return lose(world,p,'tired')
 const drag=ranks[rod(p)].drag*(p.angling.rope?1.1:1)
 if(now>=line.change){
  const run=!f.run
  f.run=run?1:0
  f.side=run?(line.rng()<.7?-f.side:f.side):f.side
  line.change=now+(run?(.93+line.rng()*.7)*(style==='run'?1.32:style==='dart'?.77:1):1.1+line.rng()*1.35)
  if(f.great){
   const pattern=greatFish[f.id].run
   line.changes??=0
   line.change=now+pattern[line.changes++%pattern.length]
  }
  f.turn=now
 }
 const counter=f.lean===-f.side,against=f.lean===f.side
 const pull=(.44+.56*f.energy)*line.force/drag
 const hard=f.great&&(f.id==='burbot'&&f.energy>.65||f.id==='walleye'&&f.energy<.4)
 const surge=f.run?pull*(hard?1.21:1)*(counter?.49:against?1.27:1):0
 const lift=f.reeling?.317+.09*pull:-.294
 const pulse=Math.sin(age*(style==='dart'?6.6:3.3)+line.seed)*.056
 // Light drag slips under load. Tight drag retrieves faster, at the
 // cost of a sharp rise in tension on a run. The centre notch is the
 // original reel, including on clients that never send a drag setting.
 const drift=lift+surge*.335+pulse-(counter?.044:0)+f.drag*(.085+.103*surge)
 f.tension=clamp(f.tension+.1*drift)
 if(f.tension>=1){
  if(line.saved||!perk(p,'slipDrag'))return lose(world,p,'snap')
  line.saved=true;f.tension=.54
 }
 line.slack=f.tension<.115?line.slack+.1:Math.max(0,line.slack-.17)
 if(line.slack>1.18){
  if(line.saved||!perk(p,'takeSlack'))return lose(world,p,'slack')
  line.saved=true;line.slack=0;f.tension=.42
 }
 const green=f.tension>=.28&&f.tension<=.78
 const progress=(green?1:f.tension>.14?.4:.06)*(f.reeling?1:.55)
 const work=progress*(counter?1.38:against?.82:1)*(f.run?1.2:1)
 f.energy=clamp(f.energy-.1*work/(4.15+3.15*line.force))
 const helper=partner(world,p,line)
 f.helper=helper
 const landAt=Math.min(f.distance,line.lane.min+(helper?1.8:perk(p,'longNet')?2.5:.46))
 const gain=f.reeling?(green?3.9:2.22)*drag*(1-f.energy*.56)*(1+.25*f.drag):0
 const slip=surge*1.8*(1-.41*f.drag)-gain
 // Through a hole the line moves vertically, never across the ice.
 const before=f.ice?f.down:f.range
 if(f.ice)f.down=clamp(f.down+.1*slip,0,f.depth)
 else f.range=clamp(f.range+.1*slip,landAt,line.lane.end)
 f.payout=Math.round(100*Math.max(0,(f.ice?f.down:f.range)-before))/10
 if(f.energy<.09&&(f.ice?f.down<=.08:f.range<=landAt+.08)){
  if(!helper&&f.precise&&perk(p,'liftFish'))return land(world,p,line)
  f.phase='net'
  f.at=now
  f.until=now+(helper?perk(p,'netPair')?10:5:3.4)
  f.run=0
  f.reeling=false
 }
 // Follow the original lane towards the water's edge. The sideways sweep
 // narrows against rock and pier edges instead of swimming across dry land.
 const {dx,dz}=line.lane,q=p.travel||line,t=world.atlas
 const lateral=f.side*Math.min(2.3,f.range*.26)*(f.run?.92:.29)+Math.sin(age*3)*.17
 const off=(line.off||0)+(lateral-(line.off||0))*.19
 const x=q.x+dx*f.range,z=q.z+dz*f.range
 line.off=!line.lane.ice&&openWater(t,x-dz*off,z+dx*off)?off:0
 f.x=x-dz*line.off
 f.z=z+dx*line.off
}
function derby(world){
 const {fishery,time}=world.w,cup=fishery.cup,round=Math.floor(time/cupLength)
 if(cup.round===round)return
 if(cup.board.length>1){
  const best=cup.board[0]
  fishery.champion=best
  const winner=Object.values(world.people).find(p=>p.id===best.who)
  if(winner?.angling)winner.angling.wins=(winner.angling.wins||0)+1
  world.msg(best.name+' won the Silver Creel · '+best.points+' points','success')
 }
 fishery.cup={round,board:[]}
}
export function tickAngling(world){
 derby(world)
 const now=world.w.time
 for(const [id,line] of world.lines){
  const p=world.active.get(id)
  if(!p){world.lines.delete(id);continue}
  if(!seenBy(world,p,()=>inPlace(world,p,line))){leaveAngling(world,p);continue}
  const f=p.fishing
  if(f.phase==='wind'){
   if(now-line.at>10)lose(world,p,'shore')
  }else if(!seenBy(world,p,()=>openWater(world.atlas,f.x,f.z,!!line.lane?.ice)))lose(world,p,'shore')
  else if(crossed(world.atlas,world.w,line,f))lose(world,p,'galley')
  else if(f.phase==='fight')play(world,p,line,now)
  else if(f.phase==='net'){
   if(now>f.until)lose(world,p,'late')
  }else if(line.fish&&now>line.bite+line.strike){
   if(!line.retry&&perk(p,'secondCast')){
    line.retry=true;line.first=now;line.bite=now+1.4
    Object.assign(f,{phase:'nibble',at:now})
   }else lose(world,p,'miss')
  }
  else if(line.fish&&now>=line.bite)Object.assign(f,{phase:'bite',at:line.bite,until:line.bite+line.strike})
  else if(now>=line.first){
   if(!line.fish)approach(world,f,line,p)
   Object.assign(f,{phase:'nibble',at:line.first})
  }
  else if(now>=line.splash)Object.assign(f,{phase:'wait',at:line.splash})
 }
}
