// Field marks, feeding and drying behaviour from the Cornell Lab.
// https://www.allaboutbirds.org/guide/Double-crested_Cormorant/lifehistory
// https://www.allaboutbirds.org/guide/Osprey/lifehistory
import * as T from 'three'
import {Mason} from './portsMason.js'
import {district} from '../shared/streets.js'
import {calendar} from '../shared/season.js'
import {places} from '../shared/gazetteer.js'
const {sin,cos,PI,max,min,hypot,atan2}=Math
const clamp=t=>max(0,min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t))
const dark=0x242128,white=0xfff4d9,umber=0x52392a,ink=0x192026
function bird(palette,hunter){
 const root=new T.Group(),back=hunter?umber:0x29383e
 const part=fn=>{
  const m=new Mason(),tube=(c,p,r)=>m.tube('plain',c,p,r,9)
  const oval=(c,x,y,z,w,d)=>tube(c,Array.from({length:13},(_,i)=>[x,y,z-d*cos(i*PI/12)]),t=>w*sin(PI*t)+.0001)
  fn(tube,oval,m)
  const o=m.finish(palette);root.add(o);return o
 }
 part((tube,oval)=>{
  oval(hunter?white:ink,0,0,0,.105,.237)
  oval(back,0,.039,-.021,.087,.228)
  for(let j=-4;j<=4;j++)tube(j%2?back:dark,[[j*.009,.02,-.1],[j*.015,.03,-.25],[j*.024,.018,hunter?-.364:-.433]],t=>.004+.014*sin(t*2.6))
  for(const f of [-1,1]){
   const x=f*.047
   tube(hunter?0x92866d:ink,[[x,-.05,0],[x,-.15,-.06],[x,-.216,.012]],.014)
   for(let i=-1;i<=1;i++)tube(dark,[[x,-.207,.01],[x+.016*i,-.22,.052],[x+.022*i,-.226,.083]],.007)
  }
 })
 const head=part((tube,oval)=>{
  const h=hunter?.096:.31,z=hunter?.204:.257
  if(!hunter)tube(ink,[[0,0,.093],[0,.091,.185],[0,.18,.169],[0,.27,.188],[0,h,z]],t=>.074-.057*t+.026*t*t)
  oval(hunter?white:ink,0,h,z,.079,.106)
  tube(hunter?dark:0xc69c52,[[0,h-.005,z+.06],[0,h,z+.122],[0,h-.014,z+(hunter?.14:.20)],[0,h-.04,z+(hunter?.132:.20)]],t=>.031*(1-t)+.004)
  for(const f of [-1,1]){
   if(hunter)tube(dark,[[f*.045,h-.028,z-.126],[f*.076,h+.007,z],[f*.059,h+.012,z+.069]],.018)
   else oval(0xf19024,f*.049,h-.036,z+.044,.032,.057)
   oval(hunter?0xffd33a:0x31bcb4,f*.079,h+.012,z+.031,.012,.012)
   oval(0x100e0a,f*.088,h+.012,z+.033,.007,.007)
  }
 })
 const wings=[-1,1].map(f=>part((tube,oval,m)=>{
  // Bowed leading edge, pale underwing and long separated primary feathers.
  for(let j=0;j<20;j++){
   const t=j/19,x=.06+.59*t,tip=x+max(0,t-.62)*.64,y=.086*sin(t*PI),z=.126-.062*sin(t*PI*2)
   const c=hunter&&j<12?0xded3b7:j%2?dark:back
   tube(c,[[x*f,y,z],[(x+.025)*f,y-.016,z-.115],[tip*f,y-.034,z-.267-.051*sin(t*PI)]],v=>.025-.018*v**4)
   tube(j%3?back:dark,[[x*f,y+.013,z],[x*f,y+.014,z-.075],[(x+.06)*f,y+.006,z-.184]],v=>.023-.016*v**3)
  }
 }))
 const fish=hunter&&part((tube,oval,m)=>m.put('trout',0,-.25,0,PI/2,.84))
 return {root,head,wings,fish}
}
// A low pursuit dive and an approach over the water. The osprey
// brakes into a hover, then enters feet first and lifts into the wind.
const osprey=[[0,-16,12,-25],[3,-5,11,-6],[5,0,12,0],[8,.18,12.3,.36],[9,.2,10,1],[10.16,.05,.1,4],[10.35,0,.02,5],[11.1,0,1.68,8.4],[14,2,8,29],[18,25,17,42],[24,47,20,5],[30,18,15,-33],[34,-9,13,-35],[36,-16,12,-25]]
const dive=[[0,0,0,0],[1,0,.22,.82],[2.1,0,-1.82,4.9],[3,0,-2,8],[3.6,0,-2.3,8.9],[4.45,0,-3.45,10.4],[6,1,-3.7,13],[8,3,-2.12,14],[9.4,4,-2,13],[10.7,4,-1.43,10],[12.5,1,.25,2.8],[13.4,0,.12,.49],[14,0,0,0]]
function sample(keys,t){
 let i=1
 while(i<keys.length-1&&keys[i][0]<t)i++
 const a=keys[i-1],b=keys[i],prev=keys[i-2]||a,next=keys[i+1]||b
 const dt=b[0]-a[0],f=clamp((t-a[0])/dt)
 return [1,2,3].map(j=>a[j]+(b[j]-a[j])*ease(f)+f*(1-f)*dt*((1-f)*(b[j]-prev[j])/(b[0]-prev[0])-f*(next[j]-a[j])/(next[0]-a[0])))
}
export function birdPath(hunter,t,height=2.08){
 const keys=hunter?osprey:dive,u=hunter?t%36:t%47-33
 const [x,y,z]=sample(keys,u),[X,,Z]=sample(keys,u+.02)
 const fishing=!hunter&&u>1,low=fishing&&u<13
 const above=low?y+(2.08-height)*ease(u-1)*ease(13-u):y
 const fold=low?ease((u-1.5)*2)*ease((10.2-u)*2):0
 const pitch=hunter?-.88*ease(u-8)*ease((10.2-u)*3)+.32*ease((u-10)*2)*ease(14-u):-.94*ease((u-3)*2)*ease(5.2-u)
 const yaw=atan2(X-x,Z-z)*(hunter?1:1-ease((u-12.94)/1.05))
 const beat=hunter?.45+.46*ease(9-u)-.45*ease(u-8)*ease(11-u)+.5*ease(u-10)*ease(14-u):ease(u+.6)*ease(3-u)+ease(u-9)*ease(14-u)
 return {x,y:above,z,pitch,yaw,fold,beat,fish:hunter&&u>=10.35&&u<24}
}
// Nearby rocks only, on the dry side of the low water mark.
export function nest(chart,p){
 if(p.landX!=null){
  const d=district(chart,p),a=d.piers.find(l=>l.x&&l.y===l.end)||d.piers.find(l=>l.y===l.end)
  if(!a)return null
  const point=d.world(a.x+(a.w/2-.23)*Math.sign(a.x||-1),a.front-.26)
  return {...point,y:a.y+.79,yaw:-d.yaw,post:true}
 }
 for(let i=0;i<24;i++){
  const yaw=i*2.4,x=sin(yaw),z=cos(yaw)
  for(let s=30;s<p.r+350;s+=8){
   const u=p.x+x*s,v=p.z+z*s,h=chart.height(u,v)
   if(h<0||h>.75||!chart.water(u+x*6,v+z*6)||chart.height(u+x*12,v+z*12)>-1)continue
   return {x:u,y:h+.39,z:v,yaw}
  }
 }
 return null
}

export function fishingBirds(root,chart,g,palette){
 const sites=[...chart.ports,...places.filter(p=>p.kind==='isle'&&p.weight>=2)]
 const nests=new Map()
 let flock,near,next=0
 return (eye,t,night)=>{
  if(!flock&&night)return
  if(t>=next||t<next-1){
   next=t+.6;near=null
   const month=calendar(g.w).month
   if(!night&&month>=5&&month<=10)for(const p of sites){
    if(hypot(eye.x-p.x,eye.z-p.z)>(p.landX!=null?360:p.r+600))continue
    if(!nests.has(p))nests.set(p,nest(chart,p))
    const n=nests.get(p)
    if(n&&hypot(eye.x-n.x,eye.z-n.z)<185){near=n;break}
   }
  }
  if(!near||night){if(flock)flock.group.visible=false;return}
  if(!flock){
   const group=new T.Group(),rock=new Mason()
   rock.round('stone',0x7f7770,0,-.85,0,.83,.85,.26,7)
   rock.round('stone',0x605d5c,.52,-.7,.2,.59,.48,.27,6)
   flock={group,rock:rock.finish(palette),birds:[bird(palette,false),bird(palette,true)]}
   group.add(flock.rock,...flock.birds.map(b=>b.root));root.add(group)
  }
  const {group,rock,birds}=flock
  group.visible=true;group.position.set(near.x,near.y,near.z);group.rotation.y=near.yaw
  rock.visible=!near.post
  for(let i=0;i<2;i++){
   const b=birds[i],s=birdPath(i,t,near.y+.225),h=!!i
   b.root.name=h?'Osprey':'Cormorant'
   b.root.position.set(s.x,(h?-near.y:.225)+s.y,s.z+(h?19:0))
   b.root.rotation.set(-s.pitch,s.yaw,h?.17*sin(t*.52):0,'YXZ')
   b.head.rotation.set((h?.51:.12)+.14*sin(t*1.9),.25*sin(t*1.3),0)
   if(h)b.fish.visible=s.fish
   for(let j=0;j<2;j++){
    const flap=s.beat*(.72*sin(t*14)+.13)
    b.wings[j].rotation.set(h?0:.65*(1-s.beat),(2*j-1)*s.fold*1.5,(2*j-1)*(flap+.08+.06*sin(t*1.1+j)),'YZX')
   }
   if(b.last!=null&&t>b.last&&t-b.last<.4){
    const at=b.root.getWorldPosition(b.pos??=new T.Vector3())
    const passed=u=>t%(h?36:47)>=u&&t%(h?36:47)<u+t-b.last
    if(passed(h?10.16:36.65)||!h&&passed(41)){
     g.ripple?.(at.x,at.z,h?1.6:.74);g.sound?.near('splash',at,eye,.47)
    }
    if(passed(h?10.8:33.4))g.sound?.near('wings',at,eye,.62)
   }
   b.last=t
  }
 }
}
