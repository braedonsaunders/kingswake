import {storefront} from './shopRooms.js'
import {nextTask} from './landing.js'
import {shunter} from './portsCitiesEdge.js'
import {forkSigns,forkStreet} from './portsCitiesFork.js'
import {chase} from './portsCitiesRush.js'
import {towerHands,glassRoof,railwaySigns,rollingStock} from './portsCitiesStation.js'
import {dockSigns,harbourWorks} from './portsCitiesDock.js'
import {makeBeast} from './beasts.js'
import {dressHorse} from './rides.js'
import {makeCat} from './cat.js'
import {passing,marketCompany} from './quayCompany.js'
import {skin} from './surfaces.js'
import {windows} from './portsCitiesGlass.js'
import {publicInside,civicTrim} from './portsCitiesCivic.js'
import * as T from 'three'
import {cities} from '../shared/cities/blocks.js'
import {from} from '../shared/plan.js'
import {isNight} from '../shared/talk.js'
import {hourOf} from '../shared/attend.js'
import {atmosphere} from './portsAir.js'
import {Mason} from './portsMason.js'
import {solid,stageSet} from './webgpu/stageGoods.js'
import {shell,facade,inside,signSheet} from './portsCitiesFronts.js'
import {bell,tongue,gilt,clockwork} from './portsCitiesMetal.js'
import {streets,marketGoods} from './portsCitiesGround.js'

const {hypot,min,PI}=Math
const skyline=10500
const range=(p,q)=>hypot(p.x-q.x,p.z-q.z)
// Keep a single upload gate for a connected skyline. The GPU can still
// discard streets behind the camera. Lamps and stock share one draw list
// across all cells, as their individual bounds already travel to the stage.
function blocks(){
 const main=new Mason(),cells=new Map()
 return {fx:main.fx,at(x,y,z,a){
  const key=Math.floor(x/128)*64+Math.floor(z/128)
  let cell=cells.get(key)
  if(!cell){cell=new Mason({},main.fx);cells.set(key,cell)}
  return cell.at(x,y,z,a)
 },*finish(materials){
  const root=new T.Group()
  for(const cell of cells.values()){
   main.goods.push(...cell.goods)
   if(cell.goods.seats)(main.goods.seats??=[]).push(...cell.goods.seats)
   cell.goods=[]
   root.add(cell.finish(materials))
   yield
  }
  root.add(main.finish(materials))
  return root
 }}
}

function district(s,scene,chart,palette,stage,quality){
 const root=new T.Group(),materials={...palette},people=new Map(),market=new Map()
 root.name=s.name;root.position.set(s.x,0,s.z);scene.add(root)
 const highStreet=s.rails||s.fork
 const retail=s.stores&&{root,d:s.stores,l:{trim:0x563025,dye:0x784436},people:[]}
 let doors,lastDoor
 const shops=s.lots.filter(b=>b.mark&&!b.plot.gone)
 const tower=s.lots.find(b=>b.tower&&!b.plot.gone)
 const rows=[{at:s,range:skyline,sky:true},{at:s,range:s.r+1100,ground:true}]
 for(const q of s.squares)if(q.stalls.length&&!q.plot.gone)rows.push({at:q,range:96,stock:true})
 const rooms=s.lots.filter(b=>b.room&&!b.plot.gone)
 for(const at of rooms)if(at.civic)rows.push({at,range:78,inside:true})
 if(s.house){
  if(!s.house.plot.gone)rows.push({at:s.house,range:84,inside:true})
  if(!s.end.plot.gone)rows.push({at:s.end,range:150,freight:true})
 }
 if(s.rails&&!s.ledge.plot.gone){
  rows.push({at:s.office,range:3500,front:true},{at:s.court,range:360,stock:true},{at:s.office,range:87,inside:true})
 }
 if(s.fork){
  rows.push({at:s,range:2800,front:true},{at:s.market,range:295,stock:true})
 }
 const civic=rooms.filter(b=>b.civic)
 if(civic.length)rows.push({at:s,range:520,trim:true})
 const pursuit=s.rails&&chase(s,root)
 const teams=new Map()
 const carriages=s.rails?s.street.filter(b=>b.team):s.squares
 const clock=shops.find(b=>b.use==='clock')
 let hands,rolling,plateGlass,lastBlow,cat,lastSong
 if(tower)rows.push({at:tower,range:190,bell:true},{at:tower,range:190,clapper:true})
 // Window glass reads all the way across the channel. Millwork and
 // counters arrive a few doors at a time, before the next street corner.
 const front=s.lots.filter(b=>!b.plot.gone&&!b.civic)
 if(!s.house&&!highStreet)rows.push({at:s,range:1280,front:true,lots:front})
 const bands=new Map(),dining=new Map()
 let clockRow
 for(const b of front){
  if(!b.bay&&(b.landmark||!b.mark&&b.ward!==1&&b.ward!==4&&b.ward!==0))continue
  const x=Math.round((b.x-s.x)/48),z=Math.round((b.z-s.z)/48),key=x+z*64
  let row=bands.get(key)
  if(!row){
   row={at:{x:s.x+x*48,z:s.z+z*48},range:74,near:true,lots:[]}
   bands.set(key,row);rows.push(row)
  }
  row.lots.push(b)
  if(b.trade)dining.set(b,row)
  if(b===clock)clockRow=row
 }
 // Give the boat time to warm the joinery before the shops come into view.
 // A wider return band keeps a turn at the harbour mouth from rebaking it.
 for(const row of rows){
  row.start=Math.max(row.range*1.24,row.near?340:row.inside||row.stock?260:0)
  // On the railway approach the old town and the trees below it are
  // arriving at 400 m. Have the signs and joinery uploaded before then.
  if(highStreet&&row.stock)row.start=1100
  if(highStreet&&row.near)row.start=650
 }
 function* raise(row){
  const split=row.sky||row.ground||row.front||highStreet&&row.stock,m=split?blocks():new Mason()
  if(s.fork){
   if(!row.sky&&!row.ground&&!materials.letters){materials.letters=forkSigns();yield}
   yield* forkStreet(m,s,row,chart)
   if(row.stock&&!s.outer.siding.plot.gone&&!rolling){
    yield
    rolling=shunter(root,s,materials)
   }
  }else if(s.rails){
   materials.letters??=railwaySigns()
   yield
   yield* glassRoof(m,s,row,chart)
  }else if(s.house){
   materials.letters??=dockSigns()
   yield
   yield* harbourWorks(m,s,row)
  }else if(row.trim){
   materials.letters??=signSheet(s)
   yield
   for(const b of civic){
    civicTrim(m.at(b.x-s.x,b.y,b.z-s.z,b.a),b)
    yield
   }
  }else if(row.inside){
   const b=row.at
   if((b.landmark==='hall'||b.landmark==='market')&&!materials.letters){materials.letters=signSheet(s);yield}
   if(b.tower&&!materials.leadlight){windows(materials);yield}
   publicInside(m.at(b.x-s.x,b.y,b.z-s.z,b.a),b,s.vote)
  }else if(row.bell||row.clapper){
   if(!materials.gilt){materials.gilt=gilt();yield}
   const f=m.at(tower.x-s.x,tower.y+tower.h+15,tower.z-s.z,tower.a).at(0,0,8)
   if(row.clapper)tongue(f)
   else bell(f)
  }else if(row.stock){
   const q=row.at
   yield* marketGoods(m.at(q.x-s.x,0,q.z-s.z),q,chart)
  }else if(row.ground){
   materials.letters??=signSheet(s)
   yield
   yield* streets(m,s,chart)
  }else{
   if(row.front&&!materials.letters){materials.letters=signSheet(s);yield}
   if(row.near){
    if(!materials.letters){materials.letters=signSheet(s);yield}
    if(!materials.gilt){materials.gilt=gilt();yield}
   }
   for(const b of row.lots||s.lots){
    if(b.plot.gone)continue
    const f=m.at(b.x-s.x,b.y,b.z-s.z,b.a)
    if(row.near){
     facade(f,b,true)
     if(b.mark){yield;inside(f,b)}
    }else if(row.front)facade(f,b,false,s.vote)
    else shell(f,b)
    yield
   }
  }
  yield
  // A flat shop pane catches the sky twice through the two-sided glass.
  // Keep the tint of the curved station vault off the goods behind it.
  let finish=materials
  if(row.near&&m.batches.glass){
   plateGlass??=Object.assign(materials.glass.clone(),{side:T.FrontSide,opacity:.14})
   finish={...materials,glass:plateGlass}
  }
  const made=split?yield* m.finish(finish):m.finish(finish)
  row.made=made;made.visible=false
  yield
  for(const air of atmosphere(m.fx))made.add(air)
  root.add(made)
  made.updateWorldMatrix(true,true)
  if(stage){
   const still=[],shelves=[]
   made.traverse(m=>{
    if(m.userData.goods)shelves.push(m)
    else if(solid(m))still.push(m)
   })
   // Stage a few meshes per turn. Keep the whole row hidden until the
   // last parcel has uploaded, even when arriving straight from a save.
   row.parts=[]
   const batch=highStreet?2:6
   for(let i=0;i<still.length;i+=batch){
    yield
    const part=stageSet(stage,quality,still.slice(i,i+batch),[])
    part.show(false)
    row.parts.push(part)
   }
   if(shelves.length){
    yield
    const part=stageSet(stage,quality,[],shelves)
    part.show(false)
    row.parts.push(part)
   }
  }
 }
 function release(row){
  if(row.parts)for(const part of row.parts)part.remove()
  row.made?.traverse(o=>{if(o.release)o.release();else if(!o.isGoods)o.geometry?.dispose()})
  row.made?.removeFromParent()
  row.parts=row.made=row.job=null
  row.ready=false
 }
 // A quick Continue can interrupt any slice. Keep the iterator on
 // the row so the landing can finish the same buildings and uploads.
 const wanted=(row,d,rung)=>d<row.range&&(!row.clapper||rung)
 function* prepare(eye,rung){
  let until=performance.now()+1
  for(const row of rows){
   if(row.made&&!row.job||!wanted(row,range(row.at,eye),rung))continue
   row.job??=raise(row)
   while(!row.job.next().done){
    if(performance.now()<until)continue
    yield
    until=performance.now()+1
   }
   row.job=null
  }
 }
 return {root,pursuit,dining,people,market,shops,rooms,civic,rows,prepare,detail:quality==='low'?2:3,update(eye,target,jobs,rung,time,g){
  let connected=true
  for(const row of rows){
   const d=range(row.at,eye),ahead=target?range(row.at,target):Infinity
   if(min(d,ahead)>row.start*(row.job||row.made?1.13:1)){
    row.wanted=false
    if(row.job||row.made)release(row)
    continue
   }
   row.wanted=wanted(row,d,rung)
   if(row.job||!row.made){
    // A chart jump gives us just a few seconds. Fit out the destination
    // shop before the opposite bank, even across a cell boundary.
    row.priority=row.wanted?1:0
    if(row.sky)row.priority=3
    else if(highStreet&&row.front)row.priority=2.75
    else if(row.near&&min(d,ahead)<51){
     for(const b of row.lots)if(b.mark||b.trade||b.store){
      const distance=min(range(b,eye),target?range(b,target):Infinity)
      if(distance<16)row.priority=Math.max(row.priority,2.5-distance/32)
     }
    }
    row.job??=raise(row)
    jobs.push(row)
    if(row.sky)connected=false
    continue
   }
   if(!row.ready)row.ready=!row.parts||row.parts.every(p=>p.ready)
   const show=row.ready&&connected&&row.wanted
   if(row.made.visible!==show){
    row.made.visible=show
    if(row.parts)for(const part of row.parts)part.show(show)
   }
   if(row===rows[0])connected=show
  }
  if(retail&&g.w){
   const local=retail.d.local(eye.x,eye.z),near=connected&&range(eye,s)<s.r+60
   if(near&&!doors)doors=retail.d.shops.filter(l=>!l.plot.gone).map(l=>storefront(retail,l,materials))
   if(doors){
    const now=performance.now(),dt=lastDoor?min(.1,(now-lastDoor)*.001):.016
    lastDoor=now
    if(retail.shopDoors)retail.shopDoors.visible=near
    for(const d of doors)d.update(dt,local,g.w)
   }
  }
  let harnessed=false
  for(const q of carriages)if(q.team&&!q.plot.gone){
   const d=range(q,eye),show=connected&&rows[1].made?.visible&&d<175
   for(const [i,o] of q.team.entries()){
    let horse=teams.get(o)
    if(!horse){
     if(d>320||harnessed)continue
     harnessed=true
     horse=makeBeast('horse',{seed:.32+i*.46})
     horse.tack=dressHorse(horse,false)
     horse.group.position.set(q.x-s.x+o.x,q.stand?q.y:chart.height(q.x+o.x,q.z+o.z)+.07,q.z-s.z+o.z)
     horse.group.rotation.y=o.a||0
     teams.set(o,horse)
     root.add(horse.group)
    }
    horse.group.visible=!!show
    if(!show||Math.abs(time-horse.last)<(d>50?.1:d>25?.04:0))continue
    horse.update(time+6*i,min(.1,Math.abs(time-(horse.last??time))),0,{look:.37*Math.sin(time*.57+3*i)},d)
    horse.last=time
    horse.tack(d)
   }
  }
  if(s.rails&&!s.ledge.plot.gone){
   const show=connected&&rows[1].made?.visible&&range(eye,s)<810
   if(show&&!rolling)rolling=rollingStock(root,s,materials)
   rolling?.update(time,g.w?.province?.rail,show,g.sound,eye)
  }
  if(s.fork&&!s.works.plot.gone){
   const b=s.works,show=connected&&range(eye,b)<1100
   if(show&&!hands){
    const p=from(b,0,10)
    hands=towerHands(root,p.x-s.x,b.y+7,p.z-s.z,b.a)
   }
   hands?.update(time,show)
   const beat=Math.floor((time+1.26)/.92)
   if(show&&beat!==lastBlow&&!isNight(time)&&range(eye,b.anvil)<39&&beat%7<4)g.sound?.emit('hammer',{at:b.anvil,r:39,v:.56})
   lastBlow=beat
   rolling?.update(time,show&&rows[1].made?.visible&&range(eye,s.outer.siding)<580)
  }
  if(clock){
   const show=range(clock,eye)<24&&clockRow.made?.visible
   if(show&&!hands)hands=clockwork(root,clock)
   hands?.update(time,!!show)
  }
  if(connected&&s.streets){
   const [market,square]=s.squares,h=hourOf(time)
   if(!square.plot.gone&&h>=1180&&h<1980&&range(eye,square)<37){
    if(lastSong===undefined||time-lastSong>29||time<lastSong){
     const at=from(square,-5,-6)
     at.y=chart.height(at.x,at.z)+1.3
     g.sound?.emit('isle-fiddler',{at,v:.46,r:38})
     lastSong=time
    }
   }
   if(cat)cat.group.visible=false
   if(!market.plot.gone&&h>1780&&range(eye,market)<31){
    if(!cat){cat=makeCat(3);root.add(cat.group)}
    const p=from(market,-9.3,-3.27)
    cat.group.visible=true
    cat.group.position.set(p.x-s.x,chart.height(p.x,p.z)+.07,p.z-s.z)
    cat.pose(time,.016,0,{wash:time%14<6,sit:true},range(p,eye))
   }
  }else if(cat)cat.group.visible=false
  return connected
 },dispose(){
  for(const row of rows)release(row)
  for(const d of doors||[])d.dispose()
  retail?.shopDoors?.release()
  for(const q of people.values())q.leave()
  for(const q of market.values())q.leave()
  root.removeFromParent()
  for(const horse of teams.values())horse.dispose()
  pursuit?.dispose()
  cat?.dispose()
  rolling?.dispose()
  hands?.dispose()
  plateGlass?.dispose()
  materials.leadlight?.map.dispose()
  materials.leadlight?.dispose()
  materials.sunpatch?.dispose()
  materials.gilt?.map.dispose()
  materials.gilt?.dispose()
  materials.letters?.map.dispose()
  materials.letters?.dispose()
 }}
}


export function makeCities(scene,chart,palette,throng,stage,quality){
 const live=new Map(),jobs=[]
 // All the shop fronts use the same painted timber. Give the first
 // hidden draw a piece of it with the real mason's vertex layout.
 if(cities.length){
  const boards=skin(new T.MeshStandardMaterial({name:'Painted boards',vertexColors:true}),'timber',{unit:[.75,.65],own:.12,bump:.48,rough:1})
  palette={...palette,boards}
  if(stage){
   const b=new Mason()
   b.box('boards',0xffffff,0,0,0,1,1,1)
   const {geometry}=b.finish(palette).children[0]
   stage.warm(geometry,boards)
   geometry.dispose()
  }
 }
 let heard
 function visit(s){
  let site=live.get(s)
  if(!site){site=district(s,scene,chart,palette,stage,quality);live.set(s,site)}
  return site
 }
 // Deux is visible across the lake from the starting pier. Its skyline
 // belongs to the first picture even when the shops are kilometres away.
 function* prepare(eye,rung=false){
  for(const s of cities){
   // The title has no save. A player's older claim can leave a gap
   // in a block we already built, even in the distant skyline.
   const site=live.get(s)
   if(site?.vacant&&s.plots.some(p=>!!p.gone!==site.vacant.has(p))){
    site.dispose()
    live.delete(s)
   }
   if(range(eye,s)>=skyline)continue
   const here=visit(s)
   here.vacant??=new Set(s.plots.filter(p=>p.gone))
   yield* here.prepare(eye,rung)
  }
 }
 // A jump to a friend's side skips the entire approach. Give the
 // visible streets short turns between frames until the uploads catch
 // up. Each turn reads the current jobs so a second jump cancels the old.
 let lastX,lastZ,arriving=false,scheduled=false
 function build(ms,visible){
  const stop=performance.now()+ms
  for(const row of jobs){
   if(!row.job||visible&&!row.wanted)continue
   while(!row.job.next().done)if(performance.now()>=stop)return
   row.job=null
   if(performance.now()>=stop)return
  }
 }
 function hurry(){
  if(scheduled||!arriving||globalThis.document?.hidden)return
  const work=jobs.some(row=>row.wanted&&row.job)
  if(!work&&!stage?.pending)return
  scheduled=true
  nextTask().then(()=>{
   scheduled=false
   if(!arriving||globalThis.document?.hidden)return
   if(stage?.pending)stage.flush()
   else build(2,true)
   hurry()
  })
 }
 function update(eye,g,target){
  population=g.population
  if(!cities.length)return
  if(g.soar?.on)arriving=false
  else if(hypot(eye.x-lastX,eye.z-lastZ)>120)arriving=true
  lastX=eye.x;lastZ=eye.z
  jobs.length=0
  const owner=g.w?.province?.sites?.open?.['deux.cloche']
  if(heard===false&&owner){
   const s=cities[0],b=s.lots.find(l=>l.tower),at=from(b,0,8,b.y+b.h+17)
   if(!b.plot.gone&&range(eye,s)<s.r+40)for(let i=0;i<3;i++)g.sound?.emit('bell',{at,r:950,delay:1.76*i,v:.86})
  }
  if(g.w?.province?.sites)heard=!!owner
  for(const s of cities){
   const d=range(eye,s)
   if(d>11800&&(!target||range(s,target)>11800)){
    const site=live.get(s)
    if(site){site.dispose();live.delete(s)}
    continue
   }
   const site=visit(s)
   const visible=site.update(eye,target,jobs,!!owner,g.w?.time??g.clock,g)
   if(visible&&site.pursuit&&!s.ledge.plot.gone)site.pursuit.update(eye,g.w.time,isNight(g.w.time))
   if(s.house||s.rails||s.fork)continue
   if(visible&&d<s.r+95||site.people.size)passing(s,site,throng,chart,eye,g.w.time,quality,g.population)
   if(site.rows[1].made?.visible||site.market.size)marketCompany(s,site,throng,chart,eye,g.w?.time??g.clock,quality)
  }
  if(jobs.length){
   jobs.sort((a,b)=>b.priority-a.priority)
   build(.65,false)
  }
  if(arriving){
   arriving=pending()
   hurry()
  }
 }
 function rooms(eye,out){
  for(const site of live.values())for(const b of site.rooms)if(range(b,eye)<60){
   if(b.suite){
    const {x,y,z,w,d,h}=b.suite
    out.push({...from(b,x,z),a:b.a,w:w/2,d:d/2,y0:b.y+y-.2,y1:b.y+y+h})
   }
   const walk=b.walk||0
   out.push({...from(b,0,-walk/2),a:b.a,w:b.w/2,d:(b.d-walk)/2,y0:b.room.y0,y1:b.room.y1})
  }
 }
 function pending(){
  for(const site of live.values())if(site.rows.some(r=>r.wanted&&!r.made?.visible))return true
  return false
 }
 function lantern(eye){
  for(const site of live.values())for(const b of site.rooms){
   if(range(b,eye)>b.d||Math.abs(eye.y-b.y)>4)continue
   const p=from(b,0,1.1)
   if(range(p,eye)<b.d/2+.35)return {...p,y:b.y+2.39,shop:true}
  }
 }
 let population
 function cityBodies(add){
  if(!population)return
  for(const q of population.live.values())if(q.person.talk&&q.hand.shown)add(q.x,q.y,q.z,.3,q.hand)
 }
 return {prepare,update,rooms,pending,lantern,cityBodies}
}
