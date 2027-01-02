import {stallScale} from '../shared/pens.js'
import {penBirds} from './penBirds.js'
import {stockAsleep} from './stockSound.js'
import {shop} from './carriages.js'
import * as T from 'three'
import {makeBeast} from './beasts.js'
import {iceHeight} from '../shared/ice.js'

const {exp,hypot,atan2,sin,cos,min,max}=Math
const straps=[0x814627,0x893327,0x2d5349].map(color=>new T.MeshStandardMaterial({color,roughness:.84}))
const bronze=new T.MeshStandardMaterial({color:0xd5983d,metalness:.68,roughness:.46})
const bell=new T.LatheGeometry([[.006,.006],[.023,0],[.029,-.01],[.035,-.049],[.045,-.063],[.045,-.069],[.038,-.068],[.025,-.016],[0,-.01]].map(([x,y])=>new T.Vector2(x,y)),12)
const collar=new T.TorusGeometry(.184,.014,6,23)
const clapper=new T.SphereGeometry(.011,7,5)
function travellingStock(h,birds){
 const scale=.935+h.coat*.13
 const body=birds?birds.add(h.coat,scale):makeBeast(h.kind,{scale,seed:h.coat})
 body.group.name=h.kind+' · '+h.id
 body.group.position.set(h.x,h.y,h.z);body.group.rotation.y=-h.yaw
 if(h.kind!=='sheep')return {body}
 const leather=new T.Mesh(collar,straps[h.id%straps.length]),tongue=new T.Mesh(clapper,bronze)
 const chime=new T.Mesh(bell,bronze)
 leather.isGoods=tongue.isGoods=chime.isGoods=true
 leather.rotation.x=-.55
 leather.position.set(0,.046,-.086)
 chime.position.set(0,-.112,.08)
 tongue.position.y=-.071;chime.add(tongue);leather.add(chime)
 body.bones.neck.add(leather)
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
 const drawn=new Map(),runs=new Map()
 return (dt,night)=>{
  const q=g.walker,live=new Set(),t=g.w.time
  for(const run of runs.values())run.n=0
  if(q&&g.scenery)for(const p of g.players){
   if(!p.flock)continue
   for(const h of p.flock.heads){
    const far=hypot(h.x-q.x,h.z-q.z)
    if(far>120)continue
    live.add(h.id)
    let run
    if(h.kind==='hen'){
     run=runs.get(p.id)
     if(!run){
      run={birds:penBirds(g.scenery,'hen'),n:0}
      runs.set(p.id,run)
     }
    }
    let o=drawn.get(h.id)
    if(!o){o=travellingStock(h,run?.birds);drawn.set(h.id,o)}
    const {body,leather,chime}=o
    if(body.group.parent!==g.scenery)g.scenery.add(body.group)
    const moving=h.v>.16,alert=h.balk>t
    if(h.y<=iceHeight+.02||far>36)o.slope=0
    else if(o.x!==h.x||o.z!==h.z||o.yaw!==h.yaw||o.version!==g.shore.version){
     const u=.44*sin(h.yaw),v=.44*cos(h.yaw)
     const rise=g.shore.height(h.x+u,h.z-v)-g.shore.height(h.x-u,h.z+v)
     o.slope=max(-.35,min(.35,atan2(rise,.88)));o.x=h.x;o.z=h.z;o.yaw=h.yaw;o.version=g.shore.version
    }
    movingAnimals(body.group,h,dt,o.slope)
    const resting=stockAsleep(p,h,t,night)
    body.update(t+h.coat*8,dt,h.v,{alert:+alert,up:+alert,sit:+resting,sleep:+resting,look:resting?0:sin(t*.73+h.id)*.46,
      graze:!resting&&!moving&&!alert&&h.y>.18&&sin(t*.53+h.id)>.12?1:0},far,run&&run.n++)
    if(!leather)continue
    leather.visible=body.mesh.visible&&far<26
    o.beat+=dt*(3.4+2*h.v)
    chime.rotation.x=.5+min(.69,h.v*.22)*sin(o.beat)
   }
  }
  for(const [id,run] of runs){
   if(run.n)run.birds.show(run.n)
   else {run.birds.dispose();runs.delete(id)}
  }
  for(const [id,o] of drawn)if(!live.has(id)){
   o.body.group.removeFromParent();o.body.dispose();drawn.delete(id)
  }
 }
}

// The ship supplies the frame, including pitch and roll. The body and gait
// are exactly those seen on the quay. Only the bedding and rails are built.
export function deckStalls(root){
 let frame,animals,key,birds,scale
 function clear(){
  if(!frame)return
  for(const {body} of animals){body.group.removeFromParent();body.dispose()}
  birds?.dispose();birds=null
  frame.traverse(o=>o.geometry?.dispose())
  frame.removeFromParent();frame=key=null
 }
 return (ship,far,t,dt)=>{
  const f=ship.stalls
  if(!f)return clear()
  if(far>100){if(frame)frame.visible=false;return}
  if(key!==f.heads[0].id){
   clear()
   frame=new T.Group();frame.name='Deck stalls';root.add(frame)
   key=f.heads[0].id
   const rails=new T.Group(),kind=f.heads[0].kind
   scale=stallScale(kind)
   rails.scale.setScalar(scale);frame.add(rails)
   const {box,rod,finish}=shop(rails)
   if(kind==='hen')birds=penBirds(frame,kind)
   animals=f.heads.map(h=>{const o=travellingStock(h,birds);frame.add(o.body.group);return o})
   for(const place of f.places){
    const x=place.x/scale,y=place.y/scale,z=place.z/scale
    const wood=0x805335
    for(let j=0;j<6;j++)box(j%2?0xb58846:0xbfa065,x,y+.038,z-.6+j*.24,.81,.064,.231)
    for(const side of [-1,1]){
     const u=x+side*.423
     for(const k of [-1,1]){
      box(wood,u,y+.37,z+k*.7,.078,.74,.078)
      box(0x302d2c,u,y+.661,z+k*.7,.086,.065,.086)
     }
     for(const k of [.32,.58])box(0xa67749,u,y+k,z,.053,.085,1.42)
     rod(0xc5a369,[u,y+.26,z-.65],[u,y+.57,z+.65],.013)
    }
    box(wood,x,y+.43,z-.69,.82,.125,.054)
    box(0x59391e,x,y+.27,z-.674,.72,.16,.155)
    box(0xc5a05d,x,y+.36,z-.674,.66,.048,.113)
   }
   finish()
  }
  frame.visible=true
  f.heads.forEach((h,i)=>{
   const {body,chime,leather}=animals[i],moving=h.v>.05
   movingAnimals(body.group,{...h,y:h.y+(moving ? .024 : .074*scale)},dt)
   const braced=min(1,Math.abs(root.rotation.z)*4)
   body.group.rotation.z=-.32*root.rotation.z
   body.update(t+h.coat*5,dt,h.v,{alert:braced,graze:!moving&&!f.moving ? .44+.4*sin(t*.71+i):0,look:.24*sin(t+i)},far,i)
   if(!leather)return
   chime.rotation.x=.51+sin(t*(moving?7:2)+i)*(moving ? .48 : .12)
   leather.visible=body.mesh.visible&&far<29
  })
  birds?.show(f.heads.length)
 }
}
