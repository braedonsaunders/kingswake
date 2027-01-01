import {angle,swing} from '../shared/swing.js'
import {stock} from './props.js'
import {mergeFires} from './flames.js'
import * as T from 'three'

// A house laid bay by bay is hundreds of small models, and a pier is no better.
// Whatever has stood untouched for a moment is laid together, 160 metres
// at a time, with one mesh for each material and one for the shadow of them all.
// A bay that is being worked on steps out of it and is drawn by itself again.
const size=160,near=140,rest=1500
const hidden=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,name:'Shadow of a house'})
const solid=m=>m.isMesh&&!m.isInstancedMesh&&!m.isBatchedMesh&&!m.isSkinnedMesh&&!Array.isArray(m.material)&&!m.userData.burning&&m.geometry?.attributes.color?.itemSize===3&&m.geometry.attributes.uv
export function panelField(scene){
 const cells=new Map(),home=new Map()
 let limit=Infinity
 function add(id,obj,now){
  const {x,z}=obj.position,i=Math.floor(x/size),j=Math.floor(z/size),key=i+','+j
  let c=cells.get(key)
  if(!c)cells.set(key,c={x:(i+.5)*size,z:(j+.5)*size,bays:new Map(),meshes:[],group:null,goods:null,fire:null,changed:0,added:0,dirty:false})
  obj.updateMatrixWorld(true)
  const parts=[],live=new T.Group(),pins=[],goods=[],fires=[],skip=new Set()
  obj.traverse(m=>{
   if(m.userData.hinge)pins.push(m)
   // Collect stock() prop groups so all static Goods in a cell batch into one BatchedMesh.
   if(m.name==='Goods'&&m.userData.goods&&!m.isGoods){
    goods.push({list:m.userData.goods,world:m.matrixWorld.clone()})
    m.traverse(q=>skip.add(q))
   }
   // Collect static hearth/lantern fires so all fires in a cell merge into one batch.
   if(m.userData.burning&&m.geometry?.attributes?.site&&m.geometry?.attributes?.habit){
    fires.push(m);skip.add(m)
   }
  })
  for(const pin of pins){
   const frame=new T.Group(),h=pin.userData.hinge
   frame.matrix.copy(pin.parent.matrixWorld);frame.matrixWorld.copy(frame.matrix)
   frame.matrixAutoUpdate=false;frame.matrixWorldAutoUpdate=false
   frame.add(pin);live.add(frame)
   const pp=[];let ok=true
   pin.traverse(m=>{if(m.isMesh){if(solid(m))pp.push(m);else ok=false}})
   const s=swing(h.part.open,h.part.motion),posed=s===1?1:0,yaw=pin.rotation.y
   if(ok&&pp.length){
    // Bake doors at their resting state (closed or open) so idle open doors cost no live draws.
    pin.rotation.y=h.base-h.side*angle*posed;pin.updateMatrix();pin.updateMatrixWorld(true)
    h.parts=pp.map(m=>({m,band:h.band,closed:m.matrixWorld.clone()}));h.rest=posed;h.live=true
   }
   pin.rotation.y=yaw;pin.updateMatrix();pin.updateMatrixWorld(true);h.yaw=yaw
   pin.traverse(m=>{m.matrixAutoUpdate=false})
  }
  obj.traverse(m=>{
   if(m===obj||!m.isMesh||skip.has(m))return
   if(!solid(m)){live.userData.any=true;return}
   let band=0;for(let p=m;p&&p!==obj;p=p.parent)if(p.userData.band!==undefined){band=p.userData.band;break}
   parts.push({m,band})
  })
  // Non-static meshes stay out of static batches, with frozen transforms.
  if(live.userData.any){
   const list=[];obj.traverse(m=>{if(m!==obj&&m.isMesh&&!skip.has(m)&&!solid(m)&&!list.some(q=>q.has(m)))list.push(new Set([m]))})
   for(const [m] of list){
    const at=m.matrixWorld.clone();m.removeFromParent();at.decompose(m.position,m.quaternion,m.scale)
    m.updateMatrix();m.matrixWorld.copy(at);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
    live.add(m)
   }
   live.name='House · live'
  }
  if(live.children.length){live.matrixAutoUpdate=false;live.matrixWorldAutoUpdate=false;live.updateMatrixWorld(true);scene.add(live)}
  c.bays.set(id,{obj,parts,pins,goods,fires,live:live.children.length?live:null,baked:false});home.set(id,c)
  scene.add(obj);c.dirty=true;c.added++;c.changed=now
 }
 // Take a bay out of the drawing without laying the rest again.
 function strike(c,id,back){
  for(const q of c.meshes){
   const list=q.spans.get(id);if(!list)continue
   const index=q.mesh.geometry.index
   for(const [start,count] of list){if(back)index.array.set(q.index.subarray(start,start+count),start);else index.array.fill(0,start,start+count);index.addUpdateRange(start,count)}
   index.needsUpdate=true
  }
  const fl=c.fire?.spans.get(id)
  if(fl){
   const s=c.fire.mesh.geometry.attributes.site,h=c.fire.mesh.geometry.attributes.habit
   for(const [start,count] of fl){
    const a=start*4,b=(start+count)*4
    if(back){s.array.set(c.fire.site.subarray(a,b),a);h.array.set(c.fire.habit.subarray(a,b),a)}
    else for(let k=a;k<b;k+=4){s.array[k+3]=0;h.array[k]=-1;h.array[k+3]=0}
   }
   s.needsUpdate=h.needsUpdate=true
  }
 }
 function remove(id,now){
  const c=home.get(id);if(!c)return
  const o=c.bays.get(id)
  if(o.baked){
   if(!o.out)strike(c,id)
   for(const pin of o.pins)if(pin.userData.hinge.parts&&!pin.userData.hinge.live)strike(c,pin)
  }
  for(const m of o.fires)if(m.userData.localGeometry)m.geometry.dispose()
  o.obj.removeFromParent();if(o.live){o.live.traverse(m=>{if(m.release&&m.name==='Goods'&&!m.isGoods)m.release();if(m.userData.localGeometry)m.geometry.dispose()});o.live.removeFromParent()}
  c.bays.delete(id);home.delete(id);c.dirty=true;c.changed=now
 }
 function clear(c){c.goods?.release?.();c.goods=null;c.fire?.mesh.geometry.dispose();c.fire=null;for(const q of c.meshes)q.mesh.geometry.dispose();c.group?.removeFromParent();c.meshes=[];c.group=null}
 function bake(c){
  const lots=new Map(),allGoods=[],allFires=[]
  const put=(m,band,id,closed)=>{if(!lots.has(m.material))lots.set(m.material,[]);lots.get(m.material).push({m,band,id,closed})}
  for(const [id,o] of c.bays){
   for(const {m,band} of o.parts)put(m,band,id,null)
   for(const pin of o.pins)for(const {m,band,closed} of pin.userData.hinge.parts||[])put(m,band,pin,closed)
   for(const {list,world} of o.goods)for(const p of list){
    const matrix=new T.Matrix4().multiplyMatrices(world,p.matrix)
    matrix.elements[12]-=c.x;matrix.elements[14]-=c.z
    allGoods.push({name:p.name,matrix,tint:p.tint})
   }
   for(const m of o.fires)allFires.push({m,id})
  }
  clear(c);c.dirty=false;c.added=0
  if(!c.bays.size){for(const [k,v] of cells)if(v===c)cells.delete(k);return}
  c.group=new T.Group();c.group.position.set(c.x,0,c.z);c.group.name='House cell'
  const cast=[]
  for(const [material,list] of lots){
   list.sort((a,b)=>a.band-b.band)
   const q=merge(list,c);q.fine=!!material.userData.fine
   q.mesh=new T.Mesh(q.geometry,material);q.mesh.receiveShadow=true;q.mesh.raycast=()=>{};q.mesh.name='House · '+(material.name||'')
   if(list.some(o=>o.m.castShadow)&&!q.fine)cast.push(...list.filter(o=>o.m.castShadow))
   c.meshes.push(q);c.group.add(q.mesh)
  }
  if(cast.length){
   cast.sort((a,b)=>a.band-b.band)
   const q=merge(cast,c,true),mesh=q.mesh=new T.Mesh(q.geometry,hidden);q.shade=true
   mesh.castShadow=true;mesh.raycast=()=>{};mesh.name='House · shade'
   // Sun and rain both draw the house with a depth material. Neither
   // pass uses Three's shadow callbacks. Keep the range empty between
   // draws so the shadow cache sees the same mesh on the next visit.
   mesh.geometry.setDrawRange(0,0)
   mesh.onBeforeRender=(r,s,c,g,m)=>g.setDrawRange(0,m.depthWrite&&!m.colorWrite?q.total:0)
   mesh.onAfterRender=()=>mesh.geometry.setDrawRange(0,0)
   c.meshes.push(q);c.group.add(mesh)
  }
  if(allGoods.length){c.goods=stock(allGoods);c.group.add(c.goods)}
  if(allFires.length){c.fire=mergeFires(allFires,c.x,c.z);if(c.fire)c.group.add(c.fire.mesh)}
  for(const [id,o] of c.bays){
   o.baked=true;const keep=id===out||o.held;o.out=!!keep
   if(keep){strike(c,id,false);if(!o.obj.parent)scene.add(o.obj)}else o.obj.removeFromParent()
   let anyLive=false
   for(const pin of o.pins){
    const h=pin.userData.hinge
    if(!h.parts){if(pin.visible)anyLive=true;continue}
    const open=swing(h.part.open,h.part.motion)!==h.rest
    h.live=open
    if(open)strike(c,pin,false)
    pin.visible=open&&h.band<=limit
    if(pin.visible)anyLive=true
   }
   if(o.live&&!o.live.userData.any)o.live.visible=anyLive
  }
  // Materials are laid at the same place for good.
  c.group.updateMatrixWorld(true)
  c.group.traverse(m=>{m.matrixAutoUpdate=false;if(m!==c.goods&&!m.isGoods)m.matrixWorldAutoUpdate=false})
  if(c.goods)c.goods.matrixWorldAutoUpdate=false
  scene.add(c.group)
  show(c)
 }
 function merge(list,c,bare){
  let verts=0,total=0
  for(const {m} of list){const g=m.geometry;verts+=g.attributes.position.count;total+=g.index?g.index.count:g.attributes.position.count}
  const hasWind=!bare&&list.some(o=>o.m.geometry.attributes.wind),hasWarm=!bare&&list.some(o=>o.m.geometry.attributes.warmth),hasSnow=!bare&&list.some(o=>o.m.geometry.attributes.snowCoord)
  const P=new Float32Array(verts*3),N=bare?null:new Int8Array(verts*4),U=bare?null:new Float32Array(verts*2),C=bare?null:new Uint16Array(verts*4),W=hasWind?new Float32Array(verts):null,H=hasWarm?new Float32Array(verts):null,S=hasSnow?new Float32Array(verts*2):null,I=new Uint32Array(total)
  const spans=new Map(),bands=[]
  let v=0,n=0
  for(const {m,band,id,closed} of list){
   const g=m.geometry,{position:p,normal,uv,color,wind,warmth,snowCoord:snow}=g.attributes,e=(closed||m.matrixWorld).elements,count=p.count,x0=e[12]-c.x,z0=e[14]-c.z
   for(let i=0;i<count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(v+i)*3
    P[k]=e[0]*x+e[4]*y+e[8]*z+x0;P[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[k+2]=e[2]*x+e[6]*y+e[10]*z+z0
    if(bare)continue
    const a=normal.getX(i),b=normal.getY(i),d=normal.getZ(i),j=(v+i)*4
    const nx=e[0]*a+e[4]*b+e[8]*d,ny=e[1]*a+e[5]*b+e[9]*d,nz=e[2]*a+e[6]*b+e[10]*d,il=127/(Math.hypot(nx,ny,nz)||1)
    N[j]=nx*il;N[j+1]=ny*il;N[j+2]=nz*il
    U[(v+i)*2]=uv.getX(i);U[(v+i)*2+1]=uv.getY(i)
    C[j]=Math.min(65535,color.getX(i)*65535);C[j+1]=Math.min(65535,color.getY(i)*65535);C[j+2]=Math.min(65535,color.getZ(i)*65535);C[j+3]=65535
    if(W&&wind)W[v+i]=wind.getX(i);if(H&&warmth)H[v+i]=warmth.getX(i);if(S&&snow){S[(v+i)*2]=snow.getX(i);S[(v+i)*2+1]=snow.getY(i)}
   }
   const start=n,ix=g.index
   if(ix)for(let i=0;i<ix.count;i++)I[n++]=v+ix.getX(i);else for(let i=0;i<count;i++)I[n++]=v+i
   v+=count
   const last=spans.get(id);if(last){const q=last.at(-1);if(q[0]+q[1]===start)q[1]+=n-start;else last.push([start,n-start])}else spans.set(id,[[start,n-start]])
   if(bands.at(-1)?.band===band)bands.at(-1).end=n;else bands.push({band,end:n})
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(P,3))
  if(!bare){geometry.setAttribute('normal',new T.BufferAttribute(N,4,true));geometry.setAttribute('uv',new T.BufferAttribute(U,2));geometry.setAttribute('color',new T.BufferAttribute(C,4,true));if(W)geometry.setAttribute('wind',new T.BufferAttribute(W,1));if(H)geometry.setAttribute('warmth',new T.BufferAttribute(H,1));if(S)geometry.setAttribute('snowCoord',new T.BufferAttribute(S,2))}
  // DynamicDrawUsage makes Three upload every index on every draw.
  // Only strike changes them and it marks the exact spans it touched.
  geometry.setIndex(new T.BufferAttribute(I,1));geometry.computeBoundingSphere()
  return {geometry,index:I.slice(),spans,bands,total}
 }
 function show(c){
  for(const q of c.meshes){
   if(q.shade)continue
   let end=q.total;if(limit<Infinity){end=0;for(const b of q.bands)if(b.band<=limit)end=b.end}
   q.mesh.geometry.setDrawRange(0,end)
  }
 }
 // Draw nothing above this storey until it is called again without one.
 function cut(band=Infinity){if(band===limit)return;limit=band;for(const c of cells.values())show(c)}
 // Let one bay be handled by itself, or put it back.
 let out=null
 function syncOut(k){
  const c=home.get(k),o=c?.bays.get(k);if(!o?.baked)return
  const want=k===out||!!o.held
  if(!!o.out===want)return
  o.out=want;strike(c,k,!want);if(want)scene.add(o.obj);else o.obj.removeFromParent()
 }
 function hold(id){
  if(out===id)return;const old=out;out=id??null
  if(old!=null)syncOut(old)
  if(out!=null)syncOut(out)
 }
 function live(id,on){
  const c=home.get(id),o=c?.bays.get(id);if(!o||!!o.held===!!on)return
  o.held=!!on;syncOut(id)
 }
 const eye=new T.Vector3()
 function update(camera,now){
  eye.setFromMatrixPosition(camera.matrixWorld)
  let next=null,best=Infinity
  for(const c of cells.values()){
   const d=Math.hypot(c.x-eye.x,c.z-eye.z)
   for(const bay of c.bays.values()){
    if(!bay.pins.length)continue
    let anyLive=false
    for(const pin of bay.pins){
     const h=pin.userData.hinge,s=swing(h.part.open,h.part.motion),was=pin.visible
     if(bay.baked&&h.parts){
      const want=s!==h.rest
      if(want!==h.live){h.live=want;strike(c,pin,!want)}
      pin.visible=want&&h.band<=limit
     }else pin.visible=h.band<=limit
     if(pin.visible)anyLive=true
     const yaw=h.base-h.side*angle*s
     if(yaw!==h.yaw){h.yaw=yaw;pin.rotation.y=yaw;if(pin.visible){pin.updateMatrix();pin.updateMatrixWorld(true)}}
     else if(pin.visible&&!was){pin.updateMatrix();pin.updateMatrixWorld(true)}
    }
    if(bay.live&&!bay.live.userData.any)bay.live.visible=anyLive
   }
   for(const q of c.meshes){
    if(q.fine)q.mesh.visible=d<near
    else if(q.shade)q.mesh.castShadow=d<240
   }
   // A whole street came into view or changed hands. Merge it as soon
   // as the stream pauses. Keep the grace period for an individual edit.
   const ready=now-c.changed>(c.added>=4?0:rest)
   if(c.dirty&&ready&&d<best&&!c.bays.has(out)){best=d;next=c}
  }
  // One stretch at a time, so that nobody sees the work.
  if(next)bake(next)
 }
 return {add,remove,update,cut,hold,live,has:id=>home.has(id),cells}
}
