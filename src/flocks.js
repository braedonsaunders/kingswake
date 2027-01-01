import * as T from 'three'
import {makeBeast} from './beasts.js'
import {iceHeight} from '../shared/ice.js'

const {exp,hypot,atan2,sin,cos,min,max}=Math
const straps=[0x814627,0x893327,0x2d5349].map(color=>new T.MeshStandardMaterial({color,roughness:.84}))
const bronze=new T.MeshStandardMaterial({color:0xd5983d,metalness:.68,roughness:.46})
const bell=new T.LatheGeometry([[.006,.006],[.023,0],[.029,-.01],[.035,-.049],[.045,-.063],[.045,-.069],[.038,-.068],[.025,-.016],[0,-.01]].map(([x,y])=>new T.Vector2(x,y)),12)
const collar=new T.TorusGeometry(.184,.014,6,23)
const clapper=new T.SphereGeometry(.011,7,5)
function ewe(h){
 const body=makeBeast(h.kind,{scale:.935+h.coat*.13,seed:h.coat})
 const leather=new T.Mesh(collar,straps[h.id%straps.length]),tongue=new T.Mesh(clapper,bronze)
 const chime=new T.Mesh(bell,bronze)
 leather.rotation.x=-.55
 leather.position.set(0,.046,-.086)
 chime.position.set(0,-.112,.08)
 tongue.position.y=-.071;chime.add(tongue);leather.add(chime)
 body.bones.neck.add(leather)
 body.group.name='Sheep · '+h.id
 body.group.position.set(h.x,h.y,h.z);body.group.rotation.y=-h.yaw
 return {body,leather,chime,beat:0}
}
export function movingAnimals(group,d,dt,slope=0){
 const r=hypot(group.position.x-d.x,group.position.z-d.z)>5?1:1-exp(-dt*15)
 const a=-d.yaw-group.rotation.y
 group.rotation.order='YXZ'
 group.rotation.y+=atan2(sin(a),cos(a))*r
 group.rotation.x+=(slope-group.rotation.x)*r
 for(const k of ['x','y','z'])group.position[k]+=(d[k]-group.position[k])*r
}
export function makeFlocks(g){
 const drawn=new Map()
 let call=0,chink=0
 return dt=>{
  const q=g.walker,live=new Set(),t=g.w.time
  if(q&&g.scenery)for(const p of g.players){
   if(!p.flock)continue
   for(const h of p.flock.heads){
    const far=hypot(h.x-q.x,h.z-q.z)
    if(far>120)continue
    live.add(h.id)
    let o=drawn.get(h.id)
    if(!o){o=ewe(h);drawn.set(h.id,o)}
    const {body,leather,chime}=o
    if(body.group.parent!==g.scenery)g.scenery.add(body.group)
    const moving=h.v>.16,alert=h.balk>t
    if(h.y<=iceHeight+.02||far>36)o.slope=0
    else if(o.at!==t){
     const u=.44*sin(h.yaw),v=.44*cos(h.yaw)
     const rise=g.shore.height(h.x+u,h.z-v)-g.shore.height(h.x-u,h.z+v)
     o.slope=max(-.35,min(.35,atan2(rise,.88)));o.at=t
    }
    movingAnimals(body.group,h,dt,o.slope)
    body.update(t+h.coat*8,dt,h.v,{alert:+alert,up:+alert,look:sin(t*.73+h.id)*.46,
      graze:!moving&&!alert&&h.y>.18&&sin(t*.53+h.id)>.12?1:0},far)
    leather.visible=body.mesh.visible&&far<26
    o.beat+=dt*(3.4+2*h.v)
    chime.rotation.x=.5+min(.69,h.v*.22)*sin(o.beat)
    if(far<22&&moving&&t>chink&&cos(o.beat)>.92){
     g.sound?.emit('bell',{at:h,v:.14});chink=t+1.4+h.coat
    }
    if(far<18&&t>call){
     g.sound?.emit('baa',{at:h,v:.42});call=t+7+h.coat*5
    }
   }
  }
  for(const [id,o] of drawn)if(!live.has(id)){
   o.body.group.removeFromParent();o.body.dispose();drawn.delete(id)
  }
 }
}
