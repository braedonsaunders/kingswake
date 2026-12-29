import * as T from 'three'
import {transcoder} from './surfaces.js'
import {asset} from './asset.js'
import {enqueue,PRI} from './streamQueue.js'
import {relief,onTable,offTable,flagged} from '../shared/quayRooms.js'
import {placeAt,places} from '../shared/gazetteer.js'
import {sites} from '../shared/sites.js'
import {echoes} from '../shared/echoes.js'
// The whole lake on a table. Look at any of it and it says what it is. Every
// place a player has found has a brass pin in it. The bone ones are places that
// nobody has told them about yet, and those are the good ones.
const {hypot,sin,cos,round,abs,max,min,atan2,PI}=Math,Y=.915
const flags={haven:0x4f87a8,wood:0x5f8a45,marsh:0x8a9a5a,fort:0xa03a34,market:0xd39a3a,glass:0x4fb0a4,abbey:0xe8e2d0,forge:0xc2622e,capital:0x7a3f8a}
let picture,shape
async function load(){
 const read=()=>enqueue({key:'lake:model-bin',priority:PRI.TOWN,afterCurtain:true,track:true,run:async()=>{const r=await fetch(asset('/lake/model.bin'));if(!r.ok)throw Error('no model');return new Uint8Array(await r.arrayBuffer())}})
 picture??=enqueue({key:'lake:model-ktx',priority:PRI.TOWN,afterCurtain:true,track:true,run:()=>transcoder().loadAsync('/lake/model.ktx2')}).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})
 shape??=read()
 return Promise.all([picture,shape])
}
// The heights as one skin, with an edge to it where it was sawn off.
function* skin(h){
 const {nx,nz,w,d,k,lift}=relief,n=nx*nz,ring=[];for(let i=0;i<nx;i++)ring.push(i);for(let j=1;j<nz;j++)ring.push(j*nx+nx-1);for(let i=nx-2;i>=0;i--)ring.push((nz-1)*nx+i);for(let j=nz-2;j>=0;j--)ring.push(j*nx)
 const pos=new Float32Array((n+ring.length*2)*3),uv=new Float32Array((n+ring.length*2)*2),nor=new Float32Array((n+ring.length*2)*3),idx=new Uint32Array((nx-1)*(nz-1)*6+(ring.length-1)*6),e=w/(nx-1),s=k*lift,at=(i,j)=>h[min(nz-1,max(0,j))*nx+min(nx-1,max(0,i))]*s
 for(let j=0;j<nz;j++){for(let i=0;i<nx;i++){
  const p=j*nx+i,a=at(i-1,j)-at(i+1,j),b=at(i,j-1)-at(i,j+1),l=hypot(a,2*e,b)
  pos.set([i/(nx-1)*w-w/2,h[p]*s,j/(nz-1)*d-d/2],p*3);uv.set([i/(nx-1),j/(nz-1)],p*2);nor.set([a/l,2*e/l,b/l],p*3)
 }if(j%35===34)yield}
 let q=0;for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,c=a+nx;idx[q++]=a;idx[q++]=c;idx[q++]=a+1;idx[q++]=a+1;idx[q++]=c;idx[q++]=c+1}
 for(const [r,p] of ring.entries()){const t=n+r*2,j=p/nx|0,i=p%nx,N=j===nz-1?[0,0,1]:j===0?[0,0,-1]:i===0?[-1,0,0]:[1,0,0]
  for(const f of [0,1]){pos.set([pos[p*3],f?-.05:pos[p*3+1],pos[p*3+2]],(t+f)*3);uv.set([uv[p*2],uv[p*2+1]],(t+f)*2);nor.set(N,(t+f)*3)}
  if(r){const a=t-2;idx.set([a,t,a+1,t,t+1,a+1],q);q+=6}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setIndex(new T.BufferAttribute(idx,1));return g
}
export function makeLake(room,g,{card}){
 const {root,plan}=room,top=new T.Group();top.position.set(plan.table.x,Y,plan.table.z);root.add(top)
 let heights=null,dead=false,job=null,mesh=null;const own=[]
 const keep=o=>(own.push(o),o)
 const up=(x,z)=>{if(!heights)return 0;const i=min(relief.nx-1,max(0,round((x-relief.x0)/(relief.x1-relief.x0)*(relief.nx-1)))),j=min(relief.nz-1,max(0,round((z-relief.z0)/(relief.z1-relief.z0)*(relief.nz-1))));return heights[j*relief.nx+i]*relief.k*relief.lift}
 load().then(([map,h])=>{
  if(dead)return
  heights=h
  const m=keep(new T.MeshStandardMaterial({name:'The lake, on a table',map,roughness:.9,metalness:0,color:0xf2ece0}))
  // The water is a poured varnish, and shines. The land is paint, and does not.
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.93,.16,smoothstep(.0,.05,sampledDiffuseColor.b-sampledDiffuseColor.r));')}
  const it=skin(h);job=()=>{const r=it.next();if(!r.done)return;job=null;mesh=new T.Mesh(keep(r.value),m);mesh.receiveShadow=true;top.add(mesh);pins()}
 },e=>console.warn('No model',e.message))
 // --- pins --------------------------------------------------------------------
 const metal=keep(new T.MeshStandardMaterial({name:'Pins',metalness:.75,roughness:.32})),cloth=keep(new T.MeshStandardMaterial({name:'Pin flags',roughness:.9,side:T.DoubleSide}))
 const shaft=keep(new T.CylinderGeometry(.0011,.0008,1,6).translate(0,.5,0)),bead=keep(new T.SphereGeometry(1,14,10)),flag=keep(new T.BufferGeometry());flag.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.036,-.0085,.003,0,-.019,0,.018,-.004,.0035,.018,-.0145,.0035],3));flag.setIndex([0,2,3,2,4,3,3,4,1]);flag.computeVertexNormals()
 const inside=o=>o.x>relief.x0+300&&o.x<relief.x1-300&&o.z>relief.z0+300&&o.z<relief.z1-300
 const list=[]
 for(const p of g.ports||[])list.push({kind:'town',id:p.id,name:p.name,x:p.x,z:p.z,o:p})
 for(const s of sites)if(!s.small&&inside(s))list.push({kind:'site',id:s.id,name:s.name,x:s.x,z:s.z,o:s})
 for(const e of echoes)if(e.stand&&inside({x:e.sx,z:e.sz}))list.push({kind:'echo',id:e.id,name:e.title||e.name,x:e.sx,z:e.sz,o:e})
 let staves,beads,cloths,seen=''
 const found=q=>q.kind==='town'||(q.kind==='site'?g.p.sights:g.p.echoes)?.includes(q.id)
 const M=new T.Matrix4(),C=new T.Color(),Q=new T.Quaternion(),tall=q=>q.kind==='town'?.066:found(q)?.04:.03
 function pins(){
  staves=new T.InstancedMesh(shaft,metal,list.length);beads=new T.InstancedMesh(bead,metal,list.length);const ports=list.filter(q=>q.kind==='town');cloths=new T.InstancedMesh(flag,cloth,ports.length)
  for(const m of [staves,beads,cloths]){m.frustumCulled=false;top.add(m)}
  ports.forEach((q,i)=>cloths.setColorAt(i,C.set(flags[q.o.kind]||0x4f87a8)));stick()
 }
 function stick(){
  const now=[g.p.sights?.length,g.p.echoes?.length].join();if(now===seen||!staves)return;seen=now;let n=0
  list.forEach((q,i)=>{const [u,v]=onTable(q.x,q.z),y=up(q.x,q.z),h=tall(q),f=found(q),hide=q.kind==='echo'&&!f,r=hide?0:q.kind==='town'?.0052:f?.0042:.0036;q.u=u;q.v=v;q.y=y+h;q.hide=hide
   staves.setMatrixAt(i,M.compose(new T.Vector3(u,y,v),Q,new T.Vector3(1,hide?.0001:h,1)));staves.setColorAt(i,C.set(0x9a8a6a));beads.setMatrixAt(i,M.compose(new T.Vector3(u,y+h,v),Q,new T.Vector3(r,r,r)));beads.setColorAt(i,C.set(q.kind==='echo'?0x4f8fd0:f?0xf0b552:0xe9dfca))
   if(q.kind==='town')cloths.setMatrixAt(n++,M.compose(new T.Vector3(u,y+h,v),Q,new T.Vector3(1,1,1)))})
  for(const m of [staves,beads,cloths]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 // --- where you are, and where you are pointing --------------------------------------
 const ring=(r,t,c,glow)=>{const m=new T.Mesh(keep(new T.TorusGeometry(r,t,6,40).rotateX(PI/2)),keep(new T.MeshBasicMaterial({name:'Marker',color:c,transparent:true,opacity:glow,depthWrite:false})));top.add(m);return m}
 const here=ring(.016,.0013,0xff6a48,.95),point=ring(.012,.0011,0xffe9b8,.95),pinned=ring(.02,.0012,0x8fe0d4,.9);point.visible=pinned.visible=false
 const boat=new T.Mesh(keep(new T.ConeGeometry(.0055,.02,5).rotateX(-PI/2)),keep(new T.MeshStandardMaterial({name:'Little ship',color:0xc4402c,roughness:.6})));top.add(boat)
 const ray=new T.Vector3(),o=new T.Vector3(),turn=new T.Quaternion();let at=null,was='',spoken=0
 const way=(x,z)=>{const q=g.walker,d=hypot(x-q.x,z-q.z);return (d>950?(d/1000).toFixed(d<9950?1:0)+' km ':round(d/50)*50+' m ')+['north','north-east','east','south-east','south','south-west','west','north-west'][round(atan2(x-q.x,q.z-z)/PI*4+8)%8]}
 // What is there, for somebody looking along their finger.
 function read(u,v){
  const [x,z]=offTable(u,v);let best=null,d=1
  for(const q of list){if(q.hide)continue;const e=hypot(q.u-u,q.v-v)/(q.kind==='town'?.04:.026);if(e<d){d=e;best=q}}
  if(best){
   const f=found(best);if(best.kind==='town')return {key:best.id,name:best.name,kind:'Town',x:best.x,z:best.z,u:best.u,v:best.v,line:flagged[best.id]||''}
   if(best.kind==='echo')return {key:best.id,name:best.name,kind:'A true story',x:best.x,z:best.z,u:best.u,v:best.v,line:'You have stood there, and seen it.'}
   return f?{key:best.id,name:best.name,kind:best.o.kind,x:best.x,z:best.z,u:best.u,v:best.v,line:best.o.line||''}
    :{key:best.id,name:'A bone pin',kind:'Not found yet',x:best.x,z:best.z,u:best.u,v:best.v,line:g.p.heard?.includes(best.id)&&best.o.rumour||'There is no name on this one. Somebody has been there, and will not say.',mark:'Whatever the bone pin is'}
  }
  const p=placeAt(x,z,1);if(p)return {key:p.id,name:p.name,kind:{isle:'Island',bay:'Bay',cape:'Point',rock:'Shoal',river:'River mouth',falls:'Falls',narrows:'Narrows',cliff:'Cliff',beach:'Beach',stream:'River',lake:'Lake'}[p.kind]||'',x:p.x,z:p.z,u,v,line:p.note||'',free:true}
  const s=g.shore?.sounding?.(x,z),h=g.shore?.height?.(x,z)??1
  if(h<0&&s>0)return {key:'deep'+round(s),name:'Open water',kind:'',x,z,u,v,line:s<1.6?'You could stand up in that. Most of this lake, you could nearly stand up in.':s>40?round(s)+' metres. It is the deepest hole in the lake.':'About '+round(s)+' metres.',free:true}
  let near=null,D=9e9;for(const p of places)if(p.weight>1){const e=hypot(p.x-x,p.z-z);if(e<D){D=e;near=p}}
  return {key:'land'+near.id,name:'Behind '+near.name,kind:'',x,z,u,v,line:h>120?'High ground, '+round(h)+' metres over the lake.':'Woods, mostly.',free:true}
 }
 function update(dt,camera,t){
  if(job)job();if(!mesh)return
  stick()
  const w=g.walker,ship=g.p.ship,[u,v]=onTable(w.x,w.z),k=1+.35*(t*.9%1);here.position.set(u,up(w.x,w.z)+.004,v);here.scale.setScalar(k);here.material.opacity=.95*(1-(t*.9%1)*.75)
  if(ship){const [a,b]=onTable(ship.x,ship.z);boat.position.set(a,.006,b);boat.rotation.y=-ship.yaw}
  const m=g.lakePin;pinned.visible=!!m&&inside(m);if(pinned.visible){const [a,b]=onTable(m.x,m.z);pinned.position.set(a,up(m.x,m.z)+.004,b)}
  // From the eye, along the look, to the level of the water.
  at=null
  if(g.mode==='play'&&w&&!g.parley?.busy){
   top.worldToLocal(o.copy(camera.position));ray.set(0,0,-1).applyQuaternion(camera.quaternion).applyQuaternion(top.getWorldQuaternion(turn).invert())
   if(ray.y<-.05){const s=(.012-o.y)/ray.y,x=o.x+ray.x*s,z=o.z+ray.z*s;if(s>0&&s<5&&abs(x)<relief.w/2-.01&&abs(z)<relief.d/2-.01)at=read(x,z),at.at=[x,z]}
  }
  point.visible=!!at
  if(at){
   const [x,z]=at.free?at.at:[at.u,at.v];point.position.set(x,up(...offTable(x,z))+.005,z)
   const key=at.key+(g.lakePin?.x===at.x);if(key!==was){was=key;card({name:at.name,kind:at.kind,line:at.line,note:way(at.x,at.z)+' of here'});if(g.clock-spoken>.12){spoken=g.clock;g.sound?.play('mark',.12)}}
  }else if(was){was='';card(null)}
 }
 const near=()=>at?{v:1.2,text:g.lakePin&&hypot(g.lakePin.x-at.x,g.lakePin.z-at.z)<60?'Take the pin out of your chart':'Mark it on your chart',go(){
  if(g.lakePin&&hypot(g.lakePin.x-at.x,g.lakePin.z-at.z)<60){g.lakePin=null;g.sound?.play('mark',.5);return g.note('Off the chart')}
  g.lakePin={name:at.mark||at.name,x:at.x,z:at.z};g.sound?.play('mark',.8);g.note((at.mark||at.name)+'  ·  Marked, '+way(at.x,at.z)+' of here')}}:null
 return {update,near,state:()=>({ready:!!mesh,at:at&&{name:at.name,key:at.key},marked:g.lakePin?.name,pins:list.filter(q=>!q.hide).length}),dispose(){dead=true;card(null);for(const m of [staves,beads,cloths])m?.dispose();for(const q of own)q.dispose()}}
}
