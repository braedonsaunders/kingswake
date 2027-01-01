// Nothing runs on the server between the last turn and the cast-off.
// Both ends of the line read the same departure time from the ship's book.
import * as T from 'three'
import {Mason,brass,iron} from './portsMason.js'
import {dispose} from './boatwright.js'
import {burning} from './flames.js'
import {stepTarget} from '../shared/jobs.js'
import {crossing,offStair,outwards,brokenDrum} from '../shared/tow.js'

const {sin,cos,PI,max,min,hypot}=Math
const smooth=T.MathUtils.smoothstep
const tar=0x33241d,hide=0x68412d,rope=0xdeb783,red=0xa1372b
const steel=0x64544b
function finish(b,g){
 const p=g.sites.palette
 return b.finish({...p,canvas:p.plain})
}
function fitting(g,ice,ladder){
 const b=new Mason()
 if(ice){
  for(const f of [-1,1]){
   const x=f*.47
   b.beam('oak',hide,[x,-.5,-1.91],[x,-.5,1.76],.14,.15)
   b.beam('plain',steel,[x,-.553,-1.94],[x,-.553,1.78],.09,.068)
   b.beam('oak',hide,[x,-.5,-1.91],[x,-.14,-2.39],.14)
   for(const z of [-1.34,.06,1.31]){
    b.beam('oak',tar,[x,-.48,z],[x,-.06,z],.16)
    b.beam('oak',hide,[x,-.31,z],[0,-.31,z],.13)
   }
  }
 }
 for(const f of [-1,1]){
  const x=.77*f
  b.cord([[x,.56,-.19],[x+.04*f,.21,.18],[x,.55,.58]],.034,rope)
  if(ladder){
   for(let j=0;j<4;j++)b.beam('oak',0xc69255,[x,.22+j*.089,-.15],[x,.22+j*.089,.51],.065)
   b.box('canvas',red,x,.57,.13,.12,.089,.37)
  }
  b.cord([[0,.61,-2.32],[x*.57,.52,-1.52],[x,.53,-.26]],.025,rope)
 }
 return finish(b,g)
}
function shore(g,v,ice){
 const b=new Mason()
 // The stones are still hot. Each of the six pairs faces home.
 for(let j=0;j<6;j++)for(const f of [-1,1]){
  const x=5.08+j*.39+f*.076,z=v+.14*sin(j*7),y=ice?.079:.62+(7-x)*.035
  const c=[tar,hide,0x704533,0x423a30,0x884431,tar][j]
  b.box('oak',tar,x,y+.023,z,.125,.045,.264)
  b.round('plain',c,x,y+.04,z+.065,.072,.207+.044*(j%3),.08,10)
  b.round('plain',tar,x,y+.241+.044*(j%3),z+.065,.069,.009,.068,10)
  b.box('plain',c,x,y+.078,z-.038,.128,.09,.179)
  for(let i=0;i<3;i++)b.beam('plain',rope,[x-.052,y+.13+i*.026,z-.016],[x+.052,y+.15+i*.026,z-.016],.008)
  b.round('plain',steel,x,y,z+.284,.071,.06,.043)
 }
 return finish(b,g)
}
function chain(g){
 const b=new Mason(),fire=[]
 for(let j=0;j<=90;j++){
  const x=.322*j
  const p=[]
  for(let n=0;n<=12;n++){
   const a=PI*n/6
   p.push([x+.24*cos(a),.11*sin(a)*(j%2?1:.2),.11*sin(a)*(j%2?.2:1)])
  }
  b.tube('plain',j%3?0x712512:iron,p,.045,5)
  if(j%3===0)fire.push(['flame',x,.06,0,.56,1.18],['halo',x,.37,0,2.25])
  if(j%9===0)fire.push(['smoke',x,.14,0,.87,.48])
 }
 const m=finish(b,g)
 m.add(burning(fire))
 return m
}
function loom(g,ice,clear){
 const root=new T.Group(),v=ice?80:66
 const b=new Mason(),fire=[]
 for(const x of [-10,19]){
  b.round('oak',tar,x,-2,0,.24,4.81,.193)
  for(let i=0;i<7;i++)b.round('plain',i%3?steel:brass,x,1.22+i*.206,0,.243,.073)
  b.round('plain',iron,x,2.46,0,.215,.32,.48)
  if(!clear)fire.push(['flame',x,2.76,0,1.16,1.75],['halo',x,2.92,0,4],['smoke',x,2.77,0,1.07,.25])
 }
 const stakes=finish(b,g)
 stakes.position.z=v+23
 if(fire.length)stakes.add(burning(fire))
 root.add(stakes,shore(g,v,ice))
 const links=clear?null:chain(g)
 if(links)root.add(links)
 const lines=[]
 for(let i=0;i<3;i++){
  const h=new Mason()
  h.beam('plain',rope,[0,0,0],[0,0,1],.046)
  const line=finish(h,g)
  root.add(line);lines.push(line)
 }
 const [x,z]=offStair(0,0)
 root.position.set(x,0,z);root.rotation.y=PI-outwards
 root.name='The Salt Stair · six away'
 return {root,links,lines,v,ice,clear}
}
function pull(line,x,y,z,X,Y,Z){
 line.position.set(x,y,z)
 line.rotation.set(-Math.atan2(Y-y,hypot(X-x,Z-z)),Math.atan2(X-x,Z-z),0,'YXZ')
 line.scale.z=hypot(X-x,Y-y,Z-z)
}
export function towCourse(i,age,v,straight,ice){
 const big=straight&&!ice
 const elapsed=max(0,age-i*1.36)
 // Integrate the change of heading. Turning the position itself
 // kicks the stern across the ice when the first boat rounds the post.
 const run=4.6*(elapsed-1+Math.exp(-elapsed)),bend=smooth(run,19,34)
 const f=min(1,max(0,(run-19)/15)),arc=15*(f**3-.5*f**4)+max(0,run-34)
 const u=(i-1)*(big?12:7.1)-(straight?0:.97*run-.73*arc)
 const d=v+(big?27:8.2)+1.1*(2-i)+(straight?run:.248*run+.722*arc)
 const [x,z]=offStair(u,d)
 const a=straight?0:Math.atan2(.97-.73*bend,.248+.722*bend)
 return {elapsed,u,d,x,z,a}
}

export function towScene(parent,g){
 const boats=[0,1,2].map(i=>({id:-4864+i,k:'skiff',seed:21+i,tow:true}))
 const cogs=boats.map((o,i)=>({...o,id:-4872+i,k:'trader'}))
 let beach
 function clear(){
  if(!beach)return
  dispose(beach.root)
  beach=null
 }
 function show(near,t,ex,ez,of){
  if(Math.abs(ex-25325)>195||Math.abs(ez+4170)>195)return clear()
  const w=g.w,p=g.p,book=p?.jobs,id=crossing.id,job=book?.open?.[id],start=book?.done?.[id]?.castOff
  const age=job?-1:w.time-start
  if(!g.sites?.palette||!(age>=-1&&age<39))return clear()
  const ice=!!stepTarget({step:crossing.steps[2],job:crossing},w.time,w)?.ice
  const straight=!!brokenDrum(p,w)
  if(!beach||beach.ice!==ice||beach.clear!==straight){
   clear();beach=loom(g,ice,straight);parent.add(beach.root)
  }
  const {v,links,lines}=beach
  if(links){
   const up=age<0?.28+.28*cos(w.time*1.06):smooth(age,4,7)*(1-smooth(age,14,18))
   links.position.set(-10,-.43+up*2.17,v+23)
   links.visible=up>.15
  }
  const big=straight&&!ice
  for(const [i,o] of (big?cogs:boats).entries()){
   const l=of(o),{elapsed,u,d,x,z,a}=towCourse(i,age,v,straight,ice)
   l.x=x;l.z=z;l.d=hypot(ex-x,ez-z);l.yaw=outwards+a;l.seen=t;l.v=4.6*(1-Math.exp(-elapsed))
   Object.assign(l.s,{x,z,yaw:l.yaw,ice,speed:l.v,way:ice?0:min(1,elapsed),stop:!elapsed||ice})
   near.push(l)
   const h=lines[i]
   h.visible=!big&&(job?.s??6)>2&&elapsed<3.2
   if(h.visible){
    const k=smooth(elapsed,1.03,3.2)
    pull(h,-8,.63+(ice?.075:.991),v+1.05,u-2.31*sin(a),.61+(ice?.67:0),d+2.31*cos(a))
    h.scale.z*=1-k
   }
  }
 }
 function fit(l){
  const r=l.rig,ice=l.s.ice,ladder=!!g.p.jobs.done['fair.sail']
  if(l.o.k==='trader'||r.tackle&&r.ice===ice&&r.ladder===ladder)return
  if(r.tackle)dispose(r.tackle)
  r.tackle=fitting(g,ice,ladder);r.root.add(r.tackle);r.ice=ice;r.ladder=ladder
 }
 return {show,fit}
}
