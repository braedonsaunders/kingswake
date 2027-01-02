import {crowns} from '../shared/purse.js'
import {dockTarget} from '../shared/harbours.js'
import {iceLanding} from '../shared/navy.js'
import {alongside} from '../shared/galleyDeck.js'
import {Vector3} from 'three'
import {spars} from '../shared/hullDeck.js'
import {range,salvageReach,grapple,beach,boardCheck,specs,flagship,clamp,hulls} from '../shared/navy.js'
import {district} from '../shared/streets.js'
import {walled} from '../shared/sightline.js'
import {placeAt} from '../shared/places.js'
import {siteAt} from '../shared/sites.js'
import {holdAt} from '../shared/holds.js'
const {sin,cos,abs,hypot,PI}=Math
const eye=new Vector3()
export const helmRange={hail:36,galley:70,horn:95,echo:38,beach:43,board:grapple,approach:110}

// Project from the camera, but measure bearing and distance from the hull.
// Otherwise the chase camera offers boats behind the player and boats
// just outside the spyglass. A lower score means closer to the centre.
export function looking(s,camera,chart,yaw){
 const fx=sin(yaw),fz=-cos(yaw)
 return (q,limit,y=1,angle=28)=>{
  if(!q||!camera)return Infinity
  const dx=q.x-s.x,dz=q.z-s.z,d=hypot(dx,dz)
  if(!(d<=limit)||d>1&&dx*fx+dz*fz<d*cos(angle*PI/180))return Infinity
  eye.set(q.x,y,q.z).project(camera)
  if(abs(eye.x)>.72||abs(eye.y)>.96||abs(eye.z)>1)return Infinity
  // A low island between hulls still prevents a hail from an overhead view.
  for(let i=2;i<d-2;i+=2){
   const t=i/d
   if(chart.height(s.x+t*dx,s.z+t*dz)>2.8*(1-t)+t*y)return Infinity
  }
  const port=chart.nearest?.(s.x,s.z)
  if(port&&hypot(port.landX-s.x,port.landZ-s.z)<240&&walled(district(chart,port),s,q))return Infinity
  return abs(eye.x)*1.7+abs(eye.y)*.14+d*.005
 }
}
const directions=['north','northeast','east','southeast','south','southwest','west','northwest']
export function bendHint(s,course){
 if(course.length<2)return ''
 const q=course[0],i=Math.round(Math.atan2(q.x-s.x,s.z-q.z)*4/PI)
 return 'Bend in '+Math.max(10,Math.round(range(s,q)/10)*10)+' m, '+directions[(i+8)%8]
}
const labelled=(text,d)=>d>40?text+' · '+Math.round(d)+' m':text
const ashoreLabel=(where,putting=false)=>(putting?'Going ashore':'Go ashore')+(where?' at '+where:'')
function landingName(g,chart,q,port){
 const hold=holdAt(g?.w?.province||{},q.x,q.z)
 if(hold?.name)return hold.name
 const site=siteAt(q.x,q.z)
 if(site?.settle&&site.name)return site.name
 if(port?.name&&range(q,port)<600)return port.name
 const near=chart?.nearest?.(q.x,q.z)
 if(near?.name&&range(q,near)<600)return near.name
 return placeAt(q.x,q.z)?.name||''
}
// Aim for the land inside the pin, not the pin itself. The fire can be
// quite a way up the bank. Use the same spokes and reach as the F prompt.
export function rowCloser(chart,s,pin){
 const yaw=pin&&range(s,pin)<240?Math.atan2(pin.x-s.x,s.z-pin.z):s.yaw
 const mid=Math.round(yaw*20/PI)
 for(let m=0;m<=120;m+=10)for(const n of [0,-1,1]){
  const a=(mid+n)*PI/20,d=helmRange.beach+m
  if(!chart.water(s.x+d*sin(a),s.z-d*cos(a)))return m
 }
}
function shoreAhead(s,chart,yaw,look){
 // The server samples along 40 spokes. Give the nearest dry sample in
 // front of us priority, even while looking back from the stern.
 const mid=Math.round(yaw*20/PI)
 for(const d of [14,27,helmRange.beach])for(const n of [0,-1,1,-2,2,-3,3]){
  const a=(mid+n)*PI/20,q={x:s.x+d*sin(a),z:s.z-d*cos(a)}
  if(!chart.water(q.x,q.z)&&isFinite(look(q,d+.01,Math.max(.5,chart.height(q.x,q.z)),31)))return {d,x:q.x,z:q.z}
 }
}
// Keep the target with the prompt. An input sampled between redraws must
// never go to the next thing which has come into range.
export function helmPrompt({g,s,chart,camera,yaw,port,foe,wreck,beaten,captain,putting,leaving,dock=port&&dockTarget(chart,s,[port])}){
 const look=looking(s,camera,chart,yaw),options=[]
 function offer(op,text,at,score,id,go,reason){
  if(Number.isFinite(score))options.push({op,text:labelled(text,range(s,at)),score,id,go,reason})
 }
 if(captain&&s.aground&&!s.poled)return {op:'pole',text:'Pole off the shoal'}
 if(captain&&s.turnIn){
  if(s.turnIn.clearAt-g.w?.time>=60&&(!foe||range(s,foe)>=300)&&beach(chart,s))return {op:'land',text:iceLanding(chart,s)?'Leave queue and step onto ice':'Leave queue and row ashore'}
  return
 }
 if(captain&&dock?.near)return {op:'dock',text:'Dock at '+dock.port.name+' · '+Math.round(dock.distance)+' m',id:dock.port.id}
 const danger=foe?range(s,foe):Infinity
 const gift=captain&&g.meetings?.parley?.()
 if(gift)return {op:'meeting',...gift}
 if(beaten){
  const off=range(s,beaten),name=beaten.name.replace(/^The /,'the '),now=g.w?.time||0
  if(off<=grapple){
   let score=look(beaten,grapple,3,42)
   if(!Number.isFinite(score)&&off<=24)score=look(beaten,24,3,108)
   const check=boardCheck(s,beaten,now)
   if(!check.ok&&(check.why==='hooks'||check.why==='lock'))offer('boardWait',check.why==='hooks'?'Clearing the hooks to board '+name+' · '+check.wait+' s':'Cannot board '+name+' · '+check.text,beaten,score-.38,beaten.id,null,check.text)
   else if(check.ok)offer('board',(beaten.watch&&beaten.quiet&&beaten.crew===1&&off<36&&abs(s.speed)<4?'Take the wheel of ':'Board ')+name,beaten,score-.38,beaten.id)
  }else if(!leaving)offer('near',(s.approach===beaten.id?'Slowing to board · ':'')+'Come within '+grapple+' m to board '+name,beaten,look(beaten,helmRange.approach,3,23)+.48,beaten.id)
 }
 const cutter=g.w?.fleet?.enemies.find(e=>e.hunt==='toll'&&e.warned&&e.hp>0&&range(e,s)<370)
 if(captain&&cutter&&beaten!==cutter&&!(s.tollUntil>g.w.time))return {op:'toll',id:cutter.id,text:'Pay Martha Gate '+crowns(12)}
 if(wreck)offer('loot','Recover salvage',wreck,look(wreck,salvageReach(g.p),.45,34)-.16,wreck.id??wreck.x)
 if(!leaving){
  if(danger>=200){
   const liner=!s.board&&g.galley?.sea(s,look)
   if(liner)offer('galley',liner.text,liner.l.at,liner.score+(liner.by?-.22:.24),liner.l.s.id,liner.go)
   const boat=g.hail?.near(look)
   if(boat)offer('hail',g.hail.verb(boat),boat,look(boat,helmRange.hail,1.35,21),boat.o.id,()=>g.hail.hail(boat))
  }
  const old=danger>=300&&g.echoes?.at()
  if(old){
   const point={x:old.sx,z:old.sz}
   offer('echo',g.echoes.verb(old),point,look(point,helmRange.echo,old.sy||1),old.id,()=>g.echoes.use(old))
  }
  const meet=danger>=300&&g.meetings?.at(s)
  if(meet)offer('meeting',meet.text,meet.at,look(meet.at,meet.reach,meet.y||.8,55)-.1,meet.id,meet.go)
  if(!options.length&&!s.fire&&!s.board&&abs(s.speed)<=1.4){
   if(danger>=300&&iceLanding(chart,s))return {op:'land',text:putting?'Stopping to lower the ladder':'Step onto the ice'}
   const hit=shoreAhead(s,chart,yaw,look)
   if(hit&&danger>=300)return {op:'land',text:labelled(ashoreLabel(landingName(g,chart,hit,port),putting),hit.d)}
   if(hit&&foe&&beach(chart,s))return {op:'chased',text:'Shake off '+foe.name.replace(/^The /,'the ')+' to go ashore',id:foe.id}
  }
 }
 return options.sort((a,b)=>a.score-b.score)[0]
}

export function galleyInView(s,list,look,own,asked,clock){
  let l=null,score=Infinity
  for(const o of list){
   const by=alongside(o.at,s)<34
   if(o.damage?.sunk!=null||!by&&o.at.port)continue
   const rating=look(o.at,own?helmRange.horn:helmRange.galley,4.2,by?45:23)
   const cost=rating-(by&&asked?.id===o.s.id&&clock-asked.at<150?.19:0)
   if(cost<score){score=cost;l=o}
  }
  return {l,score}
}

// T locks onto a ship in a fight. Offer the glass only while it will
// actually open, and leave short approaches to the docking prompts.
export function passageHints(s,enemies){
 const end=s.route.at(-1)
 if(!s.pilot||!end||range(s,end)<650||s.pilotage||s.hawser||s.board||s.aground||s.fire||s.ballast||s.lift)return
 const rows=[]
 if(!s.passage)rows.push(['N','Fast passage','Wheel'])
 if(!enemies.some(e=>e.hp>0&&range(s,e)<900))rows.push(['T','Scout the shore','R3'])
 rows.push(['Tab','Orders · Crew book','Wheel'])
 return rows
}

// A new snapshot of the same ship must not restart the three seconds.
// A volley can come from another ship, even with the camera locked.
export function combatWatch(){
 let id,locked,until=0,helmUntil=0
 return (s,enemies,foe,tracked,time,clock,pad)=>{
  const target=tracked||foe
  if(id!==target?.id||locked!==!!tracked){
   id=target?.id;locked=!!tracked;until=clock+3
  }
  const brief=!!target&&clock<until
  let chasing=0
  for(const e of enemies){
   if(e.hp<=0)continue
   if(e.hookAt>time&&e.hooksFor===s.id)return {brief,alert:e.raidFit==='boarders'?'Boarders · Order marines or turn away':'Hooks out · Make smoke or turn away'}
   if(e.chasing!==s.id)continue
   chasing++
   if(e.lowerAt>time)return {brief,alert:e.lowerAt-time<1?'Lower guns · Brace now':'Lower guns · Brace in '+Math.ceil(e.lowerAt-time)+'s'}
   if(e.aimAt>time)return {brief,alert:(e.aimShot||'Incoming shot')+' · Brace now'}
   if(e.tactic?.startsWith('Ramming'))return {brief,alert:'Ramming · Brace now'}
  }
  if(!s.pilot||chasing<2)helmUntil=0
  else{
   helmUntil||=clock+3
   if(clock<helmUntil)return {brief:false,alert:'Under pursuit · '+(pad?'Move LS':'A or D')+' to take the wheel'}
  }
  if(!brief)return {brief,alert:''}
  const h=specs(target),guns=h.guns+(h.lower||0)
  return {brief,alert:(flagship(target)?'Dangerous · ':'')+h.name+' · '+guns+(guns===1?' gun':' guns')+' a side · '+(pad?'Press RS':'T')+(locked?' to release':' to track')}
 }
}

// A cutter coming up astern can put her entire sail between the
// follow camera and the helm. Measure across the actual yards, with
// room at either edge to ease the camera up before the cloth arrives.
export function clearRigging(marks,id,focus,yaw,r,height){
 const sn=Math.sin(yaw),cs=Math.cos(yaw)
 let pitch=0
 for(const [key,m] of marks){
  if(key===id||!m.q||m.q.lost||!m.model.root.visible)continue
  const dx=m.x-focus.x,dz=m.z-focus.z
  if(Math.abs(dx)>r+38||Math.abs(dz)>r+38)continue
  const h=hulls[m.q.hull]
  if(!h)continue
  const along=dz*cs-dx*sn,across=dx*cs+dz*sn
  if(along<0||along>r+h.L*.5+12||Math.abs(across)>h.L*.5+12)continue
  const a=m.yaw-yaw
  for(const mast of spars(m.q.hull)){
   const back=along+mast.z*Math.cos(a),side=Math.abs(across-mast.z*Math.sin(a))
   const edge=(mast.width??h.B*2)*.5+1.5
   if(back<=1||back>r+9||side>edge+6)continue
   const cover=Math.min(1,(back-1)/5,(r+9-back)/9,(edge+6-side)/6)
   const rise=clamp(Math.atan2(mast.height+1.5-height,back),0,.98)
   pitch=Math.max(pitch,rise*cover*cover*(3-2*cover))
  }
 }
 return pitch
}
