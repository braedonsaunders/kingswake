import {houseAt} from '../shared/driftingHouse.js'
import {movingToWorld} from '../shared/movingSites.js'
import {vessel} from '../shared/navy.js'
import {buildShip} from './shipwright.js'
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
 const actors=[],updates=[],close=[]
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
 if(k==='well'){
  const float=draw(b=>{
   buoy(b)
   for(const s of sides)b.round('oak',oak,s*.31,-2,-.6,.047,2.6)
   for(let i=0;i<7;i++)b.box('oak',oak,0,.39-i*.36,-.6,.74,.07,.08)
   b.box('oak',oak,1.24,-1.68,0,1.7,.19,1.5)
   b.box('brass',gold,.43,-1.54,0,.12,.14,.31)
  })
  const knock=ping('wood',.67)
  updates.push((t,r,target)=>{pin(float,target);knock(t,target)})
 }
 if(k==='hoops'||k==='bung'){
  const barrel=draw(b=>{
   b.round('oak',oak,0,-.64,0,.41,.64,.52,18)
   b.round('oak',oak,0,0,0,.52,.64,.41,18)
   for(const y of [-.58,-.26,.23,.55])b.round('plain',iron,0,y,0,.54-.16*Math.abs(y),.067,.537-.16*Math.abs(y),18)
   b.round('oak',red,0,.64,.28,.09,.057)
  })
  const {x,z}=mark
  const angle=.826
  place(b=>b.cord([[0,0,0],[.03,-.38,1.4],[0,-.41,4.8],[0,-1.8,4.8]],.019),mark,1.77,angle)
  const creak=ping('wood')
  updates.push(t=>{
   const d=k==='bung'?0:max(0,3.9-(t%7)*.94)
   pin(barrel,{x:x+d*sin(angle),z:z+d*cos(angle)},1.81,angle)
   barrel.rotation.order='YXZ';barrel.rotation.z=PI/2;barrel.rotation.x=d/.5
   creak(t,mark)
  })
 }
 if(job.id==='red.rate'){
  const at=job.steps[1]
  place(b=>{
   for(const s of sides){
    for(const z of [-2,2])b.round('oak',oak,1.56*s,0,z,.061,2.21)
    for(let i=0;i<10;i++)b.beam('canvas',i%2?cream:0xb4865a,[0,2.84,i*.46-2.06],[1.76*s,2.24,i*.46-2.06],.468)
    b.box('brass',gold,.49*s,0,0,.074,.59,.75)
   }
   b.box('oak',oak,0,0,0,1.31,.53,.72)
   b.box('oak',iron,0,.49,-.383,1.32,.56,.08)
   for(let i=-3;i<=3;i++)b.round('brass',gold,i*.13,.53,0,.062,.05+.13*cos(i)**2)
   b.lamp(-1.34,1.61,1.45,1)
  },at,1.29,.826)
  const clerk=person(0,'citizen',{x:at.x+.69,z:at.z-.81},1.29,-.74)
  const count=ping('wood',1.36)
  updates.push(t=>{count(t,at);clerk.at.clip=pause(t)?'idle':'huddle'})
 }
 if(job.id==='red.pine'){
  const at=job.steps[1],ice=bearingIce(chart,at.x,at.z)
  const boat=ice?draw(runners):rowboat({root},0,0,0,{paint:iron,trim:cream})
  pin(boat,at,ice?.075:0)
  const mast=draw(b=>{
   b.round('oak',oak,0,.31,0,.056,3.63,.04)
   b.cord([[.41,.31,0],[0,3.92,0],[-.41,.31,0]],.016)
  })
  pin(mast,at)
  const flag=draw(b=>{
   b.box('canvas',e.record.b[0]?red:0x226340,.62,0,0,1.24,.68,.035)
   for(let i=0;i<3;i++)b.box('canvas',cream,.53,.14+i*.14,0,.64-i*.17,.136,.04)
  })
  const watch=person(0,'sailor',job.steps[2],1.29)
  updates.push(t=>{
   if(!ice)boat.bob(t)
   watch.at.a=turning(t)?-2.3:.826
   pin(flag,at,e.index===2?3.18:1.12+.21*cos(t*2),.34*sin(t))
   flag.visible=e.index>0
  })
 }
 if(job.id==='red.sock'||job.id==='red.captain'){
  const sink=k==='founder',warp=job.id==='red.captain'&&e.record.b[0]===1&&k!=='warp'
  const first=job.steps.find(step=>step.trick==='ports'||step.trick==='scuttle')
  const at={x:first.x+4+(warp?10:0),z:first.z+4}
  const hull=vessel(-1,chart.ports.find(o=>o.id==='salt'),'brig')
  Object.assign(hull,{...at,name:'',crew:0,yaw:0})
  const ship=buildShip(hull,false,g.lamps,m=>{m.root.visible=true})
  root.add(ship.root)
  close.push(()=>ship.dispose())
  const ports=draw(b=>{
   for(const z of [-4,4]){
    for(const f of sides)b.cord([[-3.97,.02,z+f*.31],[-3.92,2.51,z+f*.31],[-3.01,3.89,z+f*.31]],.039)
    for(let i=0;i<8;i++)b.box('oak',oak,-3.97,.23+.31*i,z,.08,.09,.81)
    b.box('oak',red,-3.42,1.57,z,.089,1.21,1.28)
    b.box('plain',iron,-3.48,1.68,z,.088,.97,1.07)
   }
   if(k==='sock'){
    b.box('canvas',cream,-3.86,1.66,4,.19,.58,.25)
    b.box('canvas',cream,-3.86,1.59,4.13,.2,.2,.51)
    b.box('canvas',red,-3.86,2.13,4,.2,.065,.27)
   }
  })
  if(k==='tally')place(b=>{
   for(let i=-4;i<=4;i++)boots(b.at(.35*i,0,.2*cos(i),.11*i),i%2?oak:iron)
  },mark,1.7,.826)
  if(k==='sock')person(0,'sailor',{x:at.x-3.6,z:at.z+4.5},1.49,-PI/2,'huddle')
  if(k==='muster'){
   const call=ping('bell')
   updates.push(t=>call(t,mark))
  }
  const light=k==='scuttle'&&draw(b=>{b.round('oak',oak,0,0,0,.07,2.1);b.lamp(0,2.51,0,1.4)})
  const start=g.w.time
  updates.push((t,r,target)=>{
   const a=sink?min(1,(t-start)/3.1):0
   if(light){
    const l=sweep(g.w,r,target)
    pin(light,l,0,l.angle);g.searchLamp={...l,power:r.warn?1.5:1.1}
   }
   for(const m of [ports,ship.root]){
    pin(m,at,-4.6*a,warp?.22*a:0)
    m.rotation.x=-.16*a;m.rotation.z=.17*a
   }
  })
 }
 // Only the private exchange carries a weapon. No combat target or
 // bystander is spawned for either of the two negotiators.
 const truce=job.id==='red.decline'&&step.do==='choose'&&step.at
 if(k==='duel'||k==='bind'||truce){
  const patch=job.id==='red.decline'
  if(patch){
   g.duellingPatch=true
   close.push(()=>{delete g.duellingPatch})
  }
  const man=person(0,patch?'sailor':'citizen',mark,0)
  const sword=draw(b=>{
   b.round('plain',iron,0,-.12,0,.026,.26)
   b.box('brass',gold,0,.127,0,.31,.035,.046)
   b.round('brass',gold,0,-.16,0,.041,.062)
   b.round('plain',0xcdd4dc,0,.155,0,.044,.82,.012,6)
  })
  const hand=new Vector3()
  updates.push((t,r,target)=>{
   const x=target.x,z=target.z-1.13,y=patch?.94:1.29
   const q=g.walker
   const a=q?Math.atan2(x-q.x,z-q.z):PI
   const beat=t%3,draw=beat>1.8
   Object.assign(man.at,{x,z,y,a:a-PI,clip:truce?'hear':draw?'brandish':'idle',run:beat})
   if(truce){sword.visible=false;return}
   const live=g.population?.live.get(man.key)
   if(!live||!g.population.palm(live.hand,1,hand))hand.set(.29,1.22,-.29)
   pin(sword,{x:x+hand.x*cos(a)+hand.z*sin(a),z:z-hand.x*sin(a)+hand.z*cos(a)},y+hand.y,a)
   sword.rotation.order='YXZ'
   sword.rotation.x=draw?-.14:beat<.42?-1.6:-.78
  })
 }
 if(k==='picket'||k==='oar'||k==='pennant'){
  const boat=cold?draw(runners):rowboat({root},0,0,0,{paint:iron,trim:oak})
  const lookout=person(0,k==='picket'?'sailor':'citizen',mark,0)
  const oar=draw(b=>{
   b.beam('oak',oak,[0,.88,0],[-2.67,.04,.65],.065)
   b.beam('oak',oak,[-2.52,.12,.62],[-3.38,0,.84],.16)
   if(k!=='picket')b.box('canvas',red,-2.08,.1,.49,.69,.24,.066)
   else b.lamp(.22,1.35,0,1.2)
  })
  const grate=ping('wood',.55)
  updates.push((t,r,target)=>{
   const pt={x:target.x+(k==='picket'?4:2.75),z:target.z-.77}
   pin(boat,pt,cold?.075:0)
   if(!cold)boat.bob(t)
   pin(oar,pt,.048+.039*sin(t*2))
   Object.assign(lookout.at,{...pt,y:.42,a:turning(t)?1.4:0,clip:'sit'})
   grate(t,pt)
  })
 }
 if(k==='clay'||k==='smear'){
  place(b=>{
   for(let i=-4;i<=4;i++){
    const shoe=b.at(i%2?.13:-.13,.003,.51*i,.07*sin(i))
    for(const z of [-.083,.099])shoe.box('plain',0x87412a,0,0,z,.12,.01,.13)
   }
  },mark,boards(mark),pier)
 }
 if(k==='teeth'){
  const knock=ping('wood')
  const help=g.p.jobs.done['red.decline']?.e==='refuse'
  for(const s of sides){
   const drum=draw(b=>{
    b.round('oak',oak,0,0,0,.34,.92)
    for(const y of [.06,.61,.84])b.round('plain',iron,0,y,0,.4,.07)
    for(let i=1;i<9;i++)b.at(0,0,0,2*PI*i/9).box('brass',gold,0,.19,.37,.12,.18,.19)
    b.box('oak',oak,0,.78,0,1.69,.077,.074)
   })
   const agent=help&&person(s+1,s===1?'citizen':'docker',mark,.94,0,'heave')
   updates.push((t,r,target)=>{
    const pt={x:target.x+s*3.8-mark.x,z:target.z}
    pin(drum,pt,.94,pause(t)?0:t*1.5)
    if(agent)Object.assign(agent.at,{x:pt.x-.84*s,z:pt.z,a:s*PI/2})
    if(s===1)knock(t,pt)
   })
  }
 }
 if(job.id==='red.table'){
  const pose=()=>houseAt(g.w.time,g.w)
  for(const s of sides){
   const guest=person(1+s,s<0?'sailor':'citizen',mark,.94,0,'sit')
   const stool=draw(b=>b.put('stool',0,0,0,0,1.1))
   updates.push(()=>{
    const f=pose(),pt=movingToWorld(0,1.8+1.53*s,f)
    pin(stool,pt,f.y+.94,-f.yaw)
    Object.assign(guest.at,{...pt,y:f.y+.94,a:(s===1?PI:0)-f.yaw})
   })
  }
  const chart=draw(b=>{
   coffin(b,true)
   for(const s of sides){
    b.box('canvas',cream,0,.61,.52*s,.41,.016,.55)
    b.round('plain',red,.09,.63,.48*s,.081,.019)
   }
   if(k!=='papers')b.box('canvas',0x236949,0,.63,0,.73,.06,.32)
  })
  updates.push(()=>{const f=pose();pin(chart,movingToWorld(0,1.8,f),f.y+.94,-f.yaw)})
 }
 if(k==='shoes'){
  for(const [i,pt] of job.steps.slice(0,3).entries()){
   for(const s of sides){
    const x=pt.x+s*.86*cos(pier),z=pt.z-s*.86*sin(pier),y=boards({x,z})
    person(i*2+(s+1)/2,i===0?'maid':s<0?'docker':'sailor',{x,z},y,pier+PI,i<=e.index?'wave':'idle')
    if(i<=e.index)place(b=>boots(b),{x:x-.35*sin(pier),z:z-.35*cos(pier)},y,pier+PI)
   }
  }
 }
 if(job.contact&&k!=='labels'){
  place(b=>{
   if(k==='knock'||k==='rinse'){
    b.round('oak',oak,0,0,0,.44,.69,.51)
    for(const y of [.13,.55])b.round('plain',iron,0,y,0,.47+y*.1,.064)
    if(k==='rinse')b.box('canvas',cream,0,.7,0,.46,.038,.58)
   }
   if(k==='dim'){b.round('oak',oak,0,0,0,.066,1.43);b.lamp(0,1.71,0,1.3)}
   if(k==='resin'||k==='bury'){
    for(let i=-2;i<=2;i++)b.box('oak',k==='bury'?0x503223:oak,.2*i,0,0,.19,.14,1.41)
    b.box('brass',gold,0,.15,0,.08,.045,.46)
   }
   b.tube('canvas',red,[[-.39,.01,.24],[0,.16,0],[.16,.01,-.51]],.024)
  },mark,boards(mark))
 }
 const frame=(...args)=>{for(const fn of updates)fn(...args)}
 frame.close=()=>{for(const fn of close)fn();if(g.jobCast===actors)delete g.jobCast}
 return frame
}
