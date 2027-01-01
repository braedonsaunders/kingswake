import {Vector3} from 'three'
import {rowboat} from './backwoods.js'
import {boots,coffin} from './settle/driftingHouse.js'
import {pause,turning,sweep} from '../shared/shoal.js'
import {isNight} from '../shared/talk.js'
import {townAt} from '../shared/lakeside.js'
import {bearingIce} from '../shared/ice.js'

const {sin,cos,PI,min,max}=Math
const oak=0x805031,iron=0x211e26,red=0xa81822,cream=0xffe3af,gold=0xc89137
const sides=[-1,1],pier=-2.621645926
function runners(m){
 for(const s of sides){
  m.tube('oak',oak,[[s*.36,.05,-1.19],[s*.36,.05,.91],[s*.36,.14,1.11],[s*.36,.39,1.21]],.053)
  for(const z of [-.79,.7])m.box('plain',iron,.36*s,.07,z,.068,.24,.074)
 }
 m.box('oak',oak,0,.28,0,.92,.11,2.15)
 m.cord([[-.37,.32,1],[0,.24,2.25],[.37,.32,1]],.027)
}
function linen(m){
 for(const s of sides)m.round('oak',oak,s*1.78,0,0,.053,2.71)
 m.cord([[-1.78,2.61,0],[0,2.4,0],[1.78,2.61,0]],.019)
 for(let i=-9;i<=9;i++){
  const x=i*.164,h=2.42+.11*Math.abs(x),z=.075*cos(i*1.8)
  m.box('canvas',i%3?cream:0xdacdb4,x,h-1.91,z,.168,1.91,.023)
  m.box('canvas',red,x,h-1.86,z,.17,.038,.029)
  if(i%4===0)m.box('oak',oak,x,h-.08,z,.04,.16,.054)
 }
}

// Only the props belong to this scene. The population driver owns the
// people, their clothes, gestures, distance changes and retirement.
export function procession({root,g,e,chart,draw,pin,buoy}){
 const {step,job}=e,k=step.trick,cold=step.frozen
 const actors=[],updates=[]
 g.jobCast=actors
 const person=(id,as,{x,z},y,a=0,clip='idle')=>{
  const key='journal.'+job.id+'.'+id
  const actor={id,key,as,role:'visitor',visit:true,mobile:true,seed:424+id,at:{x,y,z,a:a-PI,clip}}
  actors.push(actor)
  return actor
 }
 const place=(fn,at,y=0,a=0)=>pin(draw(fn),at,y,a)
 const ping=(sound,rate=1)=>{
  let prev
  return (t,at)=>{
   const beat=pause(t)?-1:Math.floor(t%7*1.5)
   if(beat>=0&&prev!=null&&beat!==prev&&g.mode==='play')g.sound?.emit(sound,{at,v:.55,rate})
   prev=beat
  }
 }
 const mark=step
 const boards=p=>townAt(chart,p.x,p.z).ground(p.x,p.z)
 if(job.id==='red.sole'){
  const route=job.steps
  const stitch=route[2]
  let start
  const ferryman=person(0,'sailor',mark,0)
  const hand=new Vector3()
  const load=draw(b=>boots(b))
  const ice=bearingIce(chart,stitch.x,stitch.z)
  if(ice)place(runners,stitch,.075,pier)
  const shore=townAt(chart,mark.x,mark.z)
  updates.push((t,r)=>{
   const i=Math.min(r.s,1),from=route[i],to=route[i+1]
   if(!isNight(t))start=null
   else if(start==null&&g.walker&&Math.hypot(g.walker.x-from.x,g.walker.z-from.z)<16)start=t
   const u=k==='stitch'?1:min(1,max(0,(t-(start??t))/4))
   const dx=to.x-from.x,dz=to.z-from.z,x=from.x+u*dx,z=from.z+u*dz
   const a=Math.atan2(-dx,-dz)+(turning(t)?PI:0),y=max(ice?.075:-.75,shore.ground(x,z))
   load.visible=isNight(t)
   actors.length=load.visible?1:0
   if(!load.visible)return
   actors[0]=ferryman
   Object.assign(ferryman.at,{x,y,z,a:a-PI,clip:k==='stitch'?'idle':'shoulder',run:u*Math.hypot(dx,dz)})
   if(k==='stitch')pin(load,stitch,ice?.48:.05,pier)
   else{
    const live=g.population?.live.get(ferryman.key)
    if(!live||!g.population.palm(live.hand,1,hand))hand.set(.22,1.61,-.19)
    pin(load,{x:x+hand.x*cos(a)+hand.z*sin(a),z:z-hand.x*sin(a)+hand.z*cos(a)},y+hand.y-.55,a)
   }
  })
 }
 if(k==='sheets'||k==='lid'||k==='dip'){
  const sheets=k==='sheets'
  if(sheets){
   for(const [i,station] of job.steps.slice(0,3).entries()){
    if(i<e.index)continue
    place(linen,station,boards(station),pier)
    for(const side of sides){
     const at={x:station.x+side*.63*cos(pier)+.7*sin(pier),z:station.z-side*.63*sin(pier)+.7*cos(pier)}
     const as=i===0?'goodwife':i===1?'docker':side===1?'sailor':'maid'
     person(2*i+(side+1)/2,as,at,boards(at),pier+side*.45,'huddle')
    }
   }
  }
  const boat=cold?draw(runners):rowboat({root},0,0,0,{paint:iron,trim:red})
  const lamp=draw(b=>{
   b.round('oak',oak,0,.21,0,.056,2.42)
   b.lamp(0,2.9,0,1.4)
   b.box('plain',iron,0,2.29,-.19,.54,.62,.07)
   b.round('fire',0xffae3c,0,2.36,.081,.12,.3)
  })
  const box=!sheets&&draw(b=>{
   if(cold)runners(b)
   if(k==='lid')coffin(b.at(0,cold?.39:.02,0),true)
   else b.box('canvas',cream,0,cold?.4:0,0,.73,.27,1.94)
  })
  updates.push((t,r,target)=>{
   const l=sweep(g.w,r,target)
   pin(boat,l,cold?.075:0,pier)
   if(!cold)boat.bob(t)
   pin(lamp,l,l.y-2.55,l.angle)
   g.searchLamp={...l,power:r.warn?1.5:1.1}
   if(box)pin(box,{x:target.x-1.27,z:target.z},cold?.075:.042*sin(t*2),pier)
  })
 }
 if(k==='stroke'){
  const float=draw(b=>{buoy(b);b.lamp(0,1.46,0,1.2)})
  const gong=ping(cold?'bell':'wood')
  const shadow=cold?draw(runners):rowboat({root},0,0,0,{paint:oak,trim:gold})
  updates.push((t,r,target)=>{
   pin(float,target,cold?.075:0)
   pin(shadow,{x:target.x+9,z:target.z+12},cold?.075:0,1.18)
   if(!cold)shadow.bob(t)
   gong(t,{...target,y:1.52})
  })
 }
 if(k==='wax'||k==='seal'){
  const at={x:-7852.92,z:2732.31}
  const y=chart.height(at.x,at.z)
  const hammer=ping('hammer',.92)
  place(b=>{
   for(const s of sides){
    b.box('canvas',cream,s*.36,.87,0,.4,.012,.51)
    b.round('plain',s<0?red:iron,s*.36,.885,.12,.088,.036)
    b.round('brass',gold,s*.36,.92,.12,.057,.13,.024)
    b.round('oak',oak,s*.36,1.04,.12,.041,.09,.054)
   }
  },at,y,-.26837)
  updates.push(t=>hammer(t,{...at,y:y+1}))
 }
 if(job.id==='red.funeral'){
  const end=job.steps.at(-1)
  place(b=>{
   if(bearingIce(chart,end.x,end.z))runners(b)
   else for(const s of sides)b.box('oak',oak,0,0,s*.73,1,.39,.09)
   coffin(b.at(0,.39,0),true)
   for(const s of sides)b.lamp(.65*s,1.11,.61,1.12)
  },end,1.29,pier)
  for(const [i,agent] of job.steps.slice(1,3).entries()){
   const a=pier+PI,side=i?1:-1
   const at={x:agent.x+side*.85*cos(pier),z:agent.z-side*.85*sin(pier)}
   const man=person(i,i?'sailor':'citizen',at,1.29,a)
   place(b=>{
    const dye=i?red:0x286344
    for(const f of sides){
     const strip=[[-.19,1.08,f*.14],[.12,1.41,f*.143],[.17,1.44,0]]
     b.tube('canvas',dye,strip,.058)
     b.tube('brass',gold,strip.map(([x,y,z])=>[x+.039,y-.016,z+f*.034]),.012)
    }
    b.round('brass',gold,.18,1.42,0,.073,.032)
    b.beam('oak',oak,[.31,.96,.1],[.26,1.17,.04],.076)
    b.beam('plain',iron,[.26,1.17,.05],[.26,1.19,-.24],.06)
    b.box('brass',gold,.26,1.19,.01,.09,.044,.042)
   },at,1.29,a)
   updates.push(t=>{man.at.clip=pause(t)?'idle':'sing'})
  }
 }
 if(k==='labels'){
  place(b=>{
   b.box('oak',oak,0,0,0,2.12,.61,.49)
   for(let i=-2;i<=2;i++)boots(b.at(.39*i,.61,0),i%2?oak:iron)
  },{x:mark.x+1.2,z:mark.z-.64},1.7,pier)
 }
 const frame=(...args)=>{for(const fn of updates)fn(...args)}
 frame.close=()=>{if(g.jobCast===actors)delete g.jobCast}
 return frame
}
