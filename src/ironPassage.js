import {atRaid,hillAt,raidEffects} from './shantyRaid.js'
import {ironMooring,narrows} from '../shared/watchPlaces.js'
import {Vector3} from 'three'
import {vessel} from '../shared/navy.js'
import {buildShip} from './shipwright.js'
import {sawRaid} from '../shared/corkLine.js'

// The traveller may sail on for days without looking up. The first clear
// dusk that they look across open ground gives them a chance to see her.
// Once under way the course is fixed in world space, even from a fast boat.
export function ironPassage(g,u,send){
 const aim=new Vector3(),eye=new Vector3()
 let raid,moored=false,ship,model,ready=false,course,seen=false,since=0
 function drop(){
  raid?.dispose();raid=null
  model?.dispose();ship=model=course=null;ready=false
 }
 function clear(chart,p,x,y,z){
  for(let i=1;i<=24;i++){
   const k=i/24
   if(chart.height(p.x+k*(x-p.x),p.z+k*(z-p.z))>p.y+k*(y-p.y))return false
  }
  return true
 }
 function start(camera,chart){
  const p=camera.position
  camera.getWorldDirection(aim)
  if(Math.abs(aim.y)>.42||p.y>65)return
  const side=aim.z>0?1:-1,dx=aim.x*280,dz=side*Math.max(185,Math.abs(aim.z)*295)
  const x=p.x+dx-85,y=Math.max(p.y+61,77),z=p.z+dz
  if(aim.x<-.5||!clear(chart,p,x+85,y,z))return
  // Run in from beyond the western edge of the view, including the bow.
  // Start the winch only after the chain is clear of the tree line.
  for(let age=0;age>=-76;age-=2){
   eye.set(x+9*age+90,y+35,z).project(camera)
   if(eye.z<0||eye.z>1||Math.abs(eye.x)>1.12){
    course={x,y,z,age}
    return
   }
  }
 }
 return (dt,camera,chart,indoors)=>{
  const book=g.p?.jobs,here=camera.position
  const attack=atRaid(g),fishing=attack||g.w.shanty?.phase==='before'&&book?.open?.['shanty.watch']
  if(raid&&!fishing)drop()
  const tied=(book?.open?.['night.door']||book?.open?.['night.watch'])&&Math.hypot(here.x-narrows.x,here.z-narrows.z)<810
  if(moored&&!tied){drop();moored=false}
  if(!fishing&&!tied&&!course&&(seen||g.p?.sawIron||!sawRaid(g.p))){if(model)drop();return}
  const y=u.sunDir.value.y,late=(g.w.time+110)%2400>900
  if(!fishing&&!tied&&!course&&(!late||y>.29||y<-.095)){if(model)drop();return}
  if(!model){
   ship=Object.assign(vessel(-191,{id:'west',x:0,z:0},'packet'),{name:'The Iron Hill',siege:true,active:true,anchor:false,speed:9,crew:0,yaw:Math.PI/2})
   model=buildShip(ship,false,null,()=>{ready=true})
   g.scene.add(model.root)
  }
  if(fishing)raid??=raidEffects(g,u)
  if(attack){
   const t=g.w.time-g.w.shanty.at
   raid.update(t)
   if(!ready)return
   Object.assign(ship,hillAt(t))
   model.root.scale.setScalar(2.65)
   model.update(ship,g.clock,dt,g.seaWave,null,false,g.day,g.w.time)
   model.root.visible=t>=11&&t<52
   return
  }
  if(fishing){model.root.visible=false;return}
  if(!ready)return
  if(tied){
   moored=true
   Object.assign(ship,ironMooring,{speed:0,yaw:0,lift:28+.49*Math.sin(g.clock*.83),passageTime:6})
   model.root.scale.setScalar(2.65)
   model.update(ship,g.clock,dt,g.seaWave,null,false,g.day,g.w.time)
   return
  }
  const open=!g.opening?.active&&!g.p.soar&&!indoors&&!g.navPaused&&!g.swimmer?.submerged&&['play','nav'].includes(g.mode)&&u.storm.value<.26&&!(g.fog?.inside>.23)
  if(!course&&y<.116&&open)start(camera,chart)
  if(!course)return
  const t=course.age+=dt
  ship.passageTime=t
  ship.x=course.x+9*t+Math.max(0,t-15)**2*.41
  ship.z=course.z
  ship.lift=course.y+(t<0?-.54:1.25)*t
  model.root.scale.setScalar(2.65)
  model.update(ship,g.clock,dt,g.seaWave,null,false,g.day,g.w.time)
  eye.set(ship.x,ship.lift+28,ship.z).project(camera)
  if(!seen&&open&&Math.abs(eye.x)<.87&&Math.abs(eye.y)<.84&&eye.z>0&&eye.z<1&&
     clear(chart,camera.position,ship.x,ship.lift+28,ship.z)){
   since+=dt
   if(since>1.6){seen=true;send('sky',{id:'iron'})}
  }else since=0
  if(t>90||t>23&&Math.abs(eye.x)>1.5||camera.position.distanceTo(model.root.position)>1600){drop();since=0}
 }
}
