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
 const normal=new T.Vector3(),unit=new T.Vector3(0,0,1)
 scene.add(group)
 return game=>{
  const {p}=game
  group.visible=false
  if(game.clean||game.mode!=='play'||p.tool!=='shovel'&&p.tool!=='drill'||game.swim)return
  const brush=brushAt(game.stroke,game.width)
  const drill=p.tool==='drill',boat=p.boat&&(drill||game.stroke===2)
  const hit=t.ray({x:p.x,y:p.boat?1.18:p.y+1.4,z:p.z},heading(p.yaw,boat?0:p.pitch),5.7)
  if(!hit)return
  const {x,y,z}=hit,d=.18
  normal.set(t.density(x+d,y,z)-t.density(x-d,y,z),t.density(x,y+d,z)-t.density(x,y-d,z),t.density(x,y,z+d)-t.density(x,y,z-d)).normalize()
  group.position.set(x,boat?.35:y,z)
  if(brush.level&&!drill){
   normal.set(0,1,0);group.position.y=p.y
  }
  group.position.addScaledVector(normal,.095)
  group.quaternion.setFromUnitVectors(unit,normal)
  group.scale.setScalar(drill?2.15:brush.r)
  ring.material.color.setHex(brush.level&&!drill?0x76ebe7:0xffda8d)
  group.visible=true
 }
}
