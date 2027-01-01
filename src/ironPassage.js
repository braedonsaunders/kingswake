import {Vector3} from 'three'
import {vessel} from '../shared/navy.js'
import {buildShip} from './shipwright.js'
import {sawRaid} from '../shared/corkLine.js'

// The traveller may sail on for days without looking up. The first clear
// dusk that they look across open ground gives them a chance to see her.
// Once under way the course is fixed in world space, even from a fast boat.
export function ironPassage(g,u,send){
 const aim=new Vector3(),eye=new Vector3()
 let ship,model,ready=false,course,seen=false,since=0
 function drop(){
  model?.dispose();ship=model=course=null;ready=false
 }
 function start(camera,chart){
  const p=camera.position
  camera.getWorldDirection(aim)
  if(Math.abs(aim.y)>.42||p.y>65)return
  const side=aim.z>0?1:-1,dx=aim.x*280,dz=side*Math.max(185,Math.abs(aim.z)*295)
  if(aim.x<-.86)return
  for(let i=1;i<=24;i++){
   const k=i/24,h=chart.height(p.x+k*dx,p.z+k*dz)
   if(h>p.y+k*79)return
  }
  course={x:p.x+dx-85,y:Math.max(p.y+61,77),z:p.z+dz,age:0}
 }
 return (dt,camera,chart,indoors)=>{
  if(!course&&(seen||g.p?.sawIron||!sawRaid(g.p))){if(model)drop();return}
  const y=u.sunDir.value.y,late=(g.w.time+110)%2400>900
  if(!course&&(!late||y>.29||y<-.095)){if(model)drop();return}
  if(!model){
   ship=Object.assign(vessel(-191,{id:'west',x:0,z:0},'packet'),{name:'The Iron Hill',siege:true,active:true,anchor:false,speed:9,crew:0,yaw:Math.PI/2})
   model=buildShip(ship,false,null,()=>{ready=true})
   g.scene.add(model.root)
  }
  if(!ready)return
  const open=!indoors&&!g.navPaused&&!g.swimmer?.submerged&&['play','nav'].includes(g.mode)&&u.storm.value<.26&&!(g.fog?.inside>.23)
  if(!course&&y<.116&&open)start(camera,chart)
  if(!course)return
  const t=course.age+=dt
  ship.passageTime=t
  ship.x=course.x+9*t+Math.max(0,t-15)**2*.41
  ship.z=course.z
  ship.lift=course.y+1.25*t
  model.root.scale.setScalar(2.65)
  model.update(ship,g.clock,dt,g.seaWave,null,false,g.day,g.w.time)
  eye.set(ship.x,ship.lift+28,ship.z).project(camera)
  if(!seen&&open&&Math.abs(eye.x)<.87&&Math.abs(eye.y)<.84&&eye.z>0&&eye.z<1){
   since+=dt
   if(since>1.6){seen=true;send('sky',{id:'iron'})}
  }
  if(t>90||t>23&&Math.abs(eye.x)>1.5||camera.position.distanceTo(model.root.position)>1600){drop();since=0}
 }
}
