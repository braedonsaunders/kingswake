import * as T from 'three'
import {breeds,isPen,gate} from '../shared/pens.js'
import {yardsNear} from '../shared/livestock.js'
import {seeded} from '../shared/rules.js'
import {outfit} from './wardrobe.js'
import {workModel} from './holdWorks.js'
import {penBirds} from './penBirds.js'
import {stock} from './props.js'
import {makeBeast} from './beasts.js'

const {sin,cos,hypot,min,max,abs,PI,atan2}=Math
const numbers={pigsty:6,byre:3,sheepfold:5,henHouse:8,horse:1,goose:5,goat:4}
const call={byre:'moo',sheepfold:'baa',henHouse:'cluck',pigsty:'pig',goat:'goat',horse:'horse',goose:'goose'}
const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x)
const turn=a=>atan2(sin(a),cos(a))
function yard(scene,chart,g,throng,b){
 const site=typeof b.id==='string',root=new T.Group(),a=b.a??b.r*PI/2,c=cos(a),s=sin(a),kind=b.kind
 const X=(x,z)=>b.x+c*x+s*z,Z=(x,z)=>b.z-s*x+c*z
 const ground=b.platform!==undefined?()=>0:(x,z)=>chart.height(X(x,z),Z(x,z))-b.y
 root.name='Livestock · '+b.id;root.position.set(b.x,b.y,b.z);root.rotation.y=a;scene.add(root)
 let fixtures,goods,keeper,voice=4,anim=0
 const birds=(kind==='henHouse'||kind==='goose')&&penBirds(root,kind==='henHouse'?'hen':'goose')
 const animals=[],rnd=seeded(Math.round(b.x*15+b.z*37))
 if(site){
  const model=workModel({...b,id:Math.floor(rnd()*8901)},ground)
  fixtures=model.root;goods=stock(model.goods);root.add(fixtures,goods)
 }
 let frame=0
 const remove=()=>{const q=animals.pop();q.body.dispose();q.body.group.removeFromParent()}
 function populate(n,young){
  while(animals.length>n)remove()
  while(animals.length<n){
   const i=animals.length,as=kind==='byre'&&site&&i===1?'ox':breeds[kind]?.one||kind
   const seed=rnd()
   const scale=.96+.08*seed,body=birds?birds.add(seed,scale):makeBeast(as,{scale,seed})
   root.add(body.group)
   animals.push({body,seed,size:body.group.scale.x})
  }
  for(let i=0;i<n;i++){
   const q=animals[i],baby=young&&i===n-1||site&&kind==='pigsty'&&i>=2
   q.body.group.scale.setScalar(q.size*(baby?.51:1))
   q.body.bones?.head.scale.setScalar(baby?1.23:1)
  }
 }
 function visit(t,d){
  if(!site)return
  const local=(t%2400+2400)%2400
  const at=local-(local>900?1190:210)
  if(at<0||at>88||d>78){keeper?.hide();return}
  keeper??=throng.add({as:'docker',look:outfit('docker',rnd),size:.98})
  const x=-4.7+4.7*min(1,at/4,(88-at)/4),z=6.16,go=at<4||at>84
  if(g.walker&&hypot(X(x,z)-g.walker.x,Z(x,z)-g.walker.z)<.62){keeper.hide();return}
  keeper.put(X(x,z),ground(x,z)+b.y,Z(x,z),a+(go?at<4?-PI*.5:PI*.5:0),go?'pail':at%12<9?'tend':'idle',t,go?'bucket':null)
 }
 function update(dt,t,eye,d,state){
  const n=site?numbers[kind]:state?.n||0,young=state?.young&&t-state.young<2400
  if(!root.visible)root.visible=true
  if(n!==animals.length||young!==root.userData.young){populate(n,young);root.userData.young=young}
  anim+=dt
  if(d>34&&anim<(d>65?.22:.083))return
  dt=anim;anim=0
  frame++;visit(t,d)
  if(n&&d<56&&(voice-=dt)<0){
   voice=11+12*rnd()
   g.sound?.near(kind==='henHouse'&&t%2400<180?'cockcrow':call[kind],gate(b,0),eye)
  }
  // One short lane per animal. They walk out, browse, turn and walk back.
  // Adjacent lanes are staggered and keep muzzles clear of the rails.
  const big=kind==='horse'||kind==='byre',cols=kind==='henHouse'?4:big?2:3
  for(let i=0;i<n;i++){
   const animal=animals[i]
   if(animal.slope!=null&&d>14&&d<=34&&!animal.wait&&((i+frame)&1)){
    animal.wait=dt;continue
   }
   const step=dt+(animal.wait||0);animal.wait=0
   const {body,seed}=animal,G=body.group,j=i%cols,row=Math.floor(i/cols)
   const phase=(t+seed*49)%52,second=phase>=26,u=phase%26
   const span=big?1.87:1.59,travel=smooth(u/4)
   const x=(j-(cols-1)*.5)*(big?4.9:cols===3?3.42:2.47)+(second?1:-1)*span*(.5-travel)
   const z=(big?2.02:2.14)-row*(big?2.64:1.57)+.12*sin(seed*64)
   const yaw=(second?-1:1)*(PI*.5-PI*smooth((u-19)/6))+.12*sin(seed*93)
   const speed=u>=4?0:1.5*span*travelSlope(u/4)
   if(animal.x!==x||animal.version!==chart.version){
    animal.y=ground(x,z);animal.x=x;animal.version=chart.version;animal.slope=null
   }
   const y=animal.y,W=X(x,z),V=Z(x,z),toward=g.walker||eye
   const look=turn(atan2(toward.x-W,V-toward.z)-yaw+a)
   const aware=hypot(toward.x-W,toward.z-V)<6&&abs(look)<1.84
   const sit=(i+Math.floor((t+seed*49)/26))%3===0?smooth((u-6)/2)*smooth((19-u)/2):0
   const graze=aware?0:(1-sit)*smooth((u-4)/1.6)*smooth((19-u)/2)*(.86+.14*sin(t*1.52))
   if(animal.slope==null||u>19)animal.slope=atan2(ground(x+sin(yaw)*.47,z-cos(yaw)*.47)-ground(x-sin(yaw)*.47,z+cos(yaw)*.47),.94)
   const pitch=animal.slope
   G.position.set(x,y,z);G.rotation.set(pitch,-yaw,0,'YXZ')
   body.update(t+i,step,speed,{sit,graze,look:aware?max(-1,min(1,look)):0,up:aware?.24:0},d,i)
  }
  if(birds)birds.show(n)
 }
 return {root,animals,update,hide(){if(birds)birds.show(0);keeper?.hide();for(const q of animals)q.body.group.visible=false},show(){for(const q of animals)q.body.group.visible=true},
  dispose(){if(birds)birds.dispose();while(animals.length)remove();keeper?.leave();goods?.release();fixtures?.traverse(o=>o.geometry?.dispose());root.removeFromParent()}}
}
const travelSlope=x=>x*(1-x)
export function makeLivestock(scene,chart,g,throng){
 const live=new Map()
 let scan=-1,clock,queue=[],cursor=0
 function update(dt,camera){
  const v=g.w.province,q=camera.position,until=performance.now()+.4
  if(clock==null||abs(clock-g.w.time)>.65)clock=g.w.time
  clock+=dt+(g.w.time-clock)*min(1,dt)
  if(g.clock>scan){
   scan=g.clock+.45
   const next=new Map()
   for(const b of yardsNear(chart,q,195))next.set(b.id,b)
   for(const b of v.builds)if(b.done&&isPen(b)&&hypot(b.x-q.x,b.z-q.z)<146)next.set(b.id,b)
   for(const [id,f] of live)if(!next.has(id)){f.yard.dispose();live.delete(id)}
   for(const [id,b] of next){
    if(!live.has(id))live.set(id,{yard:yard(scene,chart,g,throng,b)})
    live.get(id).b=b
   }
   queue=Array.from(live.values())
  }
  // Give the closest animals a smooth gait even in a crowded town. If
  // a pose runs long the next yard goes first on the following frame.
  for(const f of queue)f.elapsed=(f.elapsed||0)+dt
  for(let i=0;i<queue.length;i++){
   const f=queue[cursor++%queue.length]
   const d=hypot(f.b.x-q.x,f.b.z-q.z)
   if(d>120){f.elapsed=0;if(!f.hidden)f.yard.hide();f.hidden=true;continue}
   if(f.hidden)f.yard.show()
   f.hidden=false;f.yard.update(min(f.elapsed,.25),clock,q,d,f.b.herd);f.elapsed=0
   if(performance.now()>=until)break
  }
 }
 return {update,live}
}
