// One private lake and one page for the whole roll.
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {district} from '../shared/streets.js'
import {calendar,dateLine,yearStartFor} from '../shared/season.js'
import {weatherAt} from '../shared/skies.js'
import {windAt} from '../shared/navy.js'
import {compare} from './lib/viewsCompare.mjs'

function views({atlas}){
 const town=id=>district(atlas.source,atlas.ports.find(p=>p.id===id))
 const west=town('west'),oak=town('oak')
 const ground=(x,z,yaw=0,pitch=-.08)=>[x,atlas.height(x,z)+1.65,z,yaw,pitch]
 function street(d,u,v){
  const {x,z}=d.world(u,v)
  return [x,d.ground(x,z)+1.65,z,-d.yaw,-.06]
 }
 const shots={}
 function add(name,[x,y,z,yaw,pitch],time=580,month=7,fov=70){
  const yearStart=yearStartFor(time,month,5),w={time,yearStart}
  shots[name]={name,place:{x,y,z},yaw,pitch,fov,...w,clock:dateLine(w),season:calendar(w).season,weather:{...weatherAt(time,x,z),wind:windAt(time)}}
 }
 add('street',street(west,0,-12))
 add('harbour',street(oak,0,oak.tip-4))
 add('forest',ground(-25000,-2500))
 add('lake',[0,2,0,.4,-.08],700)
 add('waves',[0,2,0,.4,-.08],490)
 add('stars',[0,2,0,.4,.34],6590)
 add('dusk',[-21196,3.2,452,.72,-.05],1312)
 add('air',[-21010,410,560,-.75,-.64])
 return shots
}

function init(){
 let seed=42
 window.seedView=()=>{seed=42}
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const raf=requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>raf(t=>{if(!window.holdView)f(t)})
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
 const {lightData}=await import('/src/light.js')
 const {place:{x,y,z},yaw,pitch,fov,time,yearStart}=shot
 window.seedView()
 g.clean=true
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
 for(let i=0;i<320;i++){
  g.clock=20+Math.min(60,i)*.016
  window.advanceTime(0)
  const pending=r.late?.sweep?.()??r.late?.pending
  quiet=pending?0:quiet+1
  // The light buffer's fifth row ends in kwFrame, a 64-frame noise cycle.
  if(i>=70&&quiet>=20&&(!lightData||lightData[19]===0)){
   const {calls,drawCalls,triangles}=r.info.render
   return {calls:drawCalls??calls,triangles,frames:i+1}
  }
  await new Promise(done=>setTimeout(done,1))
 }
 throw Error('View did not settle: '+shot.name)
}

async function record(folder,{quality='high',size='1440x860',only}){
 process.env.VITE_DIAG='1'
 const {voyage}=await import('../tests/harness.mjs')
 const [width,height]=size.split('x').map(Number)
 if(!/^\d+x\d+$/.test(size)||!width||!height||!['low','balanced','high'].includes(quality))throw Error('Invalid size or quality')
 const dir=resolve(folder)
 mkdirSync(dir,{recursive:true})
 let list
 const v=await voyage('views',({world,p,w,ashore})=>{
  const shots=views(world)
  list=only?only.split(',').map(k=>shots[k]||(()=>{throw Error('Unknown view '+k)})()):Object.values(shots)
  p.first={s:9}
  p.ship.active=false
  w.time=580
  ashore(-25000,-2500)
 },{width,height,quality,init,options:{resolution:'full'}})
 try{
  await v.page.addStyleTag({content:'body *{visibility:hidden!important}canvas.view{visibility:visible!important}'})
  await v.page.evaluate(()=>window.KWR.domElement.classList.add('view'))
  for(const shot of list){
   const stats=await Promise.race([v.page.evaluate(expose,shot),new Promise((_,fail)=>setTimeout(()=>fail(Error('Timeout '+shot.name)),45000).unref())])
   const path=dir+'/'+shot.name
   await v.page.screenshot({path:path+'.png'})
   const errors=v.errors.splice(0)
   writeFileSync(path+'.json',JSON.stringify({...shot,quality,size,...stats,errors},null,1)+'\n')
   console.log(shot.name,stats,errors)
   if(errors.length)process.exitCode=1
  }
 }finally{await v.close()}
}

const {positionals:[op,a,b],values}=parseArgs({allowPositionals:true,options:{only:{type:'string'},quality:{type:'string'},size:{type:'string'}}})
if(op==='compare'&&a&&b)compare(a,b)
else if(op==='record'&&a&&!b)await record(a,values)
else throw Error('Use record <folder> [--only street,forest] [--quality high] [--size 1440x860] or compare <A> <B>')
