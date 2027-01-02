// Keep the smith's actual blade, haft, shield or sleeve. The marks of
// its first owner form one extra mesh shared by copies of that find.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,PI}=Math
const made=new Map(),metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.35})
const honey=0xe7af48,bronze=0xa05c29,bone=0xffe3b2,ink=0x392419,steel=0x89959e
function casting(k){
 const parts=[]
 function place(shape,c,x=0,y=0,z=0){
  const g=shape.index?shape.toNonIndexed():shape
  g.translate(x,y,z)
  const n=g.attributes.position.count,a=new Float32Array(n*3),color=new T.Color(c)
  for(let i=0;i<n;i++)color.toArray(a,i*3)
  g.setAttribute('color',new T.BufferAttribute(a,3))
  parts.push(g)
 }
 const bead=(c,x,y,z,r,w=r,h=r)=>place(new T.SphereGeometry(1,12,8).scale(r,w,h),c,x,y,z)
 const band=(c,z,r,t)=>place(new T.TorusGeometry(r,t,6,20),c,0,0,z)
 function wire(c,r,...points){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  place(new T.TubeGeometry(path,points.length*3,r,6),c)
 }
 if(k==='bite'||k==='haftBite'){
  // A claw setting on both faces of the ricasso. The axe carries the
  // same stone in a ferrule around its haft, just above the hand.
  const axe=k==='haftBite',z=axe?-.21:-.155
  if(axe)for(const side of [-1,1])band(honey,z+.026*side,.026,.005)
  for(const s of [-1,1]){
   const x=s*(axe?.027:.014)
   bead(bronze,x*.65,0,z,.014,.021,.037)
   place(new T.OctahedronGeometry(1).scale(.016,.017,.033),0xff2447,x,0,z)
   for(const j of [-1,1]){
    wire(honey,.003,[x,j*.003,z+.029],[x,j*.019,z],[x,j*.002,z-.04])
    if(!axe)wire(honey,.0028,[x,j*.002,z-.04],[s*.009,j*.009,z-.066],[s*.009,0,z-.135])
   }
  }
 }else if(k==='lining'){
  // The ivory antler pin holds the two ends of a winter collar.
  for(const s of [-1,1]){
   wire(bronze,.013,[0,.209,-.183],[s*.107,.258,-.158],[s*.161,.306,-.08],[s*.149,.335,.029])
   wire(bone,.009,[0,.202,-.199],[s*.045,.217,-.192],[s*.083,.269,-.175],[s*.067,.303,-.17])
   wire(bone,.006,[s*.056,.231,-.19],[s*.114,.258,-.166],[s*.126,.286,-.149])
   bead(0x60fff2,s*.051,.215,-.197,.01)
  }
  bead(honey,0,.205,-.18,.043,.052,.025)
  place(new T.OctahedronGeometry(1).scale(.031,.045,.017),0x62ffff,0,.204,-.204)
 }else if(k==='cuffKnot'){
  for(let i=0;i<3;i++)place(new T.TorusGeometry(.064,i===1?.005:.0026,6,22).rotateX(PI/2),i===1?0x62ffff:bone,0,.115+.01*i,0)
 }else if(k==='knife'){
  for(let i=0;i<8;i++){
   const x=(i-3.5)*.013
   bead(bone,x,0,-.096,.008,.018,.016)
   bead(ink,x,.017,-.096,.002,.002,.009)
  }
 }else if(k==='boardingaxe'){
  wire(honey,.015,[0,0,-.55],[.038,.052,-.564],[.032,.11,-.51],[0,.097,-.43],[0,.056,-.405])
  for(let i=0;i<3;i++)band(bronze,-.4+i*.016,.024,.006)
 }else if(k==='spear'){
  for(const s of [-1,1]){
   wire(steel,.012,[0,0,-1.88],[s*.053,0,-1.91],[s*.077,0,-1.95-s*.025])
   for(let i=0;i<3;i++)band(i===1?bone:0x248187,-.36-i*.012-s*.05,.019,.004)
  }
 }else if(k==='shortsword'){
  band(honey,-.098,.044,.009)
  for(let i=0;i<12;i++)place(new T.ConeGeometry(.012,.036,6).translate(0,.061,0).rotateZ(i*PI/6),i%2?honey:bronze,0,0,-.098)
 }else if(k==='longsword'){
  bead(bone,0,.032,-.093,.033,.043,.033)
  bead(bone,0,.029,-.064,.023,.022,.031)
  for(const s of [-1,1]){
   bead(ink,.021*s,.058,-.08,.006)
   wire(honey,.009,[s*.015,.056,-.1],[s*.041,.087,-.129],[s*.074,.073,-.103],[s*.059,.044,-.081],[s*.047,.06,-.087])
   bead(bronze,.045*s,.024,-.092,.019,.01,.011)
  }
 }else if(k==='maul'){
  place(new T.BoxGeometry(.128,.087,.052),bronze,0,0,-.673)
  for(const s of [-1,1])place(new T.ConeGeometry(.046,.08,4).rotateY(PI/4).rotateZ(s*PI/2),steel,.096*s,0,-.673)
  band(honey,-.64,.027,.008)
 }else if(k==='wand'){
  for(let j=0;j<6;j++){
   const a=j*PI/3,x=.016*cos(a),y=.016*sin(a)
   wire(j%2?0x8e923d:0xb67e30,.004,[x,y,-.108],[x*.79,y*.79,-.19],[x*1.3,y*1.3,-.247],[x*1.85,y*1.85,-.312-j*.006])
  }
  for(let i=0;i<8;i++)band(i%2?bone:bronze,-.155-i*.009,.018,.003)
 }else if(k==='crossbow'){
  // Nest sits outboard of the bolt channel, lashed through the stock.
  for(const s of [-1,1]){
   for(let i=0;i<6;i++)place(new T.TorusGeometry(.024+.002*i,.004,5,15).rotateX(PI/2+.24*sin(i*4)),i%2?bronze:honey,.061*s,.02+i*.004,-.43)
   for(let i=0;i<3;i++)bead(0xaedbd2,.061*s+.012*cos(i*2.1),.045,-.43+.012*sin(i*2.1),.008,.013,.008)
  }
 }else if(k==='staff'){
  wire(honey,.006,[0,0,-.61],[.055,.035,-.63],[.081,.015,-.631],[.081,-.02,-.622])
  place(new T.LatheGeometry([[0,0],[.018,-.006],[.024,-.047],[.041,-.064],[.036,-.069],[.019,-.049],[0,-.016]].map(p=>new T.Vector2(...p)),18),bronze,.081,-.019,-.622)
  bead(honey,.081,-.087,-.622,.012)
  band(honey,-.614,.029,.006)
 }else if(k==='targe'){
  // The old latch curls over the edge towards the hand.
  wire(bronze,.013,[0,.116,-.112],[0,.206,-.093],[0,.177,-.032],[0,.138,-.043])
  place(new T.TorusGeometry(.055,.01,7,24),honey,0,.11,-.036)
  bead(honey,0,.043,-.055,.024)
 }else if(k==='furMitts'){
  for(let j=0;j<2;j++)for(let i=0;i<28;i++)place(new T.ConeGeometry(.009,.023,6).translate(0,.051+j*.012,.063).rotateY((i+j*.5)*PI/14),i%4?bone:0xad3a25)
 }else if(k==='quiltJack'){
  for(let j=0;j<5;j++)for(let i=0;i<24;i++){
   const y=.17+j*.015
   place(new T.BoxGeometry(.014,.005,.006).rotateZ(i%2?.36:-.36).translate(0,y,.048+.16*y).rotateY(i*PI/12),i===j?bone:0x275884)
  }
 }
 if(!parts.length)return
 const mesh=new T.Mesh(mergeGeometries(parts),metal)
 mesh.name='heirloom.'+k
 return mesh
}
export function heirloom(k){
 if(!made.has(k))made.set(k,casting(k))
 return made.get(k)?.clone()
}
export function showFind(root,p,k,scale=1,worn=true){
 const label='heirloom.'+k
 let mesh=root[label]
 const show=worn&&p?.tales?.includes('relic.'+k)
 if(mesh&&mesh.parent!==root)mesh=null
 if(show&&!mesh){
  mesh=root[label]=heirloom(k)
  if(mesh){mesh.scale.setScalar(scale);root.add(mesh)}
 }
 if(mesh)mesh.visible=!!show
}

// Attach to the equipped clone only. A change at the basin doesn't
// change the tier or replace the model, so update this independently.
export function binding(root,key,on,scale=1){
 const label='binding.'+key
 let mesh=root[label]
 if(on&&!mesh){
  mesh=root[label]=heirloom(key)
  mesh.name=label;mesh.scale.setScalar(scale)
  root.add(mesh)
 }
 if(mesh)mesh.visible=!!on
}
export function showBite(root,p,k){
 binding(root,k==='boardingaxe'||k==='waraxe'?'haftBite':'bite',p.stitches?.[k]==='bite')
}
