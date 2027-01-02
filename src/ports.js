import {workshopLot,slipWork} from './powderWork.js'
import {belfry,windVane} from './powderStreet.js'
import {homeRoom,homeFront,workyard,shoreHouse} from './portsAnchor.js'
import {streetCraft} from './portsCraft.js'
import {trade} from './portsTrades.js'
import {recovered} from './peoples/gralKeep.js'
import {makeBeast} from './beasts.js'
import {marsh} from './peoples/veskHold.js'
import {palisade} from './peoples/orcStockade.js'
import {population} from './population.js'
import {quayRoom} from '../shared/quayRoom.js'
import {keepForPicking} from './webgpu/staticBuffers.js'
import {solid,stageSet,warmGoods} from './webgpu/stageGoods.js'
import {sceneStage} from './webgpu/stage.js'
import {vendorsOf,townKey,absent} from '../shared/citizens.js'
import * as T from 'three'
import {windAt} from '../shared/navy.js'
import {district} from '../shared/streets.js'
import {Mason,pigments} from './portsMason.js'
import {stock} from './props.js'
import {candles} from './glazing.js'
import {crew} from './peoples/index.js'
import {shopPoint} from '../shared/shops.js'
import {shopFront,storefront} from './shopRooms.js'
import {taproom} from './portsInn.js'
import {hall} from './portsHalls.js'
import {footing} from './portsPaving.js'
import {deck,prop,hoist} from './portsQuay.js'
import {centrepiece,engrave} from './portsSquare.js'
import {prepareRounds} from '../shared/rounds.js'
import {attend,prepareAttendance,stallsOpen} from '../shared/attend.js'
import {atmosphere,gulls} from './portsAir.js'
import {moor,boatMaterials} from './portsFleet.js'
import {charter,millSails,innSign} from './portsCivic.js'
import {square,lookout} from './portsCourts.js'
import {actor} from './portsCitizens.js'
import {makeThrong} from './throng.js'
import {hingeDetail,returning} from './streetDoors.js'
import {makeBustle} from './bustle.js'
import {banks,yard} from './portsYards.js'
import {front,walkway} from './portsFronts.js'
import {wearTown} from './trodden.js'
import {lightStreet} from './lamplit.js'
import {elder} from './portsElder.js'
import {great} from './portsGreatRooms.js'
import {waterWell} from './waterWell.js'
import {seasonAt} from '../shared/season.js'
import {bootGate,powderMill} from './portsPowder.js'
import {sheers,heartTree,procession,wallIce,bones,fishbench,throat,customs,foundry,treetop,roost} from './portsArrival.js'
import {noticeBoard} from './portsLandmarks.js'
import {terrace} from './portsTerraces.js'

const {hypot,cos,sin,max}=Math

function draw(b,p,who,k,d){
 const m=b.at(p.x,p.y,p.z,p.a),[own,l]=who(p)
 m.style=l.style
 switch(p.type){
  case 'yardFitting':
  case 'workyard':workyard(m,p,k);break
  case 'dwelling':homeRoom(m,p.home,who(p.home)[1]);break
  case 'house':
   if(d.port.people.length===7&&p.use==='outskirts'&&p.x< -68&&p.z< -65&&p.z> -85&&(d.port.id!=='crown'||p.x< -115))roost(m,p,k,d.port.id==='saint')
   own.house(m,p,l,k)
   if(k===1)streetCraft(m,p,l)
   if(k===2)footing(m,p,d)
   if(p.use==='outskirts'&&(d.port.id==='saint'&&p.x>29&&p.x<42&&p.z<-27&&p.z>-45||d.port.id==='crown'&&p.x>82&&p.x<120&&p.z>-25||d.port.id==='elm'&&p.x>42&&p.x<48&&p.z<-28&&p.z>-42))foundry(m,p,k)
   if(p.use==='mill')powderMill(m,p,k)
   if(p.foundry||d.port.id==='lamp'&&p.use==='hall')foundry(m,p,k)
   if(p.dwelling)homeFront(m,p,l,k)
   if(p.shop)shopFront(m,p,l,k)
   if(p.room)taproom(m,p,l,k)
   if(p.hall)hall(m,p,l,k)
   if(k&&p.use==='outskirts'){
    yard(m,p,l,k,d)
    if(d.port.id==='crown')shoreHouse(m,p,l,k)
   }
   break
  case 'notice':if(k===1)noticeBoard(m,p);break
  case 'fishbench':fishbench(m,p,l,k);break
  case 'throat':throat(m,d,k);break
  case 'customs':customs(m,l,k,d);break
  case 'procession':procession(m,p,l,k);break
  case 'trade':trade(m,p,l,k);break
  case 'anchor':recovered(m,p.scale,k);break
  case 'marsh':marsh(m,p,l,k);break
  case 'stakes':palisade(m,p,k);break
  case 'sheers':sheers(m,k);break
  case 'heartTree':heartTree(m,d,l,k);break
  case 'bones':bones(m,d,k);break
  case 'gate':
   own.gate(m,p,l,k)
   if(d.port.id==='powder')bootGate(m,p,k)
   break
  case 'wall':own.wall(m,p,l,k);break
  case 'tower':
   if(d.port.id==='saint'||d.port.id==='crown'&&p.x<0&&p.z<-35||d.port.id==='elm'&&p.x>0&&p.z>-32)treetop(m,p,d,k)
   else if(d.port.id==='kiln')own.tower(m,p.rad,29,p.cap,l,k)
   else if(d.port.id==='salt')own.tower(m,p.rad,37,'keep',l,k)
   else own.tower(m,p.rad,p.h,p.cap,l,k)
   if(d.port.id==='powder'&&p.z===-15)belfry(m,p,k)
   break
  case 'monument':own.monument(m,p,l,k);break
  case 'well':if(k===1){if(d.port.id==='saint')prop(m,p,l,k);centrepiece(m,p,d.port.id)}break
  case 'front':front(m,p,l,k,d);break
  case 'elder':elder(m,k);break
  case 'great':great(m,p,l,k);break
  case 'powderWork':workshopLot(m,p,k);break
  case 'lookout':lookout(m,p,l,k);break
  case 'terrace':terrace(m,p,l,k);break
  default:prop(m,p,l,k)
 }
}
function* bake(group,d,parts,stage,materials,fx){
 const b=new Mason({},fx),who=crew(d)
 for(const p of parts){
  if(p.front!=null){
   const m=b.at(p.x,p.y,p.z,p.a||0)
   if(stage===2&&p.type==='dais')yield* banks(b,d)
   if(p.type==='walk')walkway(m,p,stage,d,who(p)[1])
   else{deck(m,p,stage,d);square(m,p,who(p)[1],stage)}
  }
  else draw(b,p,who,stage,d)
  yield
 }
 const palette=b.batches.hull?boatMaterials(materials):materials
 const made=b.finish(b.batches.painting?{...palette,painting:innSign(d.port.id)}:palette)
 group.add(made)
 if(b.goods.plaque)made.add(engrave(d.port.id,b.goods.plaque))
 for(const k of ['wares','covers'])if(fx[k]){
  const layer=fx[k].finish(materials)
  layer.name=k;fx[k]=layer;made.add(layer)
 }
 // The masonry and its parent never move. Bake world transforms once.
 // Animated fittings and the effects below stay on the regular update path.
 made.updateWorldMatrix(true,true)
 made.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false})
 // Nothing under that roof throws a shadow anybody will see, and the sun is not asked.
 if(parts[0]?.great||parts[0]?.type==='dwelling')made.traverse(m=>{m.castShadow=false})
 const {wares,covers,homes,...lights}=fx
 if(homes){
  const rows=new Map(),matrix=new T.Matrix4(),tint=new T.Color()
  for(const {leaf,list} of homes.values()){
   const parts=leaf.finish(materials).children.map(m=>{
    const mesh=new T.InstancedMesh(m.geometry,m.material,list.length)
    mesh.castShadow=mesh.receiveShadow=true;mesh.release=()=>{mesh.dispose();mesh.geometry.dispose()}
    group.add(mesh);mesh.updateWorldMatrix(true,false);mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false;return mesh
   })
   list.forEach(({home,colour,x,y,z,a},i)=>{
    for(const mesh of parts)if(mesh.material===materials.oak)mesh.setColorAt(i,tint.setHex(colour))
    const turn=angle=>{
     matrix.makeRotationY(a-angle).setPosition(x,y,z)
     for(const mesh of parts){mesh.setMatrixAt(i,matrix);mesh.instanceMatrix.needsUpdate=true}
    }
    turn(0)
    if(home.dwelling)(fx.openDoors??=[]).push({home,turn,angle:0})
    else rows.set(home.seed,turn)
   })
   for(const mesh of parts)if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   const iron=parts.find(m=>m.material===materials.brass)
   if(iron&&list.length>8)(fx.hinges??=[]).push(hingeDetail(group,list,iron))
  }
  fx.homes=rows
 }
 const airs=atmosphere(lights)
 fx.made=made;fx.goods=b.goods;fx.lights=lights;fx.air=airs
 for(const air of airs){group.add(air);air.updateWorldMatrix(true,true);air.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false})}
}
const mergeV=new T.Vector3(),mergeN=new T.Vector3()
function mergeGeo(entries){
 let vCount=0,iCount=0,hasSnow=false
 for(const {mesh} of entries){
  const g=mesh.geometry
  vCount+=g.attributes.position.count;iCount+=g.index.count
  if(g.attributes.snowCoord)hasSnow=true
 }
 const verts=new Float32Array(vCount*11),idx=vCount<65535?new Uint16Array(iCount):new Uint32Array(iCount)
 const snow=hasSnow?new Float32Array(vCount*2):null
 let vo=0,io=0,minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity
 for(const {mesh,mat} of entries){
  const g=mesh.geometry,pos=g.attributes.position,nor=g.attributes.normal,uv=g.attributes.uv,col=g.attributes.color,sc=g.attributes.snowCoord,ind=g.index
  const n=pos.count,e=mat?.elements
  for(let i=0;i<n;i++){
   let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),nx=nor.getX(i),ny=nor.getY(i),nz=nor.getZ(i)
   if(e){
    mergeV.set(x,y,z).applyMatrix4(mat);x=mergeV.x;y=mergeV.y;z=mergeV.z
    mergeN.set(nx,ny,nz).transformDirection(mat);nx=mergeN.x;ny=mergeN.y;nz=mergeN.z
   }
   if(x<minX)minX=x;if(y<minY)minY=y;if(z<minZ)minZ=z
   if(x>maxX)maxX=x;if(y>maxY)maxY=y;if(z>maxZ)maxZ=z
   const o=(vo+i)*11
   verts[o]=x;verts[o+1]=y;verts[o+2]=z;verts[o+3]=nx;verts[o+4]=ny;verts[o+5]=nz
   verts[o+6]=uv.getX(i);verts[o+7]=uv.getY(i)
   verts[o+8]=col.getX(i);verts[o+9]=col.getY(i);verts[o+10]=col.getZ(i)
   if(snow){const so=(vo+i)*2;snow[so]=sc?sc.getX(i):12;snow[so+1]=sc?sc.getY(i):12}
  }
  const srcIdx=ind.array
  for(let i=0;i<ind.count;i++)idx[io++]=srcIdx[i]+vo
  vo+=n
 }
 const g=new T.BufferGeometry(),ib=new T.InterleavedBuffer(verts,11)
 for(const [attr,offset,size] of [['position',0,3],['normal',3,3],['uv',6,2],['color',8,3]])
  g.setAttribute(attr,new T.InterleavedBufferAttribute(ib,size,offset))
 if(snow)g.setAttribute('snowCoord',new T.Float32BufferAttribute(snow,2))
 g.setIndex(new T.BufferAttribute(idx,1))
 g.boundingBox=new T.Box3(new T.Vector3(minX,minY,minZ),new T.Vector3(maxX,maxY,maxZ))
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 return g
}
function unmerge(site,keep){
 site.staged?.remove(keep);site.staged=null
 if(site.mergeHidden){for(const m of site.mergeHidden)m.visible=true;site.mergeHidden=null}
 if(site.merged){
  site.merged.traverse(m=>{
   if(m.isGoods)m.release()
   else if(m.release)m.release()
   else m.geometry?.dispose()
  })
  site.merged.removeFromParent();site.merged=null
 }
 site.mergeKey=''
}
function mergeStatic(site,stage){
 const active=site.wards.filter(w=>(stage||!w.inner)&&w.done&&w.group.visible)
 const pots=site.bustle?.pots?.length||0
 const key=active.map(w=>w.group.id).join(',')+'|'+(site.charter?.id||0)+'|'+(site.well?.root?.id||0)+'|'+pots
 if(site.mergeKey===key)return
 // Only the incoming ward needs new uploads. Keep the handles of any
 // walls and stock that are still here while rebuilding the other groups.
 const keep=stage&&active.length?new Map():null
 unmerge(site,keep);site.mergeKey=key
 if(!active.length)return
 const buckets=new Map(),goodsWards=[],airWards=[],still=[],shelves=[]
 const addMesh=(m,mat)=>{
  if(stage&&m.userData.goods){shelves.push(m);return}
  if(stage&&solid(m)){still.push(m);return}
  if(!m.isMesh||m.isGoods||m.isInstancedMesh||m.isSkinnedMesh)return
  const g=m.geometry
  if(!g?.index||!g.attributes.position||!g.attributes.normal||!g.attributes.uv||!g.attributes.color)return
  const k=m.material.id+'|'+(m.castShadow?1:0)+'|'+(g.attributes.snowCoord?1:0)
  let list=buckets.get(k);if(!list)buckets.set(k,list=[])
  list.push({mesh:m,mat})
 }
 for(const w of active){
  const made=w.fx.made;if(!made)continue
  // The masonry lives as long as the ward. A shop opening, or the
  // next ward arriving, must not pull its vertices back off the GPU.
  if(stage&&!w.stones){
   const walls=made.children.filter(m=>solid(m)&&m.geometry.attributes.position.isInterleavedBufferAttribute)
   for(const m of walls)m.geometry.afterStream=keepForPicking
   w.stones=stageSet(stage,site.quality,walls,[])
  }
  for(const m of made.children){
   if(m.isGoods&&w.fx.goods?.length)goodsWards.push({mesh:m,goods:w.fx.goods})
   else addMesh(m,null)
  }
  if(w.fx.air?.length&&w.fx.lights)airWards.push({air:w.fx.air,lights:w.fx.lights})
 }
 if(site.charter)for(const m of site.charter.children)addMesh(m,site.charter.matrix)
 if(site.well?.staticMeshes)for(const m of site.well.staticMeshes)addMesh(m,site.well.root.matrix)
 if(site.bustle?.pots)for(const p of site.bustle.pots)for(const m of p.pot.children)addMesh(m,p.pot.matrix)
 if(stage){
  site.staged=stageSet(stage,site.quality,still,shelves,keep)
 }
 const merged=new T.Group(),hidden=[]
 merged.name='Merged town';merged.matrixAutoUpdate=false;merged.matrixWorldAutoUpdate=false
 site.root.add(merged);merged.updateWorldMatrix(true,false)
 for(const list of buckets.values()){
  if(list.length<2)continue
  const first=list[0].mesh
  const m=new T.Mesh(mergeGeo(list),first.material)
  m.name=first.material.name;m.castShadow=first.castShadow;m.receiveShadow=true
  m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
  merged.add(m);m.updateWorldMatrix(true,false)
  for(const {mesh} of list){mesh.visible=false;hidden.push(mesh)}
 }
 if(goodsWards.length>=2){
  const all=[]
  for(const {mesh,goods} of goodsWards){for(const q of goods)all.push(q);mesh.visible=false;hidden.push(mesh)}
  const g=stock(all);g.matrixAutoUpdate=false;g.matrixWorldAutoUpdate=false
  merged.add(g);g.updateWorldMatrix(true,false)
 }
 if(airWards.length>=2){
  const all={}
  for(const {air,lights} of airWards){
   for(const [k,v] of Object.entries(lights))(all[k]??=[]).push(...v)
   for(const a of air){a.visible=false;hidden.push(a)}
  }
  for(const a of atmosphere(all)){merged.add(a);a.updateWorldMatrix(true,true);a.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false})}
 }
 if(merged.children.length){site.merged=merged;site.mergeHidden=hidden}
 else merged.removeFromParent()
}
function clear(group){
 group.traverse(m=>{
  if(m.isGoods)return
  if(m.release)return void m.release()
  if(m.geometry?.userData.shared)return
  m.geometry?.dispose()
  if(m.material?.isNodeMaterial&&!m.userData.burning)m.material.dispose()
 })
 group.clear()
}
function ward(site,parts,stage,range){
 const group=new T.Group();group.matrixAutoUpdate=false
 const center=new T.Box2()
 for(const p of parts){
  const r=Math.abs(cos(p.a||0)),s=Math.abs(sin(p.a||0))
  const w=(r*p.w+s*p.d)/2,h=(s*p.w+r*p.d)/2
  center.expandByPoint({x:p.x-w,y:p.z-h})
  center.expandByPoint({x:p.x+w,y:p.z+h})
 }
 const point=new T.Vector2()
 // The stage may take the walls before the first scene walk. Give the
 // ward its town transform before freezing it, even on a fast landing.
 site.root.add(group);group.updateWorldMatrix(true,false,true);group.matrixWorldAutoUpdate=false
 const w={group,parts,stage,range,center,point,fx:{}};site.wards.push(w);return w
}
// The little turtles bask on the three stones. A snapper paddles in
// the deep middle, drawing its head beneath the surface now and again.
function penLife(site,t,dt,eye,frozen){
 if(!site.snappers)site.snappers=site.d.front.list.filter(o=>o.kind==='pen').map((pen,i)=>{
  const body=makeBeast('vesksnapper',{scale:i?.56:.62,seed:i?.31:.76})
  site.root.add(body.group)
  return {pen,body}
 })
 for(const [i,{pen,body}] of site.snappers.entries()){
  const d=hypot(eye.x-pen.x,eye.z-pen.z),g=body.group
  g.visible=d<85&&!frozen
  if(!g.visible)continue
  const a=t*.35+i*3+.37*sin(t*.76),dive=Math.max(0,sin(t*.31+i*2))
  g.position.set(pen.x+.31*cos(a),-.17-.41*dive**4+.035*sin(2*a),pen.z+.31*sin(a))
  g.rotation.y=Math.PI-a
  body.update(t,dt,.31*(.35+.28*cos(t*.76)),{swim:1,look:.38*sin(a),up:-.35},d)
 }
}
function disposeWharf(site){
 for(const {body} of site.snappers||[]){body.group.removeFromParent();body.dispose()}
 site.snappers=null
 if(site.ice){
  for(const m of Object.values(site.ice)){clear(m);m.removeFromParent()}
  site.ice=null
 }
 unmerge(site)
 for(const shop of site.shops||[])shop.dispose()
 site.shops=null
 site.shopDoors?.release();site.shopDoors=null
 site.well?.dispose();site.well=null
 for(const p of site.people){p.dispose();p.group.removeFromParent()}
 site.people.length=0
 site.streetJob=null
 site.bustle?.dispose();site.bustle=null
 for(const m of [site.charter,site.mill,site.vane,site.hoist?.load])if(m){clear(m);m.removeFromParent()}
 site.fleet?.dispose()
 site.flock?.dispose()
 site.charter=site.mill=site.vane=site.fleet=site.flock=null;site.hoist=undefined
}

// Everything in the first silhouette uses one material. A single upload
// brings in the quay, the streets, the walls and their roofs together.
function outline(site,palette,stage){
 const {d,l,root}=site,b=new Mason()
 for(const p of d.decks){
  const m=b.at(p.x,p.y,p.z,p.a||0),h=p.end-p.y
  m.box('plain',p.type==='pier'?0x846749:0x988773,0,Math.min(0,h)-.65,0,p.w,.65+Math.abs(h)*.5,p.d)
 }
 for(const p of d.lots){
  const house=p.type==='house'
  if(!house&&!['monument','tower','gate','wall'].includes(p.type))continue
  const m=b.at(p.x,p.y,p.z,p.a||0),h=p.h??(house?1+p.floors*3:p.w*.79)
  const y=Math.min(-1,(p.base??p.y)-p.y)
  m.box('plain',house?l.wash:l.rock,0,y,0,p.w,h-y,p.d)
  if(p.type==='wall')continue
  const x=p.w/2,z=p.d/2,r=h+Math.min(7,p.w*l.pitch)
  for(const f of [-1,1]){
   const n=m.at(0,0,0,f>0?0:Math.PI)
   n.face('plain',l.roof,[-x,h,z],[x,h,z],[x,r,0],[-x,r,0])
   n.face('plain',l.wash,[x,h,z],[x,h,-z],[x,r,0])
  }
 }
 const block=b.finish(palette)
 root.add(block);block.updateWorldMatrix(true,true)
 const mesh=block.children[0],h=stage.add(mesh,{shadow:false})
 mesh.removeFromParent();block.removeFromParent()
 return {show:on=>h.show(on),get ready(){return h.ready},remove(){h.remove();mesh.geometry.dispose()}}
}

function settlement(scene,chart,port,quality){
 const d=district(chart.source||chart,port)
 const root=new T.Group()
 root.name=port.name;root.position.set(port.landX,0,port.landZ);root.rotation.y=-d.yaw;root.updateMatrix();root.matrixAutoUpdate=false
 scene.add(root);root.updateWorldMatrix(true,false)
 const site={d,root,quality,wards:[],people:[],l:crew(d)({})[1],
  lamps:d.lots.filter(p=>p.type==='fire'||p.type==='lamp'),
  vendors:vendorsOf(d)}
 const inn=d.lots.find(p=>p.room)
 if(inn)site.lamps.push({type:'hearth',x:inn.x+inn.room.hearth.x,z:inn.z+inn.room.hearth.z,y:inn.y+.032})
 if(port.id==='cairn'){
  const stand=d.lots.find(p=>p.type==='trade'),[[x,z,,,a]]=stand.stands
  site.lamps.push({type:'hearth',x:x+sin(a)*1.4,z:z+cos(a)*1.4,y:stand.levels[0]+3.68})
 }
 const inner=d.lots.filter(p=>p.great)
 const parts=[...d.decks,...d.watches,...d.lots.filter(p=>!p.great),...(d.front?.list||[]),...(d.finger?[d.finger]:[])]
 // Beyond the roofs, a traveller can still steer by the same towers
 // and spires. Keep their original silhouettes on both sides of town.
 const beacon=p=>p.type==='tower'||p.type==='monument'||p.type==='gate'
 if(quality==='low')ward(site,parts,0,4800)
 else{
  ward(site,parts.filter(p=>!beacon(p)),0,4800)
  ward(site,parts.filter(beacon),0,quality==='high'?9300:7300)
 }
 const capital=port.kind==='capital',low=quality==='low'
 const street=parts.filter(p=>p.use!=='outskirts')
 const outskirts=parts.filter(p=>p.use==='outskirts')
 for(const stage of [1,2]){
  const range=stage===1?(low?390:560):(low?68:96)
  if(capital&&(stage===2||low)){
   // The causeway is long and its detail is all in the middle tier.
   // Counting it twice keeps the wharf's fittings resident at the palace.
   const list=stage===2?(!low?parts:street).filter(p=>p.type!=='bridge'&&!p.standard):street
   ward(site,list.filter(p=>p.z>-120),stage,range)
   ward(site,list.filter(p=>p.z<=-120),stage,range)
  }else ward(site,!low&&outskirts.length?parts:street,stage,range)
  // The great hall is only furnished for whoever can see in at the doors.
  ward(site,inner,stage,stage===1?(low?85:120):(low?22:34)).inner=true
  if(low&&stage===1&&outskirts.length)ward(site,outskirts,stage,210)
 }
 for(const p of parts)if(p.dwelling){
  ward(site,[{...p,type:'dwelling',home:p}],1,19).inner=true
  site.lamps.push({type:'hearth',x:p.x+p.inside.desk,z:p.z+.28,y:p.y+1.22})
 }
 return site
}

export function makePorts(scene,chart,quality='balanced',renderer=null){
 // Who in this town is being spoken to. A talk about a task is named after the
 // town as well: west.market.
 const spoken=(g,port)=>{const who=g?.mode==='dialog'?String(g.talking||''):'';return who.startsWith(port.id+'.')?who.slice(port.id.length+1):who||null}
 const sites=new Map(),{palette,clock}=pigments()
 const reach=quality==='high'?9500:quality==='low'?4600:7500
 const stage=renderer?.gpu?sceneStage(scene,renderer):null
 // Even an inland start should prepare the harbour shaders.
 if(stage){
  const b=new Mason()
  for(const [key,m] of Object.entries(palette))if(!m.transparent)b.box(key,0xffffff,0,0,0,1,1,1)
  for(const m of b.finish(palette).children)if(solid(m))stage.warm(m.geometry,m.material)
  warmGoods(stage)
 }
 // Keep a constant light count. The street's lanterns are on the lamp map, the
 // same from any distance. This one is the inn's fire by day, when that is out.
 const lamp=new T.PointLight(0xffab5c,0,12)
 lamp.name='Lantern pool'
 scene.add(lamp)
 const budget=quality==='low'?1.6:2.1,day={value:1}
 const bodies=[],throng=makeThrong(scene,{quality,renderer})
 // Everybody within arm's reach or so, for whoever is walking there.
 const near=(x,z,r=3)=>{
  bodies.length=0
  for(const [port,site] of sites){
   if(!site.root.visible||hypot(port.landX-x,port.landZ-z)>470)continue
   const at=site.d.local(x,z)
   for(const b of site.bustle?.near(x,z,r)||[])bodies.push({...b,who:b.who||b,port:port.id})
   for(const q of site.people){const {position:p}=q.group;if(q.group.visible&&Math.abs(p.x-at.x)<r&&Math.abs(p.z-at.z)<r&&!q.down)bodies.push({...site.d.world(p.x,p.z),y:p.y,r:.3,who:q,port:port.id})}
  }
  return bodies
 }
 const site=id=>{for(const [port,s] of sites)if(port.id===id)return s}
 // Start the actual ward jobs. On a quick click landing() takes over at
 // the next building. No clocks, trades, or simulated visitors run here.
 function* prepare(x,z){
  const port=chart.ports.find(p=>hypot(p.landX-x,p.landZ-z)<400)
  if(!port)return
  const s=settlement(scene,chart,port,quality),{d,people}=s,eye=d.local(x,z)
  sites.set(port,s)
  yield
  if(hypot(port.landX-x,port.landZ-z)<165){
   for(let i=0;i<d.npc.length;i++){
    const who=actor(s,i,palette)
    people.push(who)
    if(hypot(d.npc[i].x-x,d.npc[i].z-z)<24)who.outfitted()
    yield
   }
  }
  if(hypot(port.landX-x,port.landZ-z)<165){
   s.bustle=makeBustle(s,throng)
   yield* s.bustle.prepare()
  }
  for(const w of s.wards){
   w.group.visible=w.center.distanceToPoint(w.point.set(eye.x,eye.z))<w.range
   if(!w.group.visible)continue
   w.job=bake(w.group,d,w.parts,w.stage,palette,w.fx)
   do{w.done=w.job.next().done;yield}while(!w.done)
  }
  // A cache lookup may have added the face and clothes to the queue
  // after the first call. Give the people on the pier priority again.
  for(const [i,who] of people.entries())if(hypot(d.npc[i].x-x,d.npc[i].z-z)<24)who.outfitted()
  mergeStatic(s,stage)
  yield
  s.fleet=moor(s,palette,s.l)
  // Let Three measure the boats at their berths. An identity matrix
  // for every hull would leave the whole fleet culled at the origin.
  s.fleet.update(0,eye)
  yield
 }
 // At full sail the inn, walkers and named residents used to plan
 // their first journeys in the same frame at the edge of the street.
 // Fill their existing route caches without moving anyone or running
 // any of the interactions that belong to an actual visit.
 function* prepareStreet(site,g){
  yield* prepareAttendance(site.d,g.w.time,g.w.province?.justice)
  for(const person of site.people)if(person.route){person.route(g.w);yield}
  site.bustle=makeBustle(site,throng)
  yield* site.bustle.prepare(g)
 }
 // During the first draw, a nearby actor can still be an empty triangle.
 // Wait for a colour submission in view and a sewn body behind the player.
 const centre=new T.Vector3(),clip=new T.Matrix4(),frustum=new T.Frustum()
 function arrived(q,camera,wait){
  let complete=true
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  function ready(actor,x,y,z){
   if(hypot(x-q.x,z-q.z)>12||Math.abs(y-q.y)>12)return true
   if(wait&&actor.outfitted&&!actor.outfitted())complete=false
   if(actor.ready())return true
   return actor.prepared()&&!frustum.containsPoint(centre.set(x,y+1,z))
  }
  for(const [port,site] of sites){
   if(!site.root.visible||hypot(q.x-port.landX,q.z-port.landZ)>470)continue
   for(let i=site.people.length;i<site.d.npc.length;i++){
    const n=site.d.npc[i]
    if(hypot(n.x-q.x,n.z-q.z)<=12)complete=false
   }
   for(const actor of site.people)if(actor.group.visible){
    const p=actor.group.position,{x,z}=site.d.world(p.x,p.z)
    if(!ready(actor,x,p.y,z))complete=false
   }
  }
  for(const actor of throng.feet())if(!ready(actor,actor.x,actor.y,actor.z))complete=false
  return complete
 }
 const person=(id,index)=>{const s=site(id),q=s?.people[index];if(!q)return null;const {position:p}=q.group;return {...s.d.world(p.x,p.z),y:p.y,visible:q.group.visible,actor:q}}
 let now=0
 const struck=m=>{const s=site(m.port),q=s?.people[m.index];if(!q?.group.visible)return null;const done=q.strike(s.d.local(m.from.x,m.from.z),m.tool,now,m.wound);return done&&{done,women:q.women,...person(m.port,m.index)}}
 const update=(dt,camera,g,helm)=>landing(dt,camera,g,helm,false).next().value
 function* landing(dt,camera,g,helm,slice=true){
  const {x,z}=camera.position,t=g.clock,defer=!!update.defer,approach=g.soar?.approach||helm?.bowAhead
  clock.value=t%3600;now=t
  day.value=g.day??1
  // Candlelight pales against a bright day, and has the windows to itself at night.
  const candle=1-T.MathUtils.smoothstep(day.value,.12,.71)
  palette.lit.emissive.setRGB(3.5*candle,1.55*candle,.48*candle)
  // Coloured glass is only ever as bright as the day behind it.
  const sky=day.value*(1-.45*(g.weather?.storm||0)),bright=.035+1.5*sky**1.4;palette.stained.color.setRGB(bright,bright*.985,bright*.95);palette.shaft.color.setScalar(max(0,sky-.12)*1.15*(1-.6*(g.weather?.rain||0)))
  candles(day.value,t)
  const start=performance.now()
  let lightTarget=null,lightRange=14
  const jobs=[]
  let closest=null,least=760
  for(const port of chart.ports){
   const distance=hypot(port.landX-x,port.landZ-z)
   let site=sites.get(port)
   // Use the closest point on the approach so that a pier between
   // us and the projected bow stays in the queue until we pass it.
   let lead=approach
   if(approach&&helm?.bowAhead===approach){
    const dx=approach.x-x,dz=approach.z-z
    const f=Math.min(1,((port.landX-x)*dx+(port.landZ-z)*dz)/Math.max(1,dx*dx+dz*dz))
    lead=f>0?{x:x+dx*f,z:z+dz*f}:null
   }
   const target=lead?hypot(port.landX-lead.x,port.landZ-lead.z):Infinity
   const range=Math.min(distance,target)
   if(range>reach){
    if(site?.staged)unmerge(site)
    if(site?.outlined){site.outline.show(false);site.outlined=false}
    if(site?.root.visible)for(const w of site.wards)w.stones?.show(false)
    if(site){site.root.visible=false;site.root.matrixWorldAutoUpdate=false}
    if(site&&range>reach+300){
     unmerge(site)
     for(const w of site.wards){w.stones?.remove();clear(w.group)}
     disposeWharf(site)
     site.outline?.remove()
     scene.remove(site.root)
     sites.delete(port)
    }
    continue
   }
   if(!site){
    site=settlement(scene,chart,port,quality)
    sites.set(port,site)
   }
   const {d,wards,people}=site
   site.root.visible=true;site.root.matrixWorldAutoUpdate=true
   if(distance<least){least=distance;closest=d}
   const eye=d.local(x,z),arrival=target<reach?d.local(lead.x,lead.z):null
   // On first entry the loading screen is still up. Finish the visible
   // streets on this pier before handing control to the player. Later
   // approaches retain the normal per-frame streaming budget.
   const first=helm?.firstLanding&&distance<480||helm?.yard&&!site.fleet&&distance<190
   for(const w of wards){
    const here=w.center.distanceToPoint(w.point.set(eye.x,eye.z))
    const there=arrival?w.center.distanceToPoint(w.point.set(arrival.x,arrival.z)):Infinity
    const delta=Math.min(here,there)
    const active=delta<w.range
    w.group.visible=active
    if(active&&w.done&&w.fx.homes){
     if(w.fx.openDoors)for(const door of w.fx.openDoors){
      const p=door.home,r=Math.min(site.bustle?.visits?.get(p.seed)??Infinity,hypot(eye.x-p.x,eye.z-p.z-p.d/2))
      const angle=-1.53*(1-T.MathUtils.smoothstep(r,1.6,3.1))
      if(angle!==door.angle){door.turn(angle);door.angle=angle}
     }
     const answer=g.doorstep?.answer?.()
     const turn=answer&&w.fx.homes.get(answer.o.seed)
     if(w.ajar&&w.ajar!==turn)w.ajar(0)
     if(turn)turn(.71*T.MathUtils.smoothstep(Math.min(answer.elapsed,5-answer.elapsed),0,.62))
     w.ajar=turn
     returning(w.fx,site.bustle?.visits,turn,dt)
     for(const detail of w.fx.hinges||[])detail(eye)
    }
    if(active&&w.fx.wares?.isGroup){
     const open=stallsOpen(g.w?.time??t)
     w.fx.wares.visible=open
     if(w.fx.covers)w.fx.covers.visible=!open
    }
    if(!active&&delta>w.range*1.35&&w.job){
     unmerge(site)
     w.stones?.remove();w.stones=null
     clear(w.group);w.ajar=null;w.job=null;w.done=false;w.fx={}
    }
    if(active&&!w.done){
     w.job??=bake(w.group,d,w.parts,w.stage,palette,w.fx)
     if(first){
      do{w.done=w.job.next().done;if(slice)yield}while(!w.done)
     }else if(there<w.range||!g.soar?.on||camera.position.y<200){
      jobs.push({w,priority:helm?.bowAhead?here+w.stage*80:(there<w.range?0:reach)+delta+w.stage*80})
     }
    }
   }
   if(port.id==='veil'&&wards[0].done&&(distance<105||site.snappers))penLife(site,t,dt,eye,seasonAt(g.w).ice>.25)
   if(range<650&&wards[0].done){
    if((port.id==='powder'||port.id==='elm')&&range<260)(site.slip??=slipWork(site,palette))(g)
    if(port.id==='crown'){
     if(!site.ice){
      site.ice=wallIce(d)
      site.root.add(site.ice.store,site.ice.rim)
     }
     site.ice.rim.visible=seasonAt(g.w).ice>.25
    }
    if(!site.fleet&&(first||performance.now()-start<budget))site.fleet=moor(site,palette,site.l)
    if(site.fleet){
     site.wind=windAt(g.w?.time??t).yaw
     site.fleet.update(g.w?.time??t,eye,g.w,camera,g.seaWave,chart)
     if(site.hoist===undefined)site.hoist=hoist(site,palette)
     site.hoist?.update(g.w?.time??t,g.sound)
     if(distance<440)site.flock??=gulls(site,clock,day)
     site.flock?.update(t,eye,camera)
     site.charter??=charter(site,palette)
     if(port.id==='powder'){
      site.vane??=windVane(site,palette)
      if(site.vane)site.vane.rotation.y=Math.PI-site.wind+d.yaw
     }
     if(port.id==='oak'){
      site.mill??=millSails(site,palette)
      site.mill.rotation.z=-.29*t+.15*cos(t*.51)
     }
    }
   }else if(site.fleet&&distance>720)disposeWharf(site)
   const street=port.kind==='capital'?435:165,count=d.npc.length+d.paths.length+site.vendors.length
   // On a fast approach the stallholders and walkers need the same
   // head start as the three people on the quay. Still build one at a time.
   if(helm?.bowAhead&&target<street+200&&distance>=street)prepareRounds(d)
   const expected=helm?.bowAhead?count:d.npc.length
   if(target<(helm?.bowAhead?street+75:165)&&distance>=street&&people.length<expected&&(helm?.bowAhead||wards[0].done&&performance.now()-start<budget)){
    const next=actor(site,people.length,palette)
    if(helm?.bowAhead)next.clothed=next.fitAhead()
    people.push(next)
   }else if(helm?.bowAhead&&target<street+75&&distance>=street){
    const waiting=people.find(o=>!o.clothed)
    if(waiting)waiting.clothed=waiting.fitAhead()
    if(g.w&&distance<street+200&&(!site.bustle||site.streetJob)&&performance.now()-start<budget){
     site.streetJob??=prepareStreet(site,g)
     if(site.streetJob.next().done)site.streetJob=null
    }
   }
   if(distance<street){
    site.streetJob=null
    if(wards[0].done&&(first||(!defer||target<165)&&performance.now()-start<budget)){
     const target=first?count:Math.min(count,people.length+1)
     while(people.length<target){people.push(actor(site,people.length,palette));if(slice)yield}
    }
    if(g.w){
     const now=g.w.time,role=spoken(g,port),index=role?d.npc.findIndex(n=>n.role===role):-1
     if(index>=0&&(!(site.greet>now)||index!==site.listener)){
      g.report?.('justice',{op:'greet',key:townKey(port.id,index)})
      site.listener=index;site.greet=now+3.5
     }
     attend(d,now,'',g.w.province?.justice)
     site.room=quayRoom(d,g.w,site.vendors,g.players)
    }
    const seen=g.parley?.busy?d.local(g.parley.eyes.x,g.parley.eyes.z):eye,talking=spoken(g,port)
    for(let i=0;i<people.length;i++){
     const key=townKey(port.id,i),c=g.w?.province?.casualties?.[key],next=g.w?.province?.successors?.[key]||0
     let person=people[i]
     if(c&&absent(g.w,key)){person.group.visible=false;person.group.matrixWorldAutoUpdate=false;continue}
     if(person.successor!==next){
      person.group.removeFromParent();person.dispose()
      person=people[i]=actor(site,i,palette,next)
     }
     person.animate(t,seen,talking,g)
     if(person.group.visible){
      const p=person.group.position,w=d.world(p.x,p.z)
      g.population?.track(key,person.profile,person.group,w.x,p.y,w.z,person.group.rotation.y-d.yaw)
     }
    }
    if(g.w&&distance<165){
     site.shops??=d.shops.map(l=>storefront(site,l,palette))
     site.open??=new Set()
     site.open.clear()
     for(const [i,o] of site.shops.entries()){
      const l=d.shops[i],seen=o.update(dt,eye,g.w)
      if(!seen)continue
      site.open.add(l.shop.id)
      const q=shopPoint(l,0,l.shop.counters[0].z+1.28)
      lightRange=0
      lightTarget={...d.world(q.x,q.z),y:l.y+2.28,shop:true}
     }
    }
    if(slice)yield
    if(people.length===count){
     if(d.spring)site.well??=waterWell(site,palette)
     site.bustle??=makeBustle(site,throng)
     site.bustle.update(dt,g.w?.time??t,seen,first,g)
    }
    for(const fire of site.lamps){
     if(fire.type!=='hearth')continue
     const range=hypot(eye.x-fire.x,eye.z-fire.z)
     if(range<lightRange){
      lightRange=range
      lightTarget={...d.world(fire.x,fire.z),y:fire.y+.94}
     }
    }
   }else{
    for(const person of people){person.group.visible=false;person.group.matrixWorldAutoUpdate=false}
   }
   mergeStatic(site,stage)
   if(stage){
    // Detail comes in many streams. Keep a whole street behind the
    // silhouette until its last wall has an index count on the GPU.
    const base=wards[0]
    const ready=base.group.visible&&base.done&&base.stones?.ready
    if(!ready&&!site.outline&&!first&&!renderer.late?.all)site.outline=outline(site,palette,stage)
    const use=!!site.outline&&!ready
    if(site.outline&&site.outlined!==use)site.outline.show(use)
    site.outlined=use
    site.root.userData.quayReady=!!ready||use&&site.outline.ready
    for(const w of wards){
     const shown=ready&&w.group.visible&&w.done&&w.stones?.ready
     w.stones?.show(!!shown)
     if(w.done)w.group.visible=!!shown
    }
    site.staged?.show(!!ready)
    if(site.merged)site.merged.visible=!!ready
   }
  }
  wearTown(closest);lightStreet(least<360?closest:null,g.w?.time??t)
  if(slice)yield
  g.population??=population(throng)
  g.population.update(g,camera.position)
  throng.update.hurry=!!helm?.firstLanding||!!renderer?.late?.people;throng.update.defer=defer&&!throng.update.hurry
  throng.update(dt,camera,g.w?.time??t,null,g.w?.province?.casualties)
  g.hatchLamps=closest&&least<240?(closest.hatchLamps??=closest.lots.filter(p=>p.type==='lamp').map(p=>({
   ...closest.world(p.x+(p.x>0?-.54:.54),p.z),y:p.y+(p.standard?3.54:2.62),
   foot:{...closest.world(p.x+(p.x>0?-.26:.26),p.z),y:p.y}
  }))):null
  if(lightTarget){
   lamp.position.set(lightTarget.x,lightTarget.y,lightTarget.z)
   lamp.intensity=(1-T.MathUtils.smoothstep(lightRange,7,14))*(lightTarget.shop?12:6.4-3.6*(g.lamps?.dark||0))*(1+.09*sin(11*t)+.03*cos(22*t))
  }else lamp.intensity=0
  // Redrawing the sun can defer the crowd every frame on approach.
  // Give the street itself a small turn even then.
  if(jobs.length){
   const until=performance.now()+(defer&&!approach ? .65 : budget)
   jobs.sort((a,b)=>a.priority-b.priority)
   for(const {w} of jobs){
    while(!w.done){
     if(performance.now()>until)return
     w.done=w.job.next().done
     // mergeStatic has already run. Avoid compiling and uploading these
     // meshes for a single ordinary draw before it takes them next tick.
     if(stage&&w.done)w.group.visible=false
    }
   }
  }
 }
 // Everybody in the street who has no name of their own.
 const crowd=id=>{const s=site(id);return s?.bustle?s.bustle.here.filter(h=>h.seen).map(h=>({...s.d.world(h.x,h.z),y:h.y,a:h.a-s.d.yaw,h,at:()=>({...s.d.world(h.x,h.z),y:h.y})})):[]}
 // The inns: rooms the sky does not reach into.
 const rooms=eye=>{
  const out=[]
  for(const [port,s] of sites){
   if(!s.root.visible||hypot(port.landX-eye.x,port.landZ-eye.z)>300)continue
   for(const l of s.d.lots)if(l.inside){const p=s.d.world(l.x,l.z);if(hypot(p.x-eye.x,p.z-eye.z)<90)out.push({x:p.x,z:p.z,a:-s.d.yaw-(l.a||0),w:l.w/2-.2,d:l.d/2-.2,y0:l.y-.3,y1:l.y+l.inside.ceiling,gable:l.great?l.great.rise:0,pane:l.great?.pane||0})}
  }
  return out
 }
 // The drawn plans of whatever stands about here.
 const plans=()=>[...sites.values()].filter(s=>s.root.visible).map(s=>s.d)
 if(import.meta.env?.VITE_DIAG)update.landingState=id=>{
  const s=site(id)
  if(!s)return null
  const wards=s.wards.filter(w=>w.stage===0||w.stage===1&&w.range>=390)
  const built=wards.filter(w=>w.done&&(!stage||w.stones?.ready)).length
  return {built,wards:wards.length,locals:s.d.npc.length+s.d.paths.length+s.vendors.length}
 }
 const pending=()=>{
  if(stage?.pending&&!stage.hidden)return true
  for(const s of sites.values())if(s.root.visible&&s.wards.some(w=>w.group.visible&&!w.done))return true
  return false
 }
 const pick=visit=>{
  for(const site of sites.values()){
   site.staged?.pick(visit)
   for(const w of site.wards)w.stones?.pick(visit)
  }
 }
 return Object.assign(update,{palette,prepare,landing,arrived,near,rooms,plans,pending,pick,changed:stage?.changed,person,vendor:id=>{const s=site(id),i=s?.vendors.findIndex(v=>v.host)??-1;return i<0?-1:s.d.npc.length+s.d.paths.length+i},crowd,struck,throng,count:()=>{let n=0;for(const s of sites.values())n+=s.bustle?.count()||0;return n}})
}
