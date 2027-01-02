import {DoubleSide,FrontSide,Frustum,Matrix4,Mesh,Group,Sphere,Vector3} from 'three/webgpu'
import {attribute,positionPrevious,positionGeometry,uv,varying,uniformArray,uniformTexture,normalMap,cameraViewMatrix,int,vec2,vec3,vec4} from 'three/tsl'
import {eyeOrigin,writeLocal} from './eyeSpace.js'
import {lightData} from './lightField.js'
import {heads,headNo,faceOf} from '../kinds.js'
import {complexion,dye,wardrobe} from './livingCloth.js'
import {livingStore,stride} from './livingStore.js'

// The original meshes still carry the hit tests, bones and attachments.
// Only the renderer sees their replacements, between the two scene hooks.
const tracked=new Set(),history=new WeakMap()
// The loading camera can see a shadow before it sees the person. Count
// only bodies submitted to the colour pass in this scene's current frame.
export function submitted(body){
 const r=history.get(body)
 return !!r?.clock&&r.submitted===r.clock.frame&&(!r.batch||r.batch.drawn===r.submitted)
}
export function followActor(object,mode,options={}){
 object.living={mode,...options}
 tracked.add(new WeakRef(object))
}
function present(o,scene){
 for(let p=o;p;p=p.parent){
  if(!p.visible)return false
  if(p===scene)return true
 }
 return false
}
const place=()=>{
 positionPrevious.assign(attribute('atNow','vec3').add(attribute('motion','vec4').xyz))
 return attribute('atNow','vec3')
}
// All the animals of one kind share a graph. Keep their individual
// markings on the object, including when the first coat was a sample.
export function markings(...nodes){
 const dyes=nodes.map(n=>n.value)
 nodes.forEach((n,i)=>n.onObjectUpdate(({object})=>object.markings?.[i]??dyes[i]))
 return dyes
}
function materialFor(o,store,sheet){
 const source=o.material,{mode,head}=o.living
 // A figure's userData includes the tailor's meshes, which must not be cloned.
 const m=new source.constructor().copy(Object.assign(Object.create(source),{userData:{}}))
 m.defines={...source.defines}
 let kw=source.kw
 if(head){
  const row=store.row(),id=int(row(19).x.add(.5)),d=row(18)
  kw=complexion({face:{value:head.sheet}},{p:varying(positionGeometry),part:attribute('part','vec4'),uv:uv(),
   hair:varying(uniformArray(head.manes).element(id)),vat:varying(dye(d.w,vec4(1,1,1,0)))})
 }
 const page=source.userData.portrait?.page
 if(mode===4&&page)kw=complexion(source.userData.uniforms,null,store.row(),page.maps,sheet)
 if(mode===0)kw=source.userData.posedCloth(store.row())
 if(mode===2||mode===3)m.vertexColors=true
 if(mode===5&&source.defines.KW_COAT){
  // Three keys normalMap by format. Bind the packed coat like a portrait
  // so replacing a blank map with a compressed one keeps the warm graph.
  const map=uniformTexture(m.normalMap).onObjectUpdate(({object})=>object.coatNormal)
  m.normalMap=null
  kw={...kw,bump:()=>{
   const xy=map.ra.mul(2).sub(1),z=xy.dot(xy).oneMinus().max(.04).sqrt()
   return normalMap(vec3(xy,z).mul(.5).add(.5),vec2(m.normalScale)).transformNormalByInverseViewMatrix(cameraViewMatrix)
  }}
 }
 m.kw={...kw,key:'posed '+(kw?.key||'plain'),place}
 return m
}
const cameraAt=new Vector3(),gaze=new Vector3()
const clip=new Matrix4(),local=new Matrix4(),world=new Matrix4(),bounds=new Sphere()
const view=new Frustum(),shadow=new Frustum(),wide=new Frustum()
const project=(f,c)=>f.setFromProjectionMatrix(clip.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),c.coordinateSystem,c.reversedDepth)
const modes=['bodies','heads','goods','goods','people','animals','birds','birds']
const copy=(dst,at,src,start,n)=>{for(let j=0;j<n;j++)dst[at+j]=src[start+j]}

export function livingBatches(scene,renderer,book){
 if(!renderer?.backend?.device||!scene.isScene)return
 const faces=book.headSheet()
 const store=livingStore(renderer),{actors,bones,runs}=store,bits=new Uint32Array(actors.buffer)
 const root=new Group(),batches=new Map(),hidden=[],groups=[],figures=new Map()
 root.name='Posed figures';root.matrixAutoUpdate=false;root.visible=false;scene.add(root)
 const coats=new Map()
 const clock={frame:0},bodies=[],origin=new Vector3(),joint=new Matrix4()
 let wind
 let firstShadow=true,frame=0,written=-1,points=0,indices=0,joints=0,count=0,work=0
 function batch(o){
  const {mode}=o.living,type=modes[mode],m=o.material
  if(mode===4){
   m.userData.portrait?.seat?.()
   m.userData.hair?.seat()
  }
  const speaker=mode===4&&o.userData?.speaker
  const portrait=mode===4&&m.userData.portrait
  const page=speaker&&speaker.face===portrait&&speaker.page||portrait?.page
  // Compute already carries each gull's wing clock. A new flock needs
  // no new shader. The raven has different feathers and keeps its own.
  const key=mode===6?'gull/'+m.color.getHex()+'/'+m.roughness:page?'figure/'+page.maps[0].id+'/'+m.side+'/'+m.userData.uniforms.hairMap.value.id:mode<=1?type:mode<=3?type+(m.kw?.key.endsWith(' goods')?' goods':m.name==='Tool'||m.name==='Wicker'||m.name==='Timber'?m.name:m.id):m.id
  let b=batches.get(key)
  if(!b){
   const coat=mode===5&&m.defines.KW_COAT&&(m.kw?.key||'plain')
   const material=page&&figures.get(m.side)||coat&&coats.get(coat)||materialFor(o,store,faces.sheet)
   const mesh=new Mesh(store.geometry(),material)
   // A late warm-up sample can join after prepare has set the ranges.
   // Never draw the capacity of a shared buffer as a figure.
   mesh.geometry.setDrawRange(0,0)
   if(coat){
    // The fur shader reads the material references at draw time. A new
    // species needs its own maps and tint, but the same shader graph.
    mesh.coatNormal=m.normalMap;mesh.markings=m.kw?.markings
    coats.set(coat,material)
    mesh.onBeforeRender=()=>{
     material.map=m.map
     material.color.copy(m.color)
    }
   }
   if(page){
    figures.set(m.side,material)
    mesh.portrait=page.maps;mesh.locks=m.userData.uniforms.hairMap.value
   }
   mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false
   mesh.crowdType=type;mesh.name='Posed · '+type;mesh.receiveShadow=true;mesh.castShadow=true
   root.add(mesh)
   b={mesh,lists:[[],[],[]],used:0}
   if(mode===4){
    // The coat, skin and portrait are one indexed mesh. Three still
    // calls onAfterRender when it skips a pipeline being compiled.
    let calls
    mesh.onBeforeRender=r=>{calls=r.info.render.drawCalls}
    mesh.onAfterRender=(r,s,c)=>{
     if(!c.sunEye&&r.info.render.drawCalls>calls)b.drawn=frame
    }
   }
   if(mode===6){
    if(renderer.late?.atSea)mesh.userData.approach=true
    warm.push(mesh)
   }
   batches.set(key,b)
  }
  return b
 }
 function add(o,i,b,mode,entry,pass){
  const {dyn}=o.userData,opts=o.living,n=entry.n
  const id=count++,off=id*stride
  bits[off]=entry.first;bits[off+1]=n;bits[off+2]=entry.start;bits[off+3]=entry.count
  bits[off+4]=points;bits[off+6]=mode
  bits[off+7]=mode===0?21:mode===1?2:o.skeleton?.bones.length||1
  actors.fill(0,off+40,off+stride)
  actors.fill(1,off+72,off+76)
  const who=opts.members?.[i]||o
  let records=history.get(who)
  if(!records)history.set(who,records=new Map())
  bodies[id]=pass!==2&&(mode===0||mode===4)?records:null
  if(mode===4)records.batch=b
  const key=opts.members?o.name:i
  let record=records.get(key)
  if(!record){record={tick:-2,data:new Float32Array(28)};records.set(key,record)}
  const prev=record.data,live=record.tick===frame-1
  writeLocal(actors,off+8,world,origin)
  if(mode<=3){
   const a=dyn.array,k=i*dyn.stride
   copy(actors,off+40,a,k,8)
   actors[off+42]+=book.now.value*a[k+3]
   if(mode<=1){
    copy(actors,off+72,a,k+8,7)
    actors[off+79]=who.look?.glove??-1
    if(mode===0&&who.seen?.walk){
     const t=who.phase*6.283185
     actors[off+95]=.74*(.82*Math.cos(t)+.36*Math.sin(t))
    }
    if(mode===1){
     const {caps,lifts}=opts.head,hat=a[k+14]-1
     lifts[a[k+13]].toArray(actors,off+88)
     if(hat>=0){caps.at[hat].toArray(actors,off+80);caps.room[hat].toArray(actors,off+84);actors[off+91]=caps.low[hat]}
    }
   }else{
    opts.grip.toArray(actors,off+56);actors[off+77]=a[k+8]
    if(o.instanceColor)copy(actors,off+72,o.instanceColor.array,i*3,3)
   }
  }else if(mode<=5){
   const skeleton=o.skeleton,size=skeleton.bones.length*16
   actors[off+77]=joints
   // Three can replace the array with a larger, square bone texture.
   // Never record the padding, only the joints of the current skeleton.
   const same=live&&record.bones?.length===size
   if(record.bones?.length!==size)record.bones=new Float32Array(size)
   // skeleton.update() rounds the absolute bone translations before
   // compute can blend them. Pack the same joints around the eye.
   for(let i=0;i<skeleton.bones.length;i++){
    const start=joints++*32
    joint.multiplyMatrices(skeleton.bones[i].matrixWorld,skeleton.boneInverses[i])
    writeLocal(bones,start,joint,origin)
    if(same)copy(bones,start+16,record.bones,i*16,16)
    else copy(bones,start+16,bones,start,16)
    copy(record.bones,i*16,bones,start,16)
   }
   if(mode===5)actors[off+92]=o.morphTargetInfluences?.[0]||0
   if(mode===4){
    const u=o.material.userData.uniforms,s=skeleton.bones[20]?.scale
    if(s)for(let j=0;j<3;j++)actors[off+92+j]=Math.min(1,Math.max(0,s.getComponent(j)-1))
    actors[off+95]=o.userData.hem||0
    u.grinAt.value.toArray(actors,off+100)
    // Close figures have no grip matrix. Its first row holds the two
    // eye centres reflected about the nose, measured on this head.
    const data=o.material.userData,eye=data.cut?.marks?.eyes?.[1]
    if(eye){
     actors.set(eye,off+56)
     const id=headNo(faceOf(data.kind,data.look))
     actors[off+60]=heads[id]?.age??1
     actors[off+61]=id
     actors[off+62]=opts.friend?1:0
     actors[off+43]=o.userData.blood||0
     const head=skeleton.bones[2].matrixWorld
     gaze.setFromMatrixPosition(head)
     const distance=Math.max(.2,gaze.distanceTo(cameraAt))
     if(distance<6){
      if(wind){
       const gust=(.0023+.0014*Math.sin(book.now.value*5+head.elements[12]))*Math.min(1,(6-distance)*.5)
       actors[off+44]=wind.x*gust;actors[off+45]=wind.y*gust
      }
      gaze.copy(cameraAt).applyMatrix4(local.copy(head).invert())
      const k=Math.max(0,Math.min(1,(6-distance)*.45))*Math.max(0,Math.min(1,-gaze.z*2))
      actors[off+40]=k*Math.max(-.35,Math.min(.35,gaze.x/distance))
      actors[off+41]=k*Math.max(-.22,Math.min(.22,(gaze.y-.14)/distance))
      actors[off+42]=k
      const a=head.elements,sun=Math.max(0,-a[8]*lightData[0]-a[9]*lightData[1]-a[10]*lightData[2])
      const shade=.18+.09*sun*Math.min(1,lightData[4])+.16*actors[off+94]
      actors[off+92]+=shade*(1-actors[off+92])*k
     }
    }
    if(o.material.userData.portrait?.page){
     let at=off+104
     for(const vat of u.vats.value){vat.toArray(actors,at);at+=4}
     for(const key of wardrobe){u[key].value.toArray(actors,at);at+=4}
     u.skinUV.value.toArray(actors,at)
     actors[at+2]=b.mesh.portrait[0].userData.privatePortrait?0:data.portrait.layer
     actors[at+3]=o.userData.speaker?1:0
    }
    if(u.capTop.value<90){
     u.capAt.value.toArray(actors,off+80);u.capRoom.value.toArray(actors,off+84);actors[off+91]=u.capLow.value
    }
   }
  }else if(mode===6){
   actors[off+76]=i;actors[off+92]=opts.clock.value
  }else{
   opts.axis.toArray(actors,off+80);opts.centre.toArray(actors,off+82);opts.size.toArray(actors,off+84)
   copy(actors,off+92,o.geometry.attributes.pose.array,i*4,4)
  }
  copy(actors,off+24,live?prev:actors,live?0:off+8,16)
  copy(actors,off+48,live?prev:actors,live?16:off+40,8)
  copy(actors,off+96,live?prev:actors,live?24:off+92,4)
  copy(prev,0,actors,off+8,16);copy(prev,16,actors,off+40,8);copy(prev,24,actors,off+92,4);record.tick=frame
  for(let j=0;j<n;j+=64)runs[work++]=(id<<16)|(j>>6)
  b.lists[pass].push(off)
  points+=n;indices+=entry.count
 }
 function collect(o,eye,cast){
  const {mode,head}=o.living,g=o.geometry
  if(!g.attributes.normal||!g.attributes.position?.count||!o.layers.test(eye.layers))return
  if(o.isSkinnedMesh&&(!g.attributes.skinIndex||o.skeleton.bones.length>64||g.morphAttributes.position&&o.material.kw?.key!=='cat'||o.material.transparent||mode===4&&!o.material.userData.uniforms))return
  if(o.isSkinnedMesh&&joints+o.skeleton.bones.length>bones.length/32)return
  const instances=o.isInstancedMesh?o.count:1
  if(!instances||count+instances>store.limit)return
  const start=count,v=points,c=indices,w=work
  let b
  for(let i=0;i<instances;i++){
   if(o.isInstancedMesh){
    o.getMatrixAt(i,local)
    // The crowd still knows the exact footfall before the float32
    // instance attribute rounded it. It can be local to a moving deck.
    const q=o.living.members?.[i]
    if(q)local.setPosition(q.x,q.y,q.z)
    world.multiplyMatrices(o.matrixWorld,local)
    bounds.center.set(0,1,0);bounds.radius=mode===2||mode===3?3.5:2.5
   }else{
    world.copy(o.matrixWorld);bounds.copy(o.boundingSphere)
   }
   bounds.applyMatrix4(world)
   const seen=!!o.living.speaking||view.intersectsSphere(bounds),shade=cast&&(o.castShadow||under)&&(shadow.intersectsSphere(bounds)||firstShadow&&wide.intersectsSphere(bounds))
   if(!seen&&!shade)continue
   const entry=store.source(g,head,head&&g.attributes.who.getX(i))
   if(!entry||points+entry.n>store.capacity||indices+entry.count>store.indexLimit){
    if(b)for(const list of b.lists)while(list.at(-1)>=start*stride)list.pop()
    count=start;points=v;indices=c;work=w
    return
   }
   b??=batch(o)
   add(o,i,b,mode,entry,seen?shade?1:0:2)
  }
  hidden.push(o)
 }
 let under=false
 function prepare(eye,camera){
  hidden.length=groups.length=0;points=indices=joints=count=work=0
  for(const b of batches.values()){b.mesh.visible=false;for(const list of b.lists)list.length=0}
  const texture=book.bones
  if(!renderer.backend.get(texture).texture)renderer.initTexture(texture)
  if(!store.begin(renderer.backend.get(texture).texture))return
  const cast=!!camera.sunEye
  // The open sky takes everybody, at any quality and however far the sun's
  // own shadows are asked to go.
  under=!!camera.openSky
  wind=eye.userData.hairWind
  cameraAt.setFromMatrixPosition(eye.matrixWorld)
  eyeOrigin(origin,eye)
  project(view,eye)
  if(cast){
   project(shadow,camera)
   // Only the first shadow refresh draws both maps.
   if(firstShadow)project(wide,book.wide()||camera)
  }
  for(const ref of tracked){
   const o=ref.deref()
   if(!o){tracked.delete(ref);continue}
   // The birds following the ship start behind the camera. Prepare
   // their empty draw with the rest of the crew before they catch up.
   if(renderer.late?.all&&o.living.warm&&present(o.parent,scene))batch(o)
   if(present(o,scene))collect(o,eye,cast)
  }
  if(cast)firstShadow=false
  let at=0
  for(const [key,b] of batches){
   if(!b.lists.some(list=>list.length)){
    if(b.mesh.portrait?.[0].userData.privatePortrait||frame-b.used>300&&!warm.includes(b.mesh)){release(b);batches.delete(key)}
    continue
   }
   b.mesh.matrixWorld.setPosition(origin)
   b.used=frame;groups.push(b)
   b.start=at
   for(let k=0;k<3;k++){
    for(const off of b.lists[k]){bits[off+5]=at;at+=bits[off+3]}
    if(k===0)b.dark=at
    if(k===1)b.end=at
   }
   b.last=at
  }
  store.skin(count,joints,work,points,indices)
  // collect can roll back an entire mesh if the batch fills up.
  for(let i=0;i<count;i++){
   const r=bodies[i]
   if(r){r.clock=clock;r.submitted=frame}
  }
  bodies.length=0
 }
 function release(b){
  const {geometry,material}=b.mesh
  b.mesh.removeFromParent();b.mesh.dispose()
  // Only this view goes away. The other batches keep the same buffers.
  for(const key in geometry.attributes)geometry.deleteAttribute(key)
  geometry.setIndex(null);geometry.dispose()
  if(!b.mesh.portrait&&!b.mesh.coatNormal)material.dispose()
 }
 function restore(){
  if(!root.visible)return
  for(const o of hidden)o.layers.mask=o.living.mask
  root.visible=false
 }
 // The loading screen compiles the lake once. Give it both cuts of
 // clothing with neutral maps, before any tailor or portrait is ready.
 const warm=[],hat=book.warmHat(root),hand=[]
 // Close figures carry ordinary meshes off the hand bone. These do
 // not share the packed vertex layout of the posed crowd below.
 for(const name of ['log','handbasket']){
  const sample=book.piece?.(name)?.children[0]
  if(!sample)continue
  sample.geometry=sample.geometry.clone()
  sample.geometry.setDrawRange(0,0)
  sample.frustumCulled=false;sample.visible=false
  root.add(sample);hand.push(sample)
 }
 for(const side of [FrontSide,DoubleSide]){
  const material=book.fabric({})
  material.side=material.shadowSide=side
  const b=batch({living:{mode:4},material})
  warm.push(b.mesh)
 }
 warm.push(batch({living:{mode:0},material:book.crowdCloth('town')}).mesh)
 warm.push(batch({living:{mode:1,head:faces},material:book.crowdCloth('heads')}).mesh)
 for(const material of book.coats())warm.push(batch({living:{mode:5},material}).mesh)
 // A basket is double sided and woven in vertex colours. Neither
 // the hanging lantern nor the packed hammer can warm that layout.
 for(const source of [book.basketCloth,book.iron]){
  const material=source.clone()
  material.kw={key:'hung '+source.name}
  warm.push(batch({living:{mode:3},material}).mesh)
 }
 // The same timber leaves the sawmill as a trunk or two sawn planks.
 warm.push(batch({living:{mode:2},material:book.timberSkin().material}).mesh)
 let sample=book.single('hammer')
 // Zero-index draws build the colour and shadow variants with exactly
 // the targets and lighting that will be used after the curtain lifts.
 function warmPass(){
  // Goods can finish loading after the first pass. Held and hanging
  // objects use the same material once the grip is handled in compute.
  const m=sample?.children[0]?.material
  if(m){
   const material=m.clone()
   material.defines={...m.defines}
   material.kw={...m.kw,key:'held '+m.kw?.key}
   warm.push(batch({living:{mode:2},material}).mesh)
   sample=null
  }
  for(const mesh of warm)if(!mesh.visible){
   mesh.geometry.setDrawRange(0,0)
   mesh.visible=true
  }
 }
 const before=scene.onBeforeRender,after=scene.onAfterRender
 scene.onBeforeRender=function(r,s,c,...rest){
  before.call(this,r,s,c,...rest)
  if(r!==renderer||r._compilationPromises)return
  restore()
  if(written!==frame){written=frame;prepare(c.sunEye||c,c)}
  for(const o of hidden){o.living.mask=o.layers.mask;o.layers.mask=0}
  for(const b of groups){
   const start=c.sunEye?b.dark:b.start,end=c.sunEye?b.last:b.end
   b.mesh.visible=end>start
   b.mesh.geometry.setDrawRange(start,end-start)
  }
  hat.visible=!!r.late?.all
  for(const m of hand)m.visible=hat.visible
  if(hat.visible)warmPass()
  root.visible=true
 }
 scene.onAfterRender=function(r,...args){
  if(r===renderer)restore()
  after.call(this,r,...args)
 }
 return {step(){clock.frame=++frame},dispose(){
  scene.onBeforeRender=before;scene.onAfterRender=after
  root.removeFromParent()
  restore()
  for(const m of hand)m.geometry.dispose()
  for(const b of batches.values())release(b)
  for(const material of figures.values())material.dispose()
  for(const material of coats.values())material.dispose()
  store.dispose()
 }}
}
