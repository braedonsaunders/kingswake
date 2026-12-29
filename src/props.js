import {seated} from './seats.js'
import * as T from 'three'
import library from './library.js'
import {transcoder,sheaf,bind} from './surfaces.js'
import {asset} from './asset.js'
import {lamplit,kindled,lampGLSL} from './lamplit.js'
import {hatCut,trimHat} from './hatCut.js'

// Every barrel, mug and fish on the lake comes out of one packed library.
// All of them share a vertex buffer, a pair of texture sheets and a material,
// so whatever stands in a street is one draw call, and each piece still picks
// its own level of detail and is culled on its own.
const {props}=library
// The bench was modelled as somewhere to stand buckets. Its board comes down to
// where a knee bends, and its back keeps its height: [board, seat, back × ].
const sawn={bench:[.65,.46,1.4]},grown={}
const cutDown=([from,to,k],y)=>y<from?y*to/from:to+(y-from)*k
for(const k in sawn){grown[k]=props[k].high;props[k].high=[...grown[k]];props[k].high[1]=cutDown(sawn[k],grown[k][1])}
const names=Object.keys(props)
// Names for things that share a model with something else, or stand in for one
// that has yet to be made.
const alike={cask:'barrel',flask:'bottle',phial:'bottle',ewer:'pitcher',urn:'amphora',amphora:'vase',hamper:'basket',jug:'jar',
 stew:'bowl',batard:'loaf',pie:'loaf',tomes:'books',turnips:'potato',woodpile:'deadwood'}
export function called(name){
 for(let i=0;i<4&&name&&!(name in props);i++)name=alike[name]
 return name in props?name:null
}
export const has=name=>!!called(name)
// A model that is still being made takes up no room.
const box=name=>props[called(name)]||props.crate
export const size=name=>{const {low,high}=box(name);return high.map((v,i)=>v-low[i])}
export const high=name=>box(name).high[1]

const page=typeof document!=='undefined'
const geometry=new T.BufferGeometry()
const colour=page?sheaf(library.sheets,true,T.ClampToEdgeWrapping):null
const normal=page?sheaf(library.sheets,false,T.ClampToEdgeWrapping):null
const material=new T.MeshStandardMaterial({name:'Goods',metalness:1})
material.onBeforeCompile=shader=>{
 shader.uniforms.goodsC={value:colour}
 shader.uniforms.goodsN={value:normal}
 shader.uniforms.lamplit=lamplit;shader.uniforms.lampStreet=kindled.street;shader.uniforms.lampReach=kindled.reach
 shader.vertexShader='attribute vec4 trait; varying vec3 vGoods; varying vec2 vTrait;\n'+lampGLSL+shader.vertexShader
  .replace('#include <begin_vertex>',`#include <begin_vertex>
   vGoods=vec3(uv,trait.x);vTrait=trait.yz/255.;
   #ifdef USE_BATCHING
    // Lanterns of a street burn when somebody has been round to light them.
    if(trait.w>0.&&trait.z>0.)vTrait.y*=lampBurns((modelMatrix*batchingMatrix*vec4(transformed,1.)).xyz);
   #endif`)
 shader.fragmentShader='precision mediump sampler2DArray; uniform float lamplit; uniform sampler2DArray goodsC,goodsN; varying vec3 vGoods; varying vec2 vTrait;\n'+shader.fragmentShader
  .replace('#include <map_fragment>',`
   vec3 page=vec3(vGoods.xy,floor(vGoods.z+.5));
   vec4 goods=texture(goodsC,page,-.4);
   diffuseColor.rgb*=goods.rgb;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(goods.a,.09,1.);')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=min(.55,vTrait.x);')
  .replace('#include <normal_fragment_maps>',`
   {
    vec2 xy=texture(goodsN,page,-.3).ra*2.-1.;
    vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);
    vec2 s0=dFdx(vGoods.xy),s1=dFdy(vGoods.xy);
    vec3 u=cross(q1,normal)*s0.x+cross(normal,q0)*s1.x,v=cross(q1,normal)*s0.y+cross(normal,q0)*s1.y;
    float m=max(dot(u,u),dot(v,v));
    // Sheets run down the page, so v grows downwards.
    if(m>0.)normal=normalize(normal*sqrt(max(.05,1.-dot(xy,xy)))+(u*xy.x-v*xy.y)*inversesqrt(m));
   }`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vTrait.y*vec3(2.6,1.25,.42)*(.25+goods.rgb)*lamplit;')
}

// The one lamp that can go out by itself is the one being carried.
export const flame={value:1}
let carried
const inHand=()=>{
 if(carried)return carried
 carried=new T.MeshStandardMaterial({name:'Goods in hand',metalness:1})
 carried.onBeforeCompile=shader=>{material.onBeforeCompile(shader);shader.uniforms.flame=flame;shader.fragmentShader='uniform float flame;\n'+shader.fragmentShader.replace('vTrait.y*vec3(2.6','flame*vTrait.y*vec3(2.6')}
 carried.customProgramCacheKey=()=>'goods in hand'
 return carried
}

// The wool of one's own sleeve, in the dye one has chosen for the coat. The
// leather and the cord on it stay as they are.
const vat={value:new T.Vector4(0,0,0,0)},tint=new T.Color()
let outfit,uniform
export function armourDye(v){if(v!==uniform){uniform=v;dyeSleeve(outfit)}}
export function dyeSleeve(v){outfit=v;v=uniform??v;if(v==null)vat.value.w=0;else{tint.setHex(v);vat.value.set(tint.r,tint.g,tint.b,1)}}
let worn
const sleeved=()=>{
 if(worn)return worn
 worn=new T.MeshStandardMaterial({name:'Own sleeve',metalness:1})
 worn.onBeforeCompile=shader=>{material.onBeforeCompile(shader);shader.uniforms.vat=vat;shader.fragmentShader='uniform vec4 vat;\n'+shader.fragmentShader.replace('diffuseColor.rgb*=goods.rgb;','diffuseColor.rgb*=goods.rgb;{float l=dot(goods.rgb,vec3(.24,.68,.08)),k=vat.w*smoothstep(.004,.03,goods.b-goods.r);diffuseColor.rgb=mix(diffuseColor.rgb,min(vat.rgb*l*13.,vec3(.8)),k);}')}
 worn.customProgramCacheKey=()=>'own sleeve'
 return worn
}

// One's own gloves are what one looks at all day. Buckskin that has been wet and
// dried a good many times: pale where it rubs, dark in the creases, no shine.
let gloved
const buckskin=()=>{
 if(gloved)return gloved
 gloved=new T.MeshStandardMaterial({name:'Own gloves',metalness:1})
 gloved.onBeforeCompile=shader=>{
  material.onBeforeCompile(shader)
  shader.vertexShader='varying vec3 vHide;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHide=position*100.;')
  shader.fragmentShader=`varying vec3 vHide;
   float hideAt(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float hide(vec3 p){vec3 i=floor(p),f=p-i;f*=f*(3.-2.*f);vec2 o=vec2(0.,1.);
    return mix(mix(mix(hideAt(i),hideAt(i+o.yxx),f.x),mix(hideAt(i+o.xyx),hideAt(i+o.yyx),f.x),f.y),mix(mix(hideAt(i+o.xxy),hideAt(i+o.yxy),f.x),mix(hideAt(i+o.xyy),hideAt(i+o.yyy),f.x),f.y),f.z);}
   float grainOf(vec3 p){return hide(p*9.)*.5+hide(p*23.)*.5;}
`+shader.fragmentShader
   .replace('diffuseColor.rgb*=goods.rgb;',`
    float l=dot(goods.rgb,vec3(.2126,.7152,.0722)),worn=hide(vHide*.55)*.6+hide(vHide*1.7)*.4,grain=grainOf(vHide);
    vec3 skin=mix(vec3(.13,.058,.024),vec3(.43,.255,.125),smoothstep(.01,.12,l+.05*(worn-.5)));
    diffuseColor.rgb*=skin*(.82+.24*grain)*(.8+.42*worn);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=.82-.14*grain;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
   .replace('#include <lights_physical_fragment>',`
    {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);float h0=dFdx(grain),h1=dFdy(grain);vec3 R1=cross(q1,normal),R2=cross(normal,q0);float det=dot(q0,R1);
     normal=normalize(abs(det)*normal-sign(det)*(h0*R1+h1*R2)*.0007);}
    #include <lights_physical_fragment>`)
 }
 gloved.customProgramCacheKey=()=>'own gloves'
 return gloved
}

// Read by every batch, written by whichever camera drew the picture last.
const eye=new T.Vector3(),local=new T.Vector3(),inverse=new T.Matrix4(),clip=new T.Matrix4()
const frustum=new T.Frustum(),sphere=new T.Sphere(),corner=new T.Vector3(),half=new T.Vector3()
let fine=1
export const detail=q=>{fine=q==='high'?.72:q==='low'?1.7:1}
class Goods extends T.BatchedMesh{
 constructor(list){
  list=list.filter(p=>has(p.name))
  super(list.length,0,0,material)
  this.isGoods=true
  this.names=list.map(p=>p.name)
  this.name='Goods'
  this.geometry=geometry
  this._geometryInitialized=true
  this.sortObjects=false
  this.castShadow=this.receiveShadow=true
  this.frustumCulled=false
  const balls=this.balls=new Float32Array(list.length*4)
  const {data:array}=this._matricesTexture.image
  this.lods=list.map(p=>props[p.name].lods)
  this.boundingSphere=new T.Sphere();this.boundingBox=new T.Box3()
  let maxR=0
  // Always, tinted or not: three keeps the last program's colour setting.
  this._initColorsTexture()
  list.forEach(({name,matrix,tint},i)=>{
   const {low,high}=props[name]
   matrix.toArray(array,i*16)
   corner.fromArray(low).add(half.fromArray(high)).multiplyScalar(.5)
   sphere.set(corner,half.fromArray(high).sub(corner).length()).applyMatrix4(matrix)
   if(sphere.radius>maxR)maxR=sphere.radius
   balls.set([sphere.center.x,sphere.center.y,sphere.center.z,sphere.radius],i*4)
   this.boundingBox.expandByPoint(sphere.center)
   if(tint)tint.toArray(this._colorsTexture.image.data,i*4)
  })
  this.maxR=maxR
  this.boundingBox.expandByScalar(Math.max(2,maxR))
  this.boundingBox.getBoundingSphere(this.boundingSphere)
  this._colorsTexture.needsUpdate=true
  this._matricesTexture.needsUpdate=true
  this._multiDrawCount=0
  // Separate indirect tables for main and shadow passes so shadow refreshes
  // do not overwrite the main camera's draw list and force two uploads.
  this._main={tex:this._indirectTexture,starts:this._multiDrawStarts,counts:this._multiDrawCounts,count:0,uploaded:false,clip:new Float64Array(16),ex:NaN,ey:0,ez:0,fine:0,broken:0}
  this._shad=null
 }
 _slot(shadow){
  if(!shadow)return this._main
  if(this._shad)return this._shad
  const {width,height}=this._main.tex.image
  const tex=new T.DataTexture(new Uint32Array(width*height),width,height,T.RedIntegerFormat,T.UnsignedIntType)
  return this._shad={tex,starts:new Int32Array(this._main.starts.length),counts:new Int32Array(this._main.counts.length),count:0,uploaded:false,clip:new Float64Array(16),ex:NaN,ey:0,ez:0,fine:0,broken:0}
 }
 onBeforeRender(renderer,scene,camera){this.pick(camera,!scene)}
 onBeforeShadow(renderer,object,camera,shadowCamera){eye.setFromMatrixPosition(camera.matrixWorld);this.pick(shadowCamera,true)}
 pick(camera,shadow){
  // Given back already, and still on somebody's table for the rest of this frame.
  if(!this._indirectTexture)return
  if(!shadow)eye.setFromMatrixPosition(camera.matrixWorld)
  local.copy(eye).applyMatrix4(inverse.copy(this.matrixWorld).invert())
  const slot=this._slot(shadow)
  this._indirectTexture=slot.tex;this._multiDrawStarts=slot.starts;this._multiDrawCounts=slot.counts
  const cutoff=shadow?1.7e-4:2.2e-6,invFine2=1/(fine*fine),bs=this.boundingSphere
  const dEdge=local.distanceTo(bs.center)-bs.radius
  if(dEdge>0&&this.maxR*this.maxR/(dEdge*dEdge+1e-6)*invFine2<cutoff){this._multiDrawCount=0;return}
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld)
  const broken=this.broken?.size||0,ce=clip.elements,sc=slot.clip
  if(!broken&&!slot.broken&&slot.fine===fine&&slot.ex===local.x&&slot.ey===local.y&&slot.ez===local.z){
   let eq=true
   for(let k=0;k<16;k++)if(sc[k]!==ce[k]){eq=false;break}
   if(eq){this._multiDrawCount=slot.count;return}
  }
  for(let k=0;k<16;k++)sc[k]=ce[k]
  slot.ex=local.x;slot.ey=local.y;slot.ez=local.z;slot.fine=fine;slot.broken=broken
  frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
  if(!frustum.intersectsSphere(bs)){slot.count=this._multiDrawCount=0;return}
  const {balls,lods}=this,starts=slot.starts,counts=slot.counts,ids=slot.tex.image.data
  const {planes}=frustum,{x,y,z}=local
  let n=0,same=true
  scan:for(let i=0;i<lods.length;i++){
   if(broken&&this.broken.has(i))continue
   const j=i*4,cx=balls[j],cy=balls[j+1],cz=balls[j+2],r=balls[j+3]
   const near=r*r/((cx-x)**2+(cy-y)**2+(cz-z)**2+1e-6)*invFine2
   if(near<cutoff)continue
   for(const p of planes)if(p.normal.x*cx+p.normal.y*cy+p.normal.z*cz+p.constant<-r)continue scan
   const [start,count]=lods[i][shadow?2:near>.0036?0:near>.00022?1:2]
   starts[n]=start*4;counts[n]=count
   if(ids[n]!==i){ids[n]=i;same=false}
   n++
  }
  if(n&&(!same||!slot.uploaded)){slot.tex.needsUpdate=true;slot.uploaded=true}
  slot.count=this._multiDrawCount=n
 }
 raycast(){}
 release(){
  // The library itself outlives every street that borrows from it.
  if(this._main)this._indirectTexture=this._main.tex
  if(this._shad){this._shad.tex.dispose();this._shad=null}
  this._main=null
  this.geometry=new T.BufferGeometry()
  this.dispose()
 }
}

const waiting=[]
let loaded=false,loading
export function loadProps(renderer){
 if(!page)return
 return loading??=(async()=>{
  const ktx=transcoder(renderer),pages=Array.from({length:library.sheets},(_,i)=>i)
  const [raw,c,n]=await Promise.all([
   fetch(asset('/props/props.bin')).then(r=>{if(!r.ok)throw Error('props '+r.status);return r.arrayBuffer()}),
   Promise.all(pages.map(i=>ktx.loadAsync('/props/'+i+'.c.ktx2'))),
   Promise.all(pages.map(i=>ktx.loadAsync('/props/'+i+'.n.ktx2')))
  ])
  bind(colour,c);bind(normal,n)
  const [count,total]=new Uint32Array(raw,0,2),view=new DataView(raw,8,count*20)
  const position=new Float32Array(count*3),normals=new Int8Array(count*4),trait=new Uint8Array(count*4),uv=new Uint16Array(count*2)
  const index=new Uint32Array(raw.slice(8+count*20,8+count*20+total*4))
  for(const [name,{low,high:now,lods}] of Object.entries(props)){
   const high=grown[name]||now,saw=sawn[name],hat=hatCut(name);let a=Infinity,b=-1
   for(const [start,n] of lods)for(let i=start;i<start+n;i++){const v=index[i];if(v<a)a=v;if(v>b)b=v}
   for(let v=a;v<=b;v++){
    const o=v*20
    for(let k=0;k<3;k++){
     position[v*3+k]=low[k]+(high[k]-low[k])*(view.getInt16(o+k*2,true)+32768)/65535
     normals[v*4+k]=view.getInt8(o+8+k)
    }
    if(saw)position[v*3+1]=cutDown(saw,position[v*3+1])
    if(hat)trimHat(position,v*3,hat)
    trait[v*4]=view.getUint16(o+6,true)
    trait[v*4+1]=view.getInt8(o+11)*2
    trait[v*4+2]=view.getUint16(o+16,true)>>8
    trait[v*4+3]=name==='shiplamp'?255:0
    uv[v*2]=view.getUint16(o+12,true);uv[v*2+1]=view.getUint16(o+14,true)
   }
  }
  geometry.setAttribute('position',new T.BufferAttribute(position,3))
  geometry.setAttribute('normal',new T.BufferAttribute(normals,4,true))
  geometry.setAttribute('trait',new T.BufferAttribute(trait,4))
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  geometry.setIndex(new T.BufferAttribute(index,1))
  geometry.userData.shared=true
  geometry.boundingSphere=new T.Sphere(new T.Vector3(),1e9)
  loaded=true
  for(const f of waiting.splice(0))f()
 })().catch(e=>console.warn('The prop library did not load',e.message))
}
export const whenReady=f=>loaded?f():waiting.push(f)

const spin=new T.Euler(),turn=new T.Quaternion(),at=new T.Vector3(),grow=new T.Vector3()
// One piece: where it stands, which way it faces, how big, and its dye.
export function piece(name,x,y,z,a=0,s=1,tint=null,pitch=0,roll=0){
 // A bigger bench is a longer one. Nobody's legs get longer with it.
 if(name==='bench'&&!Array.isArray(s))s=[s,1,1+(s-1)*.3]
 turn.setFromEuler(spin.set(pitch,a,roll,'YXZ'))
 return {name:called(name)||name,matrix:new T.Matrix4().compose(at.set(x,y,z),turn,Array.isArray(s)?grow.fromArray(s):grow.setScalar(s)),
  tint:tint==null?null:tint.isColor?tint:new T.Color(tint)}
}
// One piece on its own, to be carried in a hand. The cut of the library it
// draws is made once and kept, since its buffers belong to every street.
// close: the finest cut, for what the player holds up to their own eyes.
const cuts=new Map()
// Only the blade in the player's own hand takes the stain.
export const stain={value:0}
let wet
function stained(){
 if(wet)return wet
 wet=new T.MeshStandardMaterial({name:'Blade',metalness:1})
 wet.onBeforeCompile=shader=>{
  material.onBeforeCompile(shader)
  shader.uniforms.stain=stain
  shader.vertexShader='varying vec3 edgePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nedgePos=position;')
  shader.fragmentShader='uniform float stain; varying vec3 edgePos;\n'+shader.fragmentShader.replace('diffuseColor.rgb*=goods.rgb;',`
   diffuseColor.rgb*=goods.rgb;
   float s=edgePos.x+edgePos.z, h=edgePos.y;
   float smear=smoothstep(.27,.63,h+.11*sin(430.*s+21.*h)+.05*sin(780.*s-51.*h));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.135,.006,.003),smear*stain);
   goods.a=mix(goods.a,.23,smear*stain);`)
 }
 wet.customProgramCacheKey=()=>'wet blade'
 return wet
}
function geometryOf(name,close=false,above=null){
 const key=name+(close?'!':'')+(above??'')
 let g=cuts.get(key)
 if(!g){
  const {low,high,lods}=props[name],mid=low.map((v,i)=>(v+high[i])/2)
  if(page){
   g=new T.BufferGeometry()
   for(const k in geometry.attributes)g.setAttribute(k,geometry.attributes[k])
   const [from,count]=close||lods[1][1]<=240?lods[0]:lods[1]
   g.setIndex(new T.BufferAttribute(geometry.index.array.slice(from,from+count),1))
   // Only the far end of it, when the near end is somebody's cuff.
   if(above!=null){const y=geometry.attributes.position,i=g.index.array,keep=[];for(let k=0;k<i.length;k+=3)if(Math.min(y.getY(i[k]),y.getY(i[k+1]),y.getY(i[k+2]))>above)keep.push(i[k],i[k+1],i[k+2]);g.setIndex(keep)}
  // Without a page there are no models, only the room they take up.
  }else g=new T.BoxGeometry(...high.map((v,i)=>v-low[i])).translate(...mid)
  g.boundingSphere=new T.Sphere(new T.Vector3().fromArray(mid),Math.hypot(...high.map((v,i)=>v-low[i]))/2)
  g.boundingBox=new T.Box3(new T.Vector3().fromArray(low),new T.Vector3().fromArray(high))
  g.userData.shared=true
  cuts.set(key,g)
 }
 return g
}
export function single(name,{close=false,lit=false,above=null,own=false}={}){
 const root=new T.Group()
 root.name=name
 name=called(name)
 function add(){
  const m=new T.Mesh(geometryOf(name,close,above),lit?inHand():own==='blade'?stained():own==='hide'?buckskin():own?sleeved():material)
  m.castShadow=m.receiveShadow=true
  root.add(m)
 }
 if(name){if(page)whenReady(add);else add()}
 return root
}
export function instanced(name,count,{close=false}={}){
 const root=new T.Group()
 root.name=name
 root.matrixAutoUpdate=false
 name=called(name)
 const pending=Array.from({length:count},()=>new T.Matrix4())
 let mesh=null,dead=false
 // Where they all are is measured again once any of them has been put somewhere.
 root.setMatrixAt=(i,m)=>{if(mesh){mesh.setMatrixAt(i,m);mesh.boundingSphere=null}else pending[i].copy(m)}
 root.commit=()=>{if(mesh)mesh.instanceMatrix.needsUpdate=true}
 root.release=()=>{dead=true;if(mesh){mesh.dispose();mesh.removeFromParent();mesh=null}}
 function add(){
  if(dead||!count)return
  const m=new T.InstancedMesh(geometryOf(name,close),material,count)
  m.castShadow=root.userData.casts??true;m.receiveShadow=true;m.matrixAutoUpdate=false
  for(let i=0;i<count;i++)m.setMatrixAt(i,pending[i])
  m.instanceMatrix.needsUpdate=true
  root.add(m);mesh=m
 }
 if(name&&count){if(page)whenReady(add);else add()}
 return root
}
// A set of pieces as one object. It fills itself in once the library is here.
export function stock(list){
 const root=new T.Group()
 root.name='Goods';root.userData.goods=list
 let dead=false
 // Somebody may have put a thing of their own among them. That is theirs to put away.
 root.release=()=>{dead=true;for(const m of root.children)m.release?.();root.clear()}
 if(list.length&&page)whenReady(()=>{if(!dead)root.add(new Goods(list))})
 seated(root,list.filter(p=>p.name==='bench'||p.name==='stool').map(p=>{const m=p.matrix.elements,wide=Math.hypot(m[0],m[1],m[2]),s=Math.hypot(m[4],m[5],m[6]),b=p.name==='bench',f=b?.05:0;return Math.abs(m[5])<s*.98?null:[m[12]+m[8]*f,m[13]+s*(b?.46:.44),m[14]+m[10]*f,Math.atan2(m[8],m[10]),b?1.1*wide:0,p.name]}).filter(Boolean))
 return root
}
