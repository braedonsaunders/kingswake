import {newGround} from './newGround.js'
import {frozenFields} from '../shared/season.js'
import {ration,wellFed,sheltered} from '../shared/winterStock.js'
import {henRun} from '../shared/campHens.js'
import {leanTo} from './campHens.js'
import {stationHand} from './stationHand.js'
import {keeperAt} from '../shared/yardKeepers.js'
import * as T from 'three'
import {breeds,isPen,gate} from '../shared/pens.js'
import {partOf} from '../shared/holds.js'
import {keeperOf} from '../shared/yardTalk.js'
import {yardsNear,counter} from '../shared/livestock.js'
import {seeded} from '../shared/rules.js'
import {createYardHerd,stepYardHerd,holdingFeed} from '../shared/yardHerd.js'
import {outfit} from './wardrobe.js'
import {leeWall,workModel} from './holdWorks.js'
import {penBirds} from './penBirds.js'
import {piece,stock} from './props.js'
import {makeBeast} from './beasts.js'

const {sin,cos,hypot,min,max,abs,PI,atan2}=Math
const numbers={pigsty:6,byre:3,sheepfold:5,henHouse:8,horse:1,goose:5,goat:4}
const call={byre:'moo',sheepfold:'baa',henHouse:'cluck',pigsty:'pig',goat:'goat',horse:'horse',goose:'goose'}
const turn=a=>atan2(sin(a),cos(a))
function notice(person){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=160
 const ink=canvas.getContext('2d')
 ink.fillStyle='#38221a';ink.fillRect(0,0,512,160)
 ink.strokeStyle=ink.fillStyle='#ffe2a3';ink.lineWidth=4;ink.strokeRect(10,10,492,140)
 ink.textAlign='center';ink.font='bold 52px Georgia'
 ink.fillText(person.name,256,68,475);ink.font='46px Georgia'
 ink.fillText('Back at 6 am',256,126)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.BoxGeometry(1.44,.45,.055),new T.MeshBasicMaterial({map}))
 sign.position.set(1.65,1,4.96)
 return sign
}
function yard(scene,chart,g,throng,b){
 const site=typeof b.id==='string',root=new T.Group(),a=b.a??b.r*PI/2,c=cos(a),s=sin(a),kind=b.kind
 const X=(x,z)=>b.x+c*x+s*z,Z=(x,z)=>b.z-s*x+c*z
 const ground=b.platform!==undefined?()=>0:(x,z)=>chart.height(X(x,z),Z(x,z))-b.y
 const GN=9,gridH=new Float32Array(GN*GN)
 let gridVer=-1
 function bakeGround(ver){
  gridVer=ver
  const {minX,maxX,minZ,maxZ}=herd.layout
  for(let j=0;j<GN;j++){
   const gz=minZ+(maxZ-minZ)*j/(GN-1)
   for(let i=0;i<GN;i++)gridH[j*GN+i]=ground(minX+(maxX-minX)*i/(GN-1),gz)
  }
 }
 function fastGround(x,z){
  if(b.platform!==undefined)return 0
  const {minX,maxX,minZ,maxZ}=herd.layout
  const u=max(0,min(1,(x-minX)/(maxX-minX)))*(GN-1),v=max(0,min(1,(z-minZ)/(maxZ-minZ)))*(GN-1)
  const i0=min(GN-2,u|0),j0=min(GN-2,v|0),fu=u-i0,fv=v-j0,o=j0*GN+i0
  return (gridH[o]*(1-fu)+gridH[o+1]*fu)*(1-fv)+(gridH[o+GN]*(1-fu)+gridH[o+GN+1]*fu)*fv
 }
 root.name='Livestock · '+b.id;root.position.set(b.x,b.y,b.z);root.rotation.y=a;root.updateMatrix();root.matrixAutoUpdate=false;scene.add(root);root.updateWorldMatrix(true,false)
 let fixtures,goods,keeper,voice=4,anim=0,scratch=0
 const roost=b.roost&&leanTo(root,ground)
 const birds=!b.run&&(kind==='henHouse'||kind==='goose')&&penBirds(root,kind==='henHouse'?'hen':'goose',36)
 const animals=[],seedBase=Math.round(b.x*15+b.z*37),rnd=seeded(seedBase)
 const herd=createYardHerd(kind,0,seedBase,b.yard)
 if(site&&!b.run){
  const model=workModel({...b,id:Math.floor(rnd()*8901)},ground)
  fixtures=model.root;goods=stock(model.goods);root.add(fixtures,goods)
  fixtures.updateWorldMatrix(true,true);fixtures.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false})
  goods.updateWorldMatrix(true,false);goods.matrixAutoUpdate=false;goods.matrixWorldAutoUpdate=false
 }
 let frame=0,keeperFeed=null
 const remove=()=>{const q=animals.pop();q.body.dispose();q.body.group.removeFromParent()}
 function populate(n,young){
  herd.sync(n)
  while(animals.length>n)remove()
  while(animals.length<n){
   const i=animals.length,as=kind==='byre'&&site&&i===1?'ox':breeds[kind]?.one||kind
   const seed=herd.animals[i].seed
   const scale=.96+.08*seed,body=birds?birds.add(seed,scale):makeBeast(as,{scale,seed})
   root.add(body.group)
   animals.push({body,seed,size:body.group.scale.x,gx:1e9,gz:1e9,y:0,slope:0,version:-1,wait:0})
  }
  for(let i=0;i<n;i++){
   const q=animals[i],baby=young&&i===n-1||site&&kind==='pigsty'&&i>=2
   q.body.group.scale.setScalar(q.size*(baby?.51:1))
   q.body.bones?.head.scale.setScalar(baby?1.23:1)
  }
 }
 const seller=site&&isPen(b)&&keeperOf(b),spot=seller&&counter(b)
 let heading=a,sign
 const localFeed={x:0,z:0},watch={x:0,z:0},want={sit:0,graze:0,look:0,up:0,sleep:0},stepOpts={feeder:null,watch:null,night:false}
 function visit(t,d,dt){
  keeperFeed=null
  const pose=site&&keeperAt(b,g.w.time)
  if(seller){
   const open=!!pose
   if(sign)sign.visible=!open
   if(!open||d>78){
    keeper?.hide()
    if(!open&&d<32&&!sign){
     sign=notice(seller);sign.position.y+=ground(1.65,4.96);root.add(sign);sign.updateWorldMatrix(true,false);sign.matrixAutoUpdate=false;sign.matrixWorldAutoUpdate=false
    }
    return
   }
   if(!keeper){
    const as=pose.as
    const draw=seeded(Math.round(b.x*101+b.z*331))
    keeper=stationHand(throng,{as,look:outfit(as,draw),size:.94+draw()*.1},pose.key)
   }
   const {x,z}=spot,q=g.walker,near=q&&hypot(q.x-x,q.z-z)<4.6
   const goal=near?atan2(x-q.x,z-q.z):a
   heading+=turn(goal-heading)*(1-Math.exp(-7*dt))
   keeper.put(x,b.y+ground(1.65,5.8),z,heading,near?'hear':t%14<11?'tend':'idle',t,null)
   return
  }
  if(!site)return
  if(!pose||d>78){keeper?.hide();return}
  keeper??=stationHand(throng,{as:'docker',look:outfit('docker',rnd),size:.98},pose.key)
  const {x,z,u,v,go,angle,clip}=pose
  keeper.put(x,ground(u,v)+b.y,z,angle,clip,g.w.time,go?'bucket':null)
  if(go)keeperFeed={x:u,z:v}
 }
 // Find the closest person holding feed within 16 m and transform into yard-local coordinates.
 function findFeeder(){
  let best=16,fx=0,fz=0,found=false
  const check=(wx,wz)=>{
   const dx=wx-b.x,dz=wz-b.z,dist=hypot(dx,dz)
   if(dist<best){best=dist;fx=c*dx-s*dz;fz=s*dx+c*dz;found=true}
  }
  if(g.walker&&holdingFeed(g.p))check(g.walker.x,g.walker.z)
  const players=g.w?.players
  if(players)for(let i=0;i<players.length;i++){
   const o=players[i]
   if(o&&o!==g.p&&o.travel&&holdingFeed(o))check(o.travel.x,o.travel.z)
  }
  if(!found&&keeperFeed){fx=keeperFeed.x;fz=keeperFeed.z;found=true}
  if(!found)return null
  localFeed.x=fx;localFeed.z=fz
  return localFeed
 }
 let wall,rack,rations=0
 function winterYard(pen){
  if(pen.lee&&!wall){
   wall=leeWall(ground);root.add(wall);wall.updateWorldMatrix(true,true)
  }
  const amount=Math.ceil((pen.rack||0)/40)
  if(amount===rations)return
  rations=amount
  if(rack){rack.release();rack.removeFromParent();rack=null}
  if(!amount)return
  const y=ground(3.67,4.06)+.39
  const bundles=[]
  for(let i=0;i<amount;i++)bundles.push(piece(ration[kind].hay?'hay':'grain',3.67+(i-1)*.68,y,4.06,.12*i,.72))
  rack=stock(bundles);root.add(rack);rack.updateWorldMatrix(true,true)
 }
 function update(dt,t,eye,d,pen){
  const state=pen.herd
  if(!site&&!roost)winterYard(pen)
  const n=b.run?0:site?numbers[kind]:state?.n||0,young=state?.young&&t-state.young<2400
  if(!root.visible)root.visible=true
  if(n!==animals.length||young!==root.userData.young){populate(n,young);root.userData.young=young}
  anim+=dt
  if(d>34&&anim<(d>65?.22:.083)){root.matrixWorldAutoUpdate=false;return}
  root.matrixWorldAutoUpdate=n>0&&!birds
  dt=anim;anim=0
  frame++;visit(t,d,dt)
  const ver=chart.version
  if(gridVer!==ver&&b.platform===undefined)bakeGround(ver)
  const night=partOf(g.w?.time??t)==='night'
  if(n&&d<56&&(!night||kind==='henHouse'&&t%2400<180)&&(voice-=dt)<0){
   voice=11+12*rnd()
   const h=herd.animals[Math.floor(t/12)%n],hen=kind==='henHouse'
   const at=hen||kind==='sheepfold'?{x:X(h.x,h.z),z:Z(h.x,h.z),y:b.y+fastGround(h.x,h.z)+(hen?.31:.78)}:gate(b,0)
   g.sound?.near(hen&&t%2400<180&&!roost?'cockcrow':call[kind],at,eye,hen||kind==='sheepfold'?.58:1)
  }
  const toward=g.walker||eye
  if(toward){
   const dx=toward.x-b.x,dz=toward.z-b.z
   watch.x=c*dx-s*dz;watch.z=s*dx+c*dz
   stepOpts.watch=watch
  }else stepOpts.watch=null
  stepOpts.night=night
  const seed=roost?.update(state,g.w.time)
  stepOpts.feeder=night?null:seed||findFeeder()
  const cold=!site&&!roost&&frozenFields(g.w)
  stepOpts.chilly=cold&&(!wellFed(pen,g.w.time)||!sheltered(pen))
  stepOpts.shelter=cold&&!stepOpts.feeder
  stepOpts.peck=!!seed
  stepYardHerd(herd,dt,t,stepOpts)
  if((kind==='henHouse'||kind==='sheepfold')&&!night&&d<14&&t>scratch){
   const hen=kind==='henHouse',h=herd.animals.find(h=>hen&&h.graze>.4||h.speed>.32)
   if(h){
    const peck=hen&&h.graze>.4
    const at={x:X(h.x,h.z),y:b.y+fastGround(h.x,h.z)+.07,z:Z(h.x,h.z)}
    if(hen)g.sound?.emit(peck?'knock':'step-grass',{at,r:11,v:peck?.14:.43,rate:peck?2.12:1.58})
    else g.sound?.emit('hoof',{at,r:14,v:.21,rate:1.35})
    scratch=t+(peck?1.42:.87)+h.seed
   }
  }

  for(let i=0;i<n;i++){
   const animal=animals[i],h=herd.animals[i]
   if(animal.version===ver&&d>14&&d<=34&&!animal.wait&&((i+frame)&1)){
    animal.wait=dt;continue
   }
   const step=dt+animal.wait;animal.wait=0
   const {body}=animal,G=body.group,x=h.x,z=h.z,yaw=h.yaw
   if(animal.version!==ver||hypot(x-animal.gx,z-animal.gz)>.12){
    animal.y=fastGround(x,z);animal.gx=x;animal.gz=z;animal.version=ver
    const fx=sin(yaw)*.47,fz=-cos(yaw)*.47
    animal.slope=atan2(fastGround(x+fx,z+fz)-fastGround(x-fx,z-fz),.94)
   }
   G.position.set(x,animal.y,z);G.rotation.set(animal.slope,-yaw,0,'YXZ')
   want.sit=h.sit;want.graze=h.graze;want.look=h.look;want.up=h.up;want.sleep=h.sleep
   body.update(t+i,step,h.speed,want,d,i)
  }
  if(birds)birds.show(n)
 }
 return {root,animals,herd,update,hide(){root.matrixWorldAutoUpdate=false;if(birds)birds.show(0);keeper?.hide();for(const q of animals)q.body.group.visible=false},show(){for(const q of animals)q.body.group.visible=true},
  dispose(){rack?.release();wall?.traverse(o=>o.geometry?.dispose());roost?.dispose();if(birds)birds.dispose();while(animals.length)remove();keeper?.leave();sign?.geometry.dispose();sign?.material.map.dispose();sign?.material.dispose();goods?.release();fixtures?.traverse(o=>o.geometry?.dispose());root.removeFromParent()}}
}
export function makeLivestock(scene,chart,g,throng){
 const live=new Map()
 const came=newGround((chart.source||chart).country,160,700)
 let scan=-1,clock,queue=[],cursor=0
 function update(dt,camera){
  const v=g.w.province,q=camera.position,until=performance.now()+.4
  if(clock==null||abs(clock-g.w.time)>.65)clock=g.w.time
  clock+=dt+(g.w.time-clock)*min(1,dt)
  const under=came()
  if(under)for(const [id,f] of live)if(f.b.platform===undefined&&under(f.b.x-28,f.b.z-28,56)){
   f.yard.dispose();live.delete(id);scan=-1
  }
  if(g.clock>scan){
   scan=g.clock+.45
   const next=new Map()
   for(const b of yardsNear(chart,q,195,true))next.set(b.id,b)
   for(const b of v.builds)if(b.done&&(b.roost||isPen(b))&&hypot(b.x-q.x,b.z-q.z)<146){
    next.set(b.id,b.roost?{...b,kind:'henHouse',herd:b.roost,yard:henRun}:b)
   }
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
   f.hidden=false;f.yard.update(min(f.elapsed,.25),clock,q,d,f.b);f.elapsed=0
   if(performance.now()>=until)break
  }
 }
 return {update,live}
}
