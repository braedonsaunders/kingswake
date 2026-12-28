import {give as credit} from './goods.js'
import {races,raceById,cupOf,prizes,gatesOf,gateAt,crossed,backwards,clock} from '../shared/races.js'
import {tell} from './places.js'

// One best run is kept for every course, a mark a second, so that whoever
// comes next has somebody to chase.
const held=8,longest=900
export function initRaces(world,saved){
 world.w.province.races??={}
 world.ghosts=saved||{}
 world.raceAt=new Map()
}
export const stopRace=(world,p,why='')=>{
 if(!p.race)return
 const id=p.race.id;p.race=null;p.ship.racing=false;world.raceLog?.delete(p.id)
 world.emit({type:'race',id:p.id,op:'off',course:id,why})
}
export function tickRaces(world){
 const {w}=world,now=w.time
 world.raceLog??=new Map()
 for(const p of world.active.values()){
  // A race is entered in the owner's name, whoever has the wheel.
  if(p.mate)continue
  const s=p.ship
  if(!s?.active||p.travel||p.hp<=0){if(p.race)stopRace(world,p,'ashore');world.raceAt.delete(p.id);continue}
  const was=world.raceAt.get(p.id),at={x:s.x,z:s.z};world.raceAt.set(p.id,at)
  if(!was)continue
  const r=p.race
  if(!r){
   if(s.passage)continue
   for(const c of races){
    const g=c.gates[0];if(Math.hypot(g[0]-at.x,g[1]-at.z)>90)continue
    if(crossed(g,was,at)&&s.speed>1){begin(world,p,c);break}
    if(backwards(g,was,at)&&s.speed>1){world.emit({type:'race',id:p.id,op:'wrong',course:c.id,start:true});break}
   }
   continue
  }
  const c=raceById.get(r.id),g=gateAt(c,r.g),far=Math.hypot(g[0]-at.x,g[1]-at.z),log=world.raceLog.get(p.id)
  if(s.passage||far>1500||now-r.at>longest){stopRace(world,p,s.passage?'fast':far>1500?'far':'slow');continue}
  if(log&&now-r.at>=log.length)log.push([Math.round(s.x*10)/10,Math.round(s.z*10)/10,Math.round(s.yaw*100)/100])
  const hit=crossed(g,was,at)
  if(!hit){
   // Across the start line a second time, right at the outset, is another go.
   if(r.g===1&&crossed(c.gates[0],was,at))begin(world,p,c)
   else if(backwards(g,was,at))world.emit({type:'race',id:p.id,op:'wrong',course:c.id})
   continue
  }
  const t=Math.round((now-r.at-.1+.1*hit.t)*100)/100,clean=Math.abs(hit.off)<.3
  r.splits.push(t)
  if(r.g===gatesOf(c)-1){finish(world,p,c,t);continue}
  // Straight through the middle, and the wind likes you for it.
  if(clean){s.gust=now+5;r.clean=(r.clean||0)+1}
  r.g++
  world.emit({type:'race',id:p.id,op:'gate',course:c.id,g:r.g,t,clean,best:world.ghosts[c.id]?.splits?.[r.splits.length-1]})
 }
}
function begin(world,p,c){
 const {w}=world
 p.race={id:c.id,at:w.time,g:1,splits:[]};p.ship.racing=true
 world.raceLog.set(p.id,[])
 const top=w.province.races[c.id]?.[0]
 world.emit({type:'race',id:p.id,op:'start',course:c.id,top})
 const ghost=world.ghosts[c.id];if(ghost)world.emit({type:'raceGhost',only:p.id,course:c.id,ghost})
}
function finish(world,p,c,t){
 const {w}=world,list=w.province.races[c.id]??=[],mine=list.find(o=>o.name===p.name),top=list[0],first=!top||t<top.t,own=mine?.t
 const splits=p.race.splits,log=world.raceLog.get(p.id);p.race=null;p.ship.racing=false;world.raceLog.delete(p.id)
 if(!mine)list.push({name:p.name,t,ship:p.ship.name});else if(t<mine.t)Object.assign(mine,{t,ship:p.ship.name})
 list.sort((a,b)=>a.t-b.t);list.length=Math.min(list.length,held)
 if(first)world.ghosts[c.id]={name:p.name,t,splits,path:log,hull:p.ship.hull,fit:{...p.ship.fit}}
 const cup=cupOf(c,t),had=(p.cups??={})[c.id]||0
 let gold=0,marks=0
 for(let k=had+1;k<=cup;k++){gold+=prizes[k].gold;marks+=prizes[k].marks}
 if(cup>had)p.cups[c.id]=cup
 credit(p,{gold:gold+marks})
 const all=races.every(r=>p.cups[r.id]===3),won=all&&!p.keeps.includes('cup')
 if(won){p.keeps.push('cup');p.honor='Red on the Right'}
 if(cup>had||won)tell(world,p)
 world.emit({type:'race',id:p.id,op:'finish',course:c.id,t,cup,had,gold,marks,first,own,top:top&&!mine||top&&top.name!==p.name?top:undefined,title:won?p.honor:undefined})
 if(first&&top)world.msg(top.name===p.name?p.name+' has beaten their own best on '+c.name+'  ·  '+clock(t):p.name+' has taken '+c.name+' from '+top.name+'  ·  '+clock(t),'success')
 else if(first)world.msg(p.name+' is the first round '+c.name+'  ·  '+clock(t),'success')
}
