import * as T from 'three'
import {brushAt,heading} from '../shared/rules.js'

// Fit the cutting guide to the local tangent, even on a wall or the
// ceiling of an excavated room. Grade shows the final target plane.
export function gauge(scene,t){
 const group=new T.Group()
 const ring=new T.Mesh(new T.RingGeometry(.984,1,72),new T.MeshBasicMaterial({color:0xf6d897,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide}))
 const ticks=new Float32Array(24*6)
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,k=i%6===0?.83:.93
  ticks.set([k*Math.sin(a),k*Math.cos(a),0,Math.sin(a),Math.cos(a),0],i*6)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(ticks,3))
 const arms=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffeac2,transparent:true,opacity:.75,depthWrite:false}))
 group.add(ring,arms)
 // From the ground to the height it is to have.
 const drop=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,1,0)]),new T.LineBasicMaterial({color:0x76ebe7,transparent:true,opacity:.7,depthTest:false}))
 drop.visible=false;scene.add(drop)
 const normal=new T.Vector3(),unit=new T.Vector3(0,0,1)
 scene.add(group)
 return game=>{
  const {p}=game
  group.visible=drop.visible=false
  if(game.clean||game.mode!=='play'||p.tool!=='shovel'&&p.tool!=='drill'||game.swim)return
  const brush=brushAt(game.stroke,game.width)
  const drill=p.tool==='drill'
  const hit=brush.level&&!drill?game.digAt:t.ray({x:p.x,y:p.y+1.4,z:p.z},heading(p.yaw,p.pitch),5.7)
  if(!hit)return
  const {x,y,z}=hit,d=.18
  normal.set(t.density(x+d,y,z)-t.density(x-d,y,z),t.density(x,y+d,z)-t.density(x,y-d,z),t.density(x,y,z+d)-t.density(x,y,z-d)).normalize()
  group.position.set(x,y,z)
  if(brush.level&&!drill){
   const at=game.gradeAt?.()??p.y
   normal.set(0,1,0);group.position.y=at
   if(Math.abs(at-y)>.06){drop.position.set(x,y,z);drop.scale.y=at-y;drop.visible=true}
  }
  group.position.addScaledVector(normal,.095)
  group.quaternion.setFromUnitVectors(unit,normal)
  group.scale.setScalar(drill?2.15:brush.r)
  ring.material.color.setHex(game.digBlocked?0xff6e56:brush.level&&!drill?0x76ebe7:0xffda8d)
  // A height below the ground is seen through it.
  ring.material.depthTest=arms.material.depthTest=!(brush.level&&!drill)
  group.visible=true
 }
}
