// One private lake and one page for the whole roll.
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {district} from '../shared/streets.js'
import {calendar,dateLine,yearStartFor} from '../shared/season.js'
import {weatherAt} from '../shared/skies.js'
import {fogAt} from '../shared/fog.js'
import {startFrame} from '../shared/start.js'
import {portFinds} from '../shared/dives.js'
import {journeys,station} from '../shared/wayfarers.js'
import {roadLines} from '../shared/roads.js'
import {vehicle} from '../shared/transport.js'
import {supply,windAt} from '../shared/navy.js'
import {compare} from './lib/viewsCompare.mjs'

function views({atlas,w},p,of,arrival){
 const town=id=>district(atlas.source,atlas.ports.find(p=>p.id===id))
 const west=town('west'),oak=town('oak')
 const ground=(x,z,yaw=0,pitch=-.08)=>[x,atlas.height(x,z)+1.65,z,yaw,pitch]
 function street(d,u,v){
  const {x,z}=d.world(u,v)
  return [x,d.ground(x,z)+1.65,z,d.yaw,-.06]
 }
 const shots={}
 function add(name,[x,y,z,yaw,pitch],time=580,month=7,fov=70){
  const yearStart=yearStartFor(time,month,5),w={time,yearStart}
  shots[name]={name,start:30+Object.keys(shots).length*4,place:{x,y,z},yaw,pitch,fov,...w,clock:dateLine(w),season:calendar(w).season,weather:{fog:fogAt(time,x,z).inside,...weatherAt(time,x,z),wind:windAt(time)}}
 }
 function room(l,u,v,angle,pitch){
  const {x,z}=west.world(l.x+u,l.z+v)
  return [x,l.y+1.65,z,west.yaw+angle,pitch]
 }
 // The same four sight lines in both lights. At a bend take the street
 // round the watchtower. At sea try progressively wider bearings until
 // the glass looks up an open channel, or take the least obstructed one.
 if(arrival){
  for(const id of arrival.split(',')){
   const d=town(id),a=d.world(0,0)
   function pair(view,eye,fov=70){
    add(id+'-'+view+'-day',eye,720,7,fov)
    add(id+'-'+view+'-night',eye,1790,7,fov)
   }
   function water(view,r,pitch,fov){
    let score=Infinity,eye
    for(let i=0;i<=314;i++){
     const q=(i%2?-1:1)*Math.ceil(i/2)*.02,b=d.world(r*Math.sin(q),r*Math.cos(q))
     if(atlas.height(b.x,b.z)>-1.8)continue
     let bad=0
     for(let j=85;j<r;j+=4){
      const y=atlas.height(a.x+(b.x-a.x)*j/r,a.z+(b.z-a.z)*j/r)
      if(y>-.9)bad+=1+Math.max(0,y)
     }
     if(bad+Math.abs(q)<score){
      score=bad+Math.abs(q)
      eye=[b.x,3.5,b.z,d.yaw-q,pitch]
     }
     if(!bad)break
    }
    if(!eye)throw Error('No approach to '+id+' from '+r+' m')
    pair(view,eye,fov)
   }
   water('km',1000,.013,18)
   water('in',200,.044,51)
   const bend=d.square?.bend
   pair('quay',[...street(d,-1.4,7.6).slice(0,3),d.yaw+.64,.16])
   pair('street',[...street(d,bend?d.square.through[2][0]:1.2,-13).slice(0,3),d.yaw+(bend?-.09*d.square.f:.26),.12])
  }
  return shots
 }
 // One town from all sides: across the water, off the pier, along the quay, up
 // the street, in the square, from behind, over the roofs, and after dark.
 if(of){
  const d=town(of),out=(u,v,y,turn,pitch)=>{const {x,z}=d.world(u,v);return [x,y,z,d.yaw+turn,pitch]}
  add('water',out(-46,d.tip+120,3.2,.3,.03),720,7,50)
  add('pier',street(d,0,d.tip-4))
  add('quay',(([x,y,z])=>[x,y,z,d.yaw+1.15,0])(street(d,-9,2)))
  add('street',street(d,1.2,-4))
  add('square',(([x,y,z])=>[x,y,z,d.yaw+.5,.12])(street(d,-4,-15)))
  add('above',out(-64,46,62,.75,-.5),820)
  add('hill',out(34,-118,(d.court||4)+34,Math.PI+.3,-.3),900)
  add('night',street(d,-1.2,24),1790)
  add('snow',street(d,0,18),580,1)
  return shots
 }
 const n=west.npc[0]
 add('street',street(west,1.2,-4))
 add('face',[n.x+Math.sin(n.yaw)*1.3,n.y+1.61,n.z-Math.cos(n.yaw)*1.3,n.yaw+Math.PI,0],580,7,34)
 add('hall',room(west.lots.find(l=>l.hall),0,2.35,0,-.27))
 add('fire',room(west.lots.find(l=>l.room),-.7,1.7,-.69,-.22),1760)
 add('lamps',street(west,-1.2,24),1790)
 add('harbour',street(oak,0,oak.tip-4))
 const start=startFrame(),landing=start.at(6,3)
 add('village',ground(landing.x,landing.z,start.yaw+.45,-.08),780)
 const cart=station(journeys.find(j=>roadLines[j.road].class==='king'),420,0)
 const id=++w.serial
 w.province.vehicles={[id]:vehicle(id,'buggy',p.id,cart)}
 add('road',ground(cart.x-5,cart.z+3,1,-.15))
 const pen={id:++w.serial,kind:'sheepfold',owner:p.id,x:-20388,z:3607,y:atlas.height(-20388,3607),r:0,done:true,count:1,total:1,paid:{},cost:{},herd:{n:10,at:580,birth:7580,fed:2980}}
 w.province.builds.push(pen)
 add('sheep',ground(pen.x,pen.z+4,0,-.23))
 add('forest',ground(-25000,-2500))
 add('rocks',[13157,2.45,-5487,-.38,-.22])
 add('beach',ground(1371,1076,1.82,-.17))
 add('cave',[29287,76.66,-12100,-.86,-.16])
 const relic=portFinds.find(o=>o.id==='saint'),sea=west.world(0,185)
 add('underwater',[relic.x-1.8,relic.bed+.86,relic.z-2.4,2.5,-.15])
 Object.assign(p.ship,{active:true,port:'',hull:'brig',...sea,yaw:0,sail:2,canvas:1,speed:0,anchor:true,grace:1e9,ambush:1e9})
 supply(p.ship)
 add('deck',[sea.x+1.3,5.1,sea.z+9,-.12,-.2])
 add('ship',[sea.x+38,4.2,sea.z+19,-1.107,.15],720,7,44)
 let dawn=0
 while(dawn<24000&&fogAt(dawn,sea.x+38,sea.z+19).inside<.95)dawn+=5
 add('fog',[sea.x+38,4.2,sea.z+19,-1.107,.09],dawn)
 add('lake',[0,2,0,.4,-.08],700)
 add('waves',[0,2,0,.4,-.08],490)
 add('stars',[0,2,0,.4,.34],6590)
 add('dusk',[sea.x,3.2,sea.z+40,west.yaw,-.05],1312)
 add('air',[sea.x,310,sea.z,west.yaw,-.43])
 add('autumn',ground(cart.x+11,cart.z-3,cart.yaw,-.03),580,10)
 add('winter',street(west,0,18),580,1)
 return shots
}

function init(){
 let seed=42
 window.seedView=()=>{seed=42}
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 // Leave texture uploads running when the main frame loop stops.
 const raf=requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>raf(t=>{if(!window.holdView||f.name!=='frame')f(t)})
 const Socket=window.WebSocket
 window.WebSocket=class extends Socket{
  constructor(...args){
   super(...args)
   this.addEventListener('message',e=>{if(window.holdView)e.stopImmediatePropagation()})
  }
 }
}

async function expose(shot){
 window.holdView=true
 const g=window.kw,r=window.KWR
 const {place:{x,y,z},yaw,pitch,fov,time,yearStart}=shot
 if(!window.viewSeeded){window.viewSeeded=true;window.seedView()} // once: a second start of the row repeats three.js ids and mixes up textures and lamps
 // Terrain, woodland and towns yield unfinished work on a wall-clock budget.
 // Let them finish synchronously and age new grass on the stepped clock.
 if(!g.clean){
  const safe=g.safe
  g.safe=Object.assign((name,fn,otherwise)=>{
   if(name!=='coast'&&name!=='forests'&&name!=='towns')return safe(name,fn,otherwise)
   const now=performance.now
   performance.now=()=>g.clock*1000
   try{return safe(name,fn,otherwise)}finally{performance.now=now}
  },safe)
 }
 g.clean=true
 g.mode=shot.name==='face'?'dialog':'play'
 g.talking=shot.name==='face'?'west.market':null
 g.walker.cave=shot.name==='cave'?'tally':null
 g.p.tool=g.walker.cave?'lantern':'hands'
 g.swimmer=y<0?{active:true,submerged:true,eye:y,roll:0}:null
 // Stop tick before it walks the player or sends their position.
 g.workshop.update=()=>true
 Object.assign(g.w,{time,yearStart,stamp:time})
 Object.assign(g.walker,{x,y:y-1.65,z,yaw,pitch,steps:0})
 g.night.pose=c=>{
  c.position.set(x,y,z)
  c.rotation.set(pitch,-yaw,0,'YXZ')
  c.fov=fov
  return true
 }
 let quiet=0
 for(let i=0;i<768;i++){
  g.clock=shot.start+Math.min(60,i)*.016
  if(g.talking)g.towns.person('west',0)?.actor.speak?.(.55)
  window.advanceTime(0)
  const pending=r.late?.sweep?.()??r.late?.pending
  const stream=window.__kwStream?.()
  quiet=pending||g.towns?.pending?.()||stream?.queued||stream?.inFlight||window.__kwUploads?.().queued?0:quiet+1
  // WebGPU jitters over 12 or 24 frames. Finish whole cycles and wait
  // for the last submitted image before asking Chrome to capture it.
  if(i>=59&&quiet>=20&&(i+1)%24===0){
   await r.backend.device.queue.onSubmittedWorkDone()
   const {drawCalls,triangles}=r.info.render
   return {calls:drawCalls,triangles,frames:i+1,renderer:'webgpu'}
  }
  await new Promise(done=>setTimeout(done,1))
 }
 throw Error('View did not settle: '+shot.name)
}

async function record(folder,{quality='high',size='1440x860',only,town,as,arrival}){
 if(as)process.env.VITE_PEOPLES=town+':'+as
 process.env.VITE_DIAG='1'
 const {voyage}=await import('../tests/harness.mjs')
 const [width,height]=size.split('x').map(Number)
 if(!/^\d+x\d+$/.test(size)||!width||!height||!['low','balanced','high'].includes(quality))throw Error('Invalid size or quality')
 const dir=resolve(folder)
 mkdirSync(dir,{recursive:true})
 let list
 const started=Date.now()
 const v=await voyage('views',({world,p,w,ashore})=>{
  const shots=views(world,p,town,arrival)
  const names=only?.split(',')||Object.keys(shots)
  list=names.map(k=>{
   if(!Object.hasOwn(shots,k))throw Error('Unknown view '+k)
   return shots[k]
  })
  // Rooms and towns only look for newcomers when the clock advances.
  // Keep each view's recorded time even for an out-of-order selection.
  list.sort((a,b)=>a.start-b.start)
  p.shipless=false
  w.time=580
  ashore(-25000,-2500)
 },{width,height,quality,init,async before(page){
  // Switching renderers can invalidate Vite's prebundled three modules on
  // the first navigation. Retry just those stale dependency requests.
  await page.route('**/node_modules/.vite/deps/**',async route=>{
   let response=await route.fetch()
   if(response.status()===504&&response.statusText()==='Outdated Optimize Dep'){
    const url=new URL(route.request().url())
    url.searchParams.delete('v')
    response=await route.fetch({url:url.href})
   }
   await route.fulfill({response})
  })
  page.on('console',m=>{if(m.text().startsWith('WebGPU stand-in'))console.log(m.text())})
 },options:{resolution:'full'}})
 try{
  await v.page.addStyleTag({content:'body *{visibility:hidden!important}canvas.view{visibility:visible!important}'})
  await v.page.evaluate(()=>window.KWR.domElement.classList.add('view'))
  const settle=shot=>Promise.race([v.page.evaluate(expose,shot),new Promise((_,fail)=>setTimeout(()=>fail(Error('Timeout '+shot.name)),45000).unref())])
  // The first shadow maps can be made before the houses arrive. Move the
  // sun after loading so both cascades see the finished street.
  const first=list[0]
  await settle({...first,time:first.time-100,start:first.start-2})
  for(const shot of list){
   const stats=await settle(shot)
   const path=dir+'/'+shot.name
   await v.page.screenshot({path:path+'.png'})
   const errors=v.errors.splice(0)
   writeFileSync(path+'.json',JSON.stringify({...shot,quality,size,...stats,errors},null,1)+'\n')
   console.log(shot.name,stats,errors)
   if(errors.length)process.exitCode=1
  }
 }finally{await v.close()}
 console.log(list.length,'views in',(Date.now()-started)/1000,'seconds')
}

const {positionals:[op,a,b],values}=parseArgs({allowPositionals:true,options:{only:{type:'string'},town:{type:'string'},arrival:{type:'string'},as:{type:'string'},quality:{type:'string'},size:{type:'string'}}})
if(op==='compare'&&a&&b)compare(a,b)
else if(op==='record'&&a&&!b)await record(a,values)
else throw Error('Use record <folder> [--only street,forest] [--town west [--as elf]] [--arrival saint,elm] [--quality high] [--size 1440x860] or compare <A> <B>')
