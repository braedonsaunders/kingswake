import {warmLayout} from './webgpu/warmLayout.js'
import {keepModel,modelIndex} from './modelCache.js'
import {exposure} from './seasonView.js'
import {followActor,markings} from './webgpu/livingBatches.js'
import {Fn,If,uv,materialReference,mix as blendCoat,vec3,uniform,smoothstep,positionGeometry,varying} from 'three/tsl'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import cast from './wildCast.js'
import {relatives,shapeOf,cutCoat,coatPattern,addTrim} from './woodCoats.js'
const book={...cast}
for(const kind in relatives)book[kind]=shapeOf(cast,kind)
import {transcoder,adopt,queueUpload} from './surfaces.js'
import {asset,checkStale} from './asset.js'
import {quarry} from '../shared/hunt.js'
import {bump,enqueue,PRI} from './streamQueue.js'
import {carry} from './optics.js'
import {little} from './quayDucks.js'
import {brushPose} from './brushAnimals.js'
import {hatchPose} from './hatch.js'
import {cragPose} from './crag.js'
import {siegeIron} from './cinder.js'
import {roost} from './sedge.js'
import {fitWarSeat} from './workingBeasts.js'
import {makeBird,highBird} from './wildfowl.js'
import {fisher} from './fishingBirds.js'
import {upright,shepherd,rootWalk} from './oldWood.js'
import {gaits} from './gaits.js'
import {massasauga} from './massasauga.js'
import {makeGoose} from './goose.js'

// Animals and great statues, written by tools/wild/build.py. Everyone of a kind
// shares one skin and one pair of pictures, fetched when the first is needed.
const {sin,cos,PI,max,min,abs}=Math,tau=2*PI
const kinds=modelIndex()
let gpu,detail=true
function blank(srgb){
 const t=new T.CompressedTexture([{data:new Uint8Array([128,128,128,srgb?200:128]),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.needsUpdate=true
 return t
}
// Reads one packed skin into a geometry for each level of detail.
export function unpack(raw,{low,high,lods},levels){
 const [count,total]=new Uint32Array(raw,0,2)
 const packed=new T.InterleavedBuffer(new Int16Array(raw,8,count*12),12),bytes=new Int8Array(raw,8,count*24),index=new Uint32Array(raw,8+count*24,total)
 const position=new Float32Array(count*3),sheen=new Float32Array(count),normals=new Int8Array(count*4),uv=new Uint16Array(count*2),joints=new Uint8Array(count*4),weights=new Uint8Array(count*4)
 for(let i=0;i<count;i++){
  for(let k=0;k<3;k++){
   position[i*3+k]=low[k]+(high[k]-low[k])*(packed.array[i*12+k]+32768)/65535
   normals[i*4+k]=bytes[i*24+8+k]
  }
  sheen[i]=packed.array[i*12+3]/32767
  uv[i*2]=packed.array[i*12+6];uv[i*2+1]=packed.array[i*12+7]
  for(let k=0;k<4;k++){joints[i*4+k]=bytes[i*24+16+k];weights[i*4+k]=bytes[i*24+20+k]}
 }
 lods.forEach(([start,n,first,verts],j)=>{
  const g=levels[j],part=(a,w,norm)=>new T.BufferAttribute(a.subarray(first*w,(first+verts)*w),w,norm)
  g.deleteAttribute('position')
  g.setAttribute('position',part(position,3));g.setAttribute('normal',part(normals,4,true));g.setAttribute('uv',part(uv,2,true))
  g.setAttribute('sheen',part(sheen,1));g.setAttribute('skinIndex',part(joints,4));g.setAttribute('skinWeight',part(weights,4,true))
  g.setIndex(new T.BufferAttribute(Uint16Array.from(index.subarray(start,start+n),v=>v-first),1))
 })
}
export const dressBeasts=(renderer,quality)=>{gpu=renderer;detail=quality!=='low'}
export const known=kind=>Object.hasOwn(book,kind)
// Keep the muzzle, hooves and eyes dark through the moult. The pale
// undercoat comes in before the lake closes and sheds after ice-out.
const winter={
 hare:[.89,.9,.87,1],wolf:[.57,.59,.56,.25],fox:[.91,.66,.48,.16],
 buck:[.54,.46,.37,.25],doe:[.54,.46,.37,.25],moose:[.39,.32,.26,.14]
}
// The pale hide gathers dirt low on the flanks. A bare nose is
// charcoal round the nostrils, with pink left along the bottom lip.
function dairy(p,c,l){
 const x=p.x.abs(),y=p.y,z=p.z
 const nap=p.x.mul(432).add(y.mul(419),z.mul(163),z.mul(102).sin().mul(3)).sin()
 const mud=smoothstep(.1,.97,y.add(nap.mul(.021),z.mul(13).sin().mul(.056)))
 const white=smoothstep(.04,.42,l)
 const hide=c.mul(blendCoat(vec3(.63,.52,.43),vec3(.93,.94,.92),mud),nap.mul(.045).add(1))
 const dark=vec3(.018,.012,.009).mul(mud.add(.3),white.oneMinus())
 const muzzle=smoothstep(1.12,1.22,z.negate().add(nap.mul(.004))).mul(smoothstep(.94,1.14,y))
 const skin=c.mul(vec3(.17,.31,.34)).add(vec3(.021,.018,.016).mul(smoothstep(.016,.16,l)))
 const bag=smoothstep(.33,.52,z).mul(smoothstep(.81,.92,z).oneMinus(),smoothstep(.55,.74,y).oneMinus(),smoothstep(.114,.186,x).oneMinus())
 const body=blendCoat(hide.add(dark),hide.mul(vec3(.91,1.04,1.12)),bag)
 return blendCoat(body,skin,muzzle)
}
function fur(kind){
 const dye=uniform(new T.Vector4(...(winter[kind]||[kind==='borrower'?-1:0,0,0,kind==='cow'?-1:0])))
 const frost=uniform(exposure().value)
 return {key:'fur',markings:markings(dye),
  // The last row of the fisher's atlas carries its thin skin.
  through:uv=>dye.x.lessThan(0).and(uv.x.greaterThan(.5)).and(uv.y.greaterThan(.95)),
  rough:({rough})=>dye.x.lessThan(0).select(rough,rough.max(.75)),colour:({colour:c})=>{
  const p=varying(positionGeometry),l=c.dot(vec3(.299,.587,.114))
  const white=dye.w.greaterThan(.9)
  const coat=white.select(l.mul(2.7).add(.47).min(1),l.mul(3.1).add(.066))
  const tips=white.select(smoothstep(.405,.437,p.y).oneMinus(),1)
  const amount=frost.z.mul(dye.w,tips,smoothstep(.006,.036,l))
  // A uniform branch keeps the cow in the common warm coat batch.
  return Fn(()=>{
   const out=c.toVar()
   If(dye.w.lessThan(0),()=>{out.assign(dairy(p,c,l))}).Else(()=>{out.assign(blendCoat(c,dye.rgb.mul(coat),amount))})
   return out
  })()
 }}
}
// Prepare the coats for the loading screen without fetching animal models.
const coats=new Map()
const pulse=uniform(new T.Vector2())
export function coatOf(kind){
 if(coats.has(kind))return coats.get(kind)
 const colour=blank(true),normal=blank(false),material=new T.MeshStandardMaterial({name:'Beast · '+kind,map:colour,normalMap:normal,metalness:0,roughness:1})
 material.normalScale.set(1,-1)
 material.defines={...material.defines,KW_PACKED:1,...(manners[kind]?{KW_COAT:1}:{})}
 if(kind==='horse')material.color.setRGB(.37,.5,.55)
 if(manners[kind]&&!['beaver','otter','turtle','vesksnapper','longcarry','reddrummer','lasthatch','marshdrake','sedgemaw','cinderback','galebreaker','warbear'].includes(kind)){
  material.kw=relatives[kind]?coatPattern(kind):fur(kind)
  // Keep the very dark undercoat warm even on the shadow side.
  if(kind==='bear')material.kw={...material.kw,key:'bear',output:({colour})=>blendCoat(colour,colour.dot(vec3(.299,.587,.114)).mul(vec3(1.22,.86,.62)),.84)}
 }
 if(kind==='turtle')material.kw={key:'painted turtle',colour:({colour:c})=>{
  const p=varying(positionGeometry),y=p.y,x=p.x.abs(),z=p.z
  const ring=smoothstep(.085,.123,x).mul(smoothstep(.055,.014,y.sub(.138).abs()))
  const strip=smoothstep(.61,.99,z.mul(151).sin()).mul(ring,smoothstep(.114,.147,y),smoothstep(.14,.105,z.abs()),.62)
  const cheek=smoothstep(.134,.197,z.negate()).mul(smoothstep(.029,.053,x),smoothstep(.74,.99,y.mul(226).add(z.mul(44)).sin()))
  return blendCoat(blendCoat(c,vec3(.77,.083,.025),strip),vec3(.89,.68,.14),cheek)
 }}
 if(kind==='reddrummer'){
  // The breast vanes pack their frayed edge in the low half of coat
  // alpha. Keep the full silhouette in the much coarser sun maps.
  material.kw={key:'plumage',rough:({rough})=>Fn(()=>{
   const p=uv(),bib=p.x.greaterThan(.5).and(p.y.greaterThan(.85)).and(p.y.lessThan(.9).or(p.x.greaterThan(.75).and(p.y.lessThan(.95))))
   bib.and(rough.lessThan(.54)).discard()
   return bib.select(rough.max(.82),rough)
  })()}
 }
 if(kind==='pineweaver'||kind==='hollowking'||kind==='lasthatch'){
  // Low reflected light inside the ribs, amber sap and the light in the mayfly’s tail.
  material.kw={key:kind==='lasthatch'?'cerci':'hollow',glow:()=>{
   const c=materialReference('map','texture').rgb
   if(kind==='lasthatch'){
    const z=varying(positionGeometry).z
    const flash=z.mul(3.9).sub(pulse.x).cos().mul(.5).add(.5).pow(5)
    const light=smoothstep(3.87,4.72,z).mul(flash.mul(3.2).add(.33))
    return vec3(.29,.93,1.18).mul(smoothstep(.054,.38,c.g.sub(c.r)),pulse.y,light.add(.08))
   }
   return vec3(.18,.86,1.08).mul(smoothstep(.1,.6,c.g.sub(c.r)))
    .add(vec3(.32,.126,.021).mul(smoothstep(.45,.79,c.r.sub(c.b))))
  }}
 }
 coats.set(kind,material)
 return material
}
export function beast(kind){
 let p=kinds.get(kind)
 if(p)return p
 const material=coatOf(kind)
 p={material,ready:false,waiting:[],levels:book[kind].lods.map(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2);return g})}
 kinds.set(kind,p)
 if(gpu)load(kind,p,material.map,material.normalMap).catch(e=>console.warn('No '+kind,e.message))
 return p
}
// The dairy cow has a heavier belly than the ox. Let it fall
// behind the ribs and ease the udder back between the hocks.
function milker(g){
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const belly=soft((z+.19)/.38)*soft((.87-z)/.36)*soft((y-.46)/.21)*soft((1.24-y)/.52)
  const bag=soft((z-.35)/.17)*soft((.9-z)/.15)*soft((.75-y)/.19)*soft((.19-abs(x))/.08)
  const horn=soft((y-1.49)/.14)*soft((-z-.74)/.12)
  const chin=soft((-z-1.06)/.14)*soft((1.24-y)/.14)
  p.setXYZ(i,x*(1+.06*belly+.1*bag-.07*chin),y-.052*belly-.03*bag+.026*chin-.043*horn,z+.042*bag-.033*chin+.037*horn)
 }
}
const skinFile=kind=>fetch(asset('/wild/'+kind+'.bin')).then(r=>{checkStale(r);if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
async function load(kind,p,colour,normal){
 const skin=relatives[kind]?.skin||kind
 const [raw,c,n,dry]=await enqueue({
  key:'beast:'+kind,priority:kind==='wolf'?PRI.NEAR:PRI.TOWN,afterCurtain:true,track:false,
  run:()=>{
   const ktx=transcoder(gpu)
   return Promise.all([
    skinFile(skin),
    ktx.loadAsync('/wild/'+skin+'.c.ktx2'),ktx.loadAsync('/wild/'+skin+'.n.ktx2'),
    kind==='quarrywarden'&&ktx.loadAsync('/wild/quarrywarden.d.ktx2')])
  }
 })
 unpack(raw,cast[skin],p.levels)
 if(relatives[kind])for(const g of p.levels)cutCoat(kind,cast[skin],g)
 if(kind==='cow')for(const g of p.levels)milker(g)
 if(detail&&manners[kind]?.locks)p.levels[0]=guardHairs(kind,p.levels[0])
 keepModel(p)
 const {low,high}=book[kind],size=new T.Vector3(...high).sub(new T.Vector3(...low)).length()
 for(const g of p.levels)g.boundingSphere=new T.Sphere(new T.Vector3((low[0]+high[0])/2,(low[1]+high[1])/2,(low[2]+high[2])/2),size*.62)
 // A close animal must not spend its first frames in the grey placeholder.
 queueUpload(()=>{
  adopt(colour,c);adopt(normal,n)
  if(dry){
   p.dry=another(p)
   p.dry.map=dry
   dry.anisotropy=colour.anisotropy
   gpu.initTexture(dry)
  }
  p.ready=true
  for(const f of p.waiting.splice(0))f()
 },'beast:'+kind,{urgent:!!p.nearThreat})
}
// A copy that still knows how its normal map is packed; three forgets.
export const another=p=>{const m=p.material.clone();m.defines={...p.material.defines};m.kw=p.material.kw;return m}
// One of the great statues, standing on its own origin, h metres tall.
export function statue(kind,h,{near=130,far=420,tint}={}) {
 const p=beast(kind),m=new T.LOD(),tall=book[kind].high[1]-book[kind].low[1]
 const material=tint?another(p):p.material
 if(tint){material.color.set(tint);material.map=p.material.map;material.normalMap=p.material.normalMap}
 for(const [i,g] of p.levels.entries()){const o=new T.Mesh(g,material);o.castShadow=o.receiveShadow=true;o.isGoods=true;m.addLevel(o,[0,near,far][i])}
 m.scale.setScalar(h/tall);m.isGoods=true
 return m
}

// How each of them carries itself. run and walk in metres a second.
export const manners={...relatives,
 fisher:{walk:1.07,run:6.4,swing:.5,roll:.067,heavy:.28,arch:1,tail:[[.1,.48],[.04,.25]]},
 marten:{walk:.86,run:5.7,swing:.57,roll:.041,heavy:.11,arch:1,tail:[[.1,.65],[.1,.32]]},
 mink:{walk:.81,run:4.8,swing:.48,roll:.031,heavy:.12,arch:1,tail:[[.19,.66],[.05,.34]]},
 borrower:{walk:1.9,run:8,swing:.45,roll:.042,arch:true},
 pineweaver:{walk:1.7,run:7.8,swing:.32,roll:.026},
 hollowking:{walk:1.47,run:11,swing:.41,roll:.018,gaits:1.54,rack:1.25,warn:-.26},
 cow:{walk:.92,run:4,swing:.34,roll:.033,heavy:.9},ox:{walk:.84,run:4,swing:.37,roll:.051,heavy:1},
 pig:{walk:.68,run:3.6,swing:.46,roll:.069,heavy:.67},goat:{walk:.94,run:5,swing:.49,roll:.025,heavy:.34},
 horse:{walk:1.4,run:8,swing:.43,roll:.028,heavy:.87,tail:[[.26,.3],[-.06,.08],[-.12,-.14]],gaits:1},
 galebreaker:{walk:2,run:15,heavy:1},
 cinderback:{walk:1.45,run:10.5,swing:.35,roll:.052,heavy:1,warn:.35},
 warbear:{walk:1.18,run:7.6,swing:.38,roll:.05,heavy:1,gaits:.82,warn:.25},
 sedgemaw:{walk:1.4,run:6,swing:.32,roll:.04,heavy:1,crawl:1,warn:.38},
 marshdrake:{walk:.74,run:4.9,swing:.38,roll:.05,heavy:1,crawl:1,warn:.24},
 lasthatch:{walk:1.1,run:5.6},
 reddrummer:{walk:1.08,run:5.2},
 longcarry:{walk:.87,run:3.1,swing:.37,roll:.034,heavy:1,crawl:1,warn:.3},
 vesksnapper:{walk:.39,run:1.65,swing:.43,roll:.062,heavy:1,crawl:1,warn:.26},
 irontusk:{walk:1.65,run:9.8,swing:.39,roll:.034,heavy:1,gaits:1.15,rack:1.13,warn:-.37},
 barrowhound:{walk:1.36,run:8.7,swing:.45,roll:.024,heavy:.38,gaits:.72,warn:.31,tail:[[0,.32],[0,.22]]},
 redthroat:{walk:1.7,run:10,swing:.44,roll:.023,heavy:.65,locks:.022,gaits:.78,tail:[[.05,.43],[0,.27]],warn:.39},
 bear:{walk:1.0,run:7,swing:.42,roll:.05,heavy:1},wolf:{walk:1.5,run:8,swing:.5,roll:.02,heavy:.4},fox:{locks:.017,walk:1.1,run:7,swing:.52,roll:.015,heavy:.2},
 moose:{walk:1.4,run:8,swing:.42,roll:.03,heavy:.9},buck:{walk:1.2,run:9,swing:.46,roll:.015,heavy:.3},doe:{walk:1.2,run:9,swing:.46,roll:.015,heavy:.3},sheep:{walk:.8,run:4,swing:.4,roll:.03,heavy:.5},turtle:{walk:.1,run:.5,swing:.5,roll:.03,heavy:.2},skunk:{walk:.5,run:2,swing:.5,roll:.07,heavy:.3},
 beaver:{walk:.45,run:1.6,swing:.55,roll:.08,heavy:.6},otter:{walk:.8,run:4,swing:.55,roll:.06,heavy:.3,arch:1},raccoon:{walk:.6,run:4,swing:.48,roll:.06,heavy:.4},
 hare:{locks:.009,walk:1.1,run:9,swing:.62,roll:0,heavy:.1,hop:1},porcupine:{walk:.35,run:1.1,swing:.42,roll:.09,heavy:.6},
 goose:{walk:.85,run:4.2,swing:.45,roll:.06,heavy:.2},gander:{walk:.92,run:4.4,swing:.45,roll:.06,heavy:.2}
}
manners.dog=manners.cur={walk:1.25,run:6.2,swing:.446,roll:.022,heavy:.25}
const bow={elk:1.36,horse:1.55,goat:1.55,cow:1.37,ox:1.37,pig:1.03,moose:1.05,buck:1.4,doe:1.4,sheep:1.4}
const mix=(a,b,t)=>a+(b-a)*t,soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
let plume,white,preyGeo,preyMat
// A few locks along a short-haired animal's outline. Each shares
// the skin, joints and UVs of the triangle it grows from. Leave the
// ears, muzzle and feet clean and draw only the close coat this way.
function guardHairs(kind,g){
 const n=g.attributes.normal,p=g.attributes.position,index=g.index.array
 const size=manners[kind].locks,ids=[],roots=[],tips=[]
 for(let i=0;i<index.length&&ids.length<680;i+=6){
  const a=index[i],b=index[i+1],c=index[i+2],y=p.getY(c),z=p.getZ(c)
  if(y<size*6||z< -size*12||kind==='hare'&&y>.31)continue
  const dx=p.getX(a)-p.getX(b),dy=p.getY(a)-p.getY(b),dz=p.getZ(a)-p.getZ(b)
  if(dx*dx+dy*dy+dz*dz>size*size)continue
  const length=size*(.55+.4*sin(c*42.36))
  ids.push(c);roots.push(i)
  tips.push(p.getX(c)+length*n.getX(c),y+length*(n.getY(c)-.52),z+length*(n.getZ(c)+.45))
 }
 const geo=new T.BufferGeometry(),corners=new Uint16Array(index.length+ids.length*3)
 corners.set(index)
 for(const [key,attr] of Object.entries(g.attributes)){
  const w=attr.itemSize,src=attr.array,arr=new src.constructor(src.length+w*ids.length)
  arr.set(src)
  if(key==='position')arr.set(tips,src.length)
  else for(let j=0;j<ids.length;j++)for(let k=0;k<w;k++)arr[src.length+j*w+k]=src[ids[j]*w+k]
  geo.setAttribute(key,new T.BufferAttribute(arr,w,attr.normalized))
 }
 for(let j=0;j<ids.length;j++){
  const i=roots[j],k=index.length+j*3
  corners[k]=index[i];corners[k+1]=index[i+1];corners[k+2]=p.count+j
 }
 geo.setIndex(new T.BufferAttribute(corners,1))
 return geo
}
const pupils={
 cinderback:[.298,2.682,-1.972,.047,-.071],
 ox:[.136,1.359,-1.184,.025,.108],
 warbear:[.165,1.093,-1.164,.018,-.021],vesksnapper:[.086,.674,-1.382,.02,-.088],
 irontusk:[.236,2.095,-1.136,.035,-.294],redthroat:[.125,1.207,-.99,.014,.019],
 horse:[.11,2.025,-.963,.023],hare:[.062,.284,-.151,.011]
}
const glass=new T.MeshStandardMaterial({color:0x21150e,roughness:.09})
const sockets=new Map()
export function warmEyes(root){
 const eyes=gaze('vesksnapper')
 eyes.geometry=eyes.geometry.clone()
 warmLayout(root,eyes)
}
function gaze(kind){
 if(!sockets.has(kind)){
  const [x,y,z,r,mid=0]=pupils[kind],[,hx,hy,hz]=book[kind].joints.head
  const ball=new T.SphereGeometry(r,10,7).scale(.76,.86,1)
  const pair=[1,-1].map(side=>ball.clone().translate(mid+x*side-hx,y-hy,z-hz+(kind==='cinderback'?side*.023:0)))
  sockets.set(kind,mergeGeometries(pair))
 }
 return new T.Mesh(sockets.get(kind),glass)
}
export function animalRig(kind,scale=1,pace){
 const p=beast(kind),{joints}=book[kind],way=pace||manners[kind]||manners.fox
 const group=new T.Group(),mesh=new T.SkinnedMesh(p.levels[1],p.material),bones={}
 followActor(mesh,5)
 group.name=kind;mesh.castShadow=mesh.receiveShadow=true;mesh.isGoods=true;mesh.matrixAutoUpdate=false
 for(const [name,[up,x,y,z]] of Object.entries(joints)){
  const b=bones[name]=new T.Bone(),u=up&&joints[up]
  b.name=name;b.position.set(x-(u?u[1]:0),y-(u?u[2]:0),z-(u?u[3]:0));b.rotation.order='YXZ'
  ;(bones[up]||mesh).add(b)
 }
 mesh.bind(new T.Skeleton(Object.values(bones)))
 // Shots are judged on the same limbs for every animal. A bird's folded wings
 // and a skin without legs count as the body they lie against.
 for(const side of [1,-1])for(const [end,body] of [['f','chest'],['b','hips']])for(const k of ['u','l','f'])
  bones[end+k+side]??=bones[end+k+(side>0?'+':'-')]||bones[body]
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.5*(joints.hips[2]),0),4)
 group.add(mesh);group.scale.setScalar(scale);const {low,high}=book[kind];carry(group,high[0]+.28,high[1]+.25,max(high[2],-low[2])+(way.gaits?.55:.2))
 return {group,bones,mesh,p,joints,way,high}
}
export function makeBeast(kind,{scale=1,seed=0,index=0,palette,prey,pace,coat,crowns,soles,close=detail}={}) {
 if(kind==='barkback')kind='quarrywarden'
 if(kind==='raven'||kind==='owl'||kind==='peregrine')return highBird(kind,scale,seed)
 if(kind==='rattlesnake')return massasauga(scale,seed)
 if(kind==='goose'||kind==='gander')return makeGoose({kind,coat:coat||(kind==='gander'?'toulouse':'white'),scale,seed,close})
 if(kind==='eagle'||kind==='heron'){
  const bird=makeBird(kind,{scale})
  return {...bird,update(t,dt,speed,want,d){bird.draw(dt,d)}}
 }
 if(kind==='osprey'||kind==='cormorant'){
  const bird=fisher(palette,kind==='osprey')
  bird.group.scale.setScalar(scale)
  return {...bird,update(t,dt,speed,want,d){bird.update(0,2,d)}}
 }
 if(!known(kind))return little(kind,scale,index,close,beast)
 const {group,bones,mesh,p,joints,way,high}=animalRig(kind,scale,pace)
 if(kind==='bat')return {group,bones,mesh,dispose(){mesh.skeleton.dispose()},
  update(t,dt,speed,want,d){
   mesh.geometry=p.levels[d<6?0:d<18?1:2];mesh.visible=p.ready
   const phase=t*24+seed,beat=sin(phase)
   bones.hips.position.y=joints.hips[2]-.011*beat
   bones.head.rotation.x=.09*cos(phase)
   for(const side of ['+','-']){
    const s=side==='+'?-1:1
    bones['arm'+side].rotation.z=s*(.13+.7*beat)
    bones['hand'+side].rotation.z=s*(.48*sin(phase-1.22)-.14)
    bones['hand'+side].rotation.y=s*.51*max(0,cos(phase))
   }
  }}
 if(kind==='woodpecker'||kind==='chickadee'||kind==='grouse'){
  const grouse=kind==='grouse',downy=kind==='woodpecker'
  return {group,bones,mesh,kind,dispose(){mesh.skeleton.dispose()},update(t,dt,speed,want={},d=0){
   mesh.geometry=p.levels[d<10&&close?0:d<30?1:2];mesh.visible=p.ready
   const lift=want.air?1:want.beat||0,clock=t*(grouse?34:47)+seed
   const hop=max(0,sin(clock*.39))*min(1,speed)*(!lift?1:0)
   bones.hips.position.y=joints.hips[2]+(grouse?.026:.014)*hop
   bones.hips.rotation.x=lift*(downy?-.43:-.22)
   bones.hips.rotation.z=(want.fall||0)*1.51
   bones.head.rotation.x=downy&&sin(t*2)>.71?-.27-.26*sin(74*t):.085*sin(t*3+seed)
   bones.head.rotation.y=.37*sin(t*2+seed)*(1-lift)
   bones.tail.rotation.x=.13*sin(t*6.1+seed)
   for(const side of ['+','-']){
    const w=bones['wing'+side],s=side==='+'?1:-1
    // Roll the feather fan against the flank before swinging it aft.
    const tuck=1-lift
    // Fold the fan beneath the sculpted coverts. Its root is inside
    // the shoulder, so no hard edge sticks through at rest.
    w.scale.setScalar(.035+.965*lift)
    w.rotation.set(1.52*tuck,s*(1.76*tuck+.14*lift),s*(.15-lift*.91*sin(clock)),'YXZ')
   }
  }}
 }
 if(kind==='frog'||kind==='squirrel'||kind==='chipmunk')return brushPose(kind,group,mesh,bones,p,close,seed)
 const armour=kind==='cinderback'&&siegeIron(bones)
 const island=kind==='sedgemaw'&&roost(bones)
 if(island||kind==='longcarry')mesh.boundingSphere.radius=7
 const point=new T.Vector3(),delta=new T.Vector3(),inv=new T.Quaternion()
 function settleFoot(q,floor){
  point.copy(q.sole)
  for(let b=q.e;b!==mesh;b=b.parent)point.multiply(b.scale).applyQuaternion(b.quaternion).add(b.position)
  point.multiply(group.scale).applyQuaternion(group.quaternion).add(group.position)
  const rise=floor(point.x,point.z)-point.y
  delta.set(0,max(-.41,min(.41,rise))*q.contact,0)
  for(const b of [group,bones.hips,q.f==='f'?bones.chest:null,q.u]){
   if(b)delta.applyQuaternion(inv.copy(b.quaternion).invert()).divide(b.scale)
  }
  q.l.position.addScaledVector(delta,.53)
  q.e.position.addScaledVector(delta.applyQuaternion(inv.copy(q.l.quaternion).invert()),.47)
 }
 if(kind==='lasthatch'||kind==='reddrummer'){
  const fly=kind==='lasthatch',pose=fly&&hatchPose(bones)
  const feet=Object.keys(bones).filter(k=>k.startsWith('foot')).map(name=>{
   const e=bones[name],l=e.parent
   return {e,l,u:l.parent,contact:1,shin:l.position.clone(),toe:e.position.clone(),sole:new T.Vector3(0,-joints[name][2],0)}
  })
  mesh.boundingSphere.radius=fly?9:6
  return {group,mesh,bones,kind,way,dispose(){mesh.skeleton.dispose()},
   update(t,dt,speed=0,want={},d=0){
    mesh.geometry=p.levels[d<42?0:d<144?1:2];mesh.visible=p.ready
    const fall=want.fall||0
    bones.hips.position.y=joints.hips[2]-fall*(fly?.92:1.04)
    bones.hips.rotation.z=fall*(fly?.74:1.09)
    if(fly){
     pulse.value.set(t*6.2,want.dusk??1)
     pose(t,d,want)
    }else{
     const breath=sin(t*2.71),load=want.wind||0,hit=want.swing||0
     const drums=want.move==='roll'?9:5
     const beat=load*(.5-.5*cos(load*drums*6.28)),flare=(want.angry?.52:0)+.39*load
     bones.neck.rotation.x=.027*breath-.16*load+.34*hit+.48*fall
     bones.head.rotation.y=.26+.082*sin(1.28*t)+.087*Math.tanh(12*sin(2.72*t))
     bones.crest.rotation.x=.041*sin(t*3.16)-flare*.18
     bones.tail.rotation.x=.08*sin(t*1.13)-.19*load
     bones.jaw.rotation.x=-.14*beat
     for(const side of [-1,1]){
      bones['wing'+side].rotation.set(.46*beat,side*.23*load,-side*(.043*breath+.012*sin(t*7.8)+.94*beat+.35*hit))
      bones['ruff'+side].rotation.set(.074*breath,side*flare*.21,-side*flare*.43)
      bones['bib'+side].rotation.x=.046*sin(4.16*t+side*.24)+.137*beat
      bones['fan'+side].rotation.z=side*(.17*flare+.028*breath)
     }
    }
    for(const q of feet){
     q.l.position.copy(q.shin);q.e.position.copy(q.toe)
     if(want.floor&&!want.air&&d<43)settleFoot(q,want.floor)
    }
   }}
 }
 if(kind==='galebreaker')return {group,mesh,bones,kind,way,dispose(){mesh.skeleton.dispose()},update:cragPose(mesh,bones,p)}
 if(bones.fin1){
  const huge=kind!=='sturgeon'
  mesh.boundingSphere.radius=huge?9:3
  let phase=seed,load=0
  return {group,mesh,bones,kind,way,dispose(){mesh.skeleton.dispose()},
   update(t,dt,speed=0,want={},d=0){
    mesh.geometry=p.levels[d<(huge?48:14)?0:d<(huge?105:48)?1:2]
    mesh.visible=p.ready
    load+=(min(1,speed/(huge?8:3))-load)*min(1,dt*6)
    phase+=dt*((huge?2.1:3.6)+load*5)
    const snap=want.swing||0,pull=want.wind||0,side=want.side||1
    bones.hips.rotation.y=sin(phase)*(.046+.09*load)+.18*side*(pull-snap)
    bones.hips.rotation.z=sin(phase-.8)*.058+(want.caught?.97:0)+snap*.43*side
    bones.head.rotation.x=.046*sin(phase+.9)+snap*.25
    bones.head.rotation.y=-bones.hips.rotation.y*.66
    if(kind==='drowned'){
     bones.head.rotation.x=.13*pull-.39*(want.tired||0)-.32*snap
     bones.hips.rotation.z*=.45
    }
    if(bones.jaw){
     bones.jaw.rotation.x=.017-.59*snap-.21*pull
     bones.jaw.position.y=joints.jaw[2]+.214*(1-snap)
    }
    for(let i=0;i<5;i++)bones['tail'+i].rotation.y=(.064+load*.093+.16*snap)*sin(phase-.74*i)
    for(const s of [-1,1]){
     const fin=bones['fin'+s]
     fin.rotation.z=s*(.15*sin(phase-.45)+snap*.47)
     fin.rotation.y=s*(.14*cos(phase)+.33*load)
     if(kind==='drowned'){
      fin.rotation.z-=s*(s===side?.93:.31)*(pull-snap)
      fin.rotation.x=.64*pull-.49*snap
     }
    }
   }}
 }
 const trim=addTrim(kind,bones)
 const saddle=kind==='warbear'&&fitWarSeat(bones)
 const eyes=close&&pupils[kind]&&gaze(kind)
 if(eyes)bones.head.add(eyes)
 const articulation=Object.values(bones)
 const base=bones.hips.position.clone(),legs=[['b',1,0],['f',1,.25],['b',-1,.5],['f',-1,.75]].map(([f,s,at])=>({f,s,at,u:bones[f+'u'+s],l:bones[f+'l'+s],e:bones[f+'f'+s]}))
 // A tail hangs clear of the legs, and streams out behind at a run.
 const deer=kind==='buck'||kind==='doe'
 let flag
 if(deer){
  plume??=new T.SphereGeometry(1,9,6).scale(.059,.119,.032)
  white??=new T.MeshStandardMaterial({color:0xfff8eb,roughness:1})
  flag=new T.Mesh(plume,white);flag.position.set(0,-.107,.032)
  bones.tail0.add(flag)
 }
 if(kind==='fox'&&prey&&bones.head){
  preyGeo??=new T.SphereGeometry(1,8,6).scale(.11,.045,.052)
  preyMat??=new T.MeshStandardMaterial({color:0x6b5340,roughness:.95})
  const catchMesh=new T.Mesh(preyGeo,preyMat);catchMesh.position.set(0,-.03,-.105);catchMesh.rotation.z=.22
  bones.head.add(catchMesh)
 }
 const lift=way.tail||(deer?[[0,2.42]]:[]),reach=joints.hips[2],tails=Object.keys(bones).filter(k=>k.startsWith('tail')).map(k=>bones[k])
 // In the stance half of a walk the sole travels back at exactly
 // ground speed. Correct the last few cm for haunch height, roll and
 // the individual lengths of the four scanned legs.
 if(bones.arm1||bones.root0){
  const pose=(bones.root0?rootWalk:upright)(bones,base,scale,seed),crown=shepherd(kind,group,mesh,bones,crowns)
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,high[1]*.5,0),high[1])
  return {group,mesh,bones,kind,way,rest:base,
   dispose(){if(crown)crowns.delete(crown);mesh.skeleton.dispose()},
   update(t,dt,speed=0,want={},d=0){
    mesh.geometry=p.levels[d<min(40,high[1]*5)*scale?0:d<min(112,high[1]*15)*scale?1:2]
    mesh.visible=p.ready
    if(p.dry)mesh.material=want.dry?p.dry:p.material
    if(crown)crown.shaking=speed>.1||want.fall>0&&want.fall<1||want.swing>0
    pose(t,dt,speed,want)
   }}
 }
 const stepLength=4*Math.min(...legs.map(l=>joints[l.u.name][2]))*sin(way.swing)
 for(const l of legs){
  const [,x,y,z]=joints[l.e.name]
  // On a swimming animal the scanned toe can be well above the
  // ground even at rest. Follow that toe rather than the ankle.
  const [tx,ty,tz]=soles?.[l.e.name]||[x,0,z]
  l.sole=new T.Vector3(tx-x,ty-y,tz-z);l.rest=new T.Vector3(tx,0,tz)
  l.shin=l.l.position.clone();l.toe=l.e.position.clone()
 }
 function plant(l,weight,tread){
  const {u,l:k,e}=l
  // A hoof on the drum follows an arc. Turn the toe with the planks.
  const angle=tread?(l.rest.z+l.travel+tread.offset)/tread.radius:0
  if(tread)e.rotation.x+=(-angle-u.rotation.x-k.rotation.x-e.rotation.x)*weight
  point.copy(l.sole)
  for(let b=e;b!==mesh;b=b.parent)point.applyQuaternion(b.quaternion).add(b.position)
  delta.copy(l.rest).sub(point)
  delta.z+=l.travel
  if(tread){
   delta.z=tread.radius*sin(angle)-point.z-tread.offset
   delta.y+=tread.radius*(1-cos(angle))-tread.rise
  }
  delta.multiplyScalar(weight).clampLength(0,reach*.24)
  delta.applyQuaternion(inv.copy(bones.hips.quaternion).invert())
  if(l.f==='f')delta.applyQuaternion(inv.copy(bones.chest.quaternion).invert())
  delta.applyQuaternion(inv.copy(u.quaternion).invert())
  k.position.addScaledVector(delta,.56)
  e.position.addScaledVector(delta.applyQuaternion(inv.copy(k.quaternion).invert()),.44)
 }
 const walker=way.gaits&&gaits({bones,joints,mesh,legs,way})
 let phase=seed%1,gait=0,mood={graze:0,rear:0,sit:0,sleep:0,swim:0,look:0,alert:0,tired:0},posed=false,carryDt=0,stagger=(seed%5)*.017
 return {group,mesh,bones,kind,way,rest:base,
  dispose(){if(armour)armour.dispose();if(island)island.dispose();mesh.skeleton.dispose()},
  // speed in m/s over the ground. want: graze, rear, sit, sleep, swim, look (-1..1), up (head).
  update(t,dt,speed=0,want={},d=0){
   // A wolf can reach a new arrival before the detail queue gets a turn.
   // Promote the existing skin request once, while still outside warning range.
   if(!p.ready&&!p.nearThreat&&d<64&&(quarry[kind]?.warn||want.angry||want.wind||want.alert)){
    p.nearThreat=true
    bump('beast:'+kind,PRI.FIRST)
   }
   mesh.geometry=p.levels[kind==='hollowking'?(d<29?0:d<94?1:2):d<14?0:d<55?1:2]
   mesh.visible=p.ready
   if(trim)trim.visible=p.ready&&d<(kind==='elk'?95:kind==='lynx'?20:48)
   if(armour)armour.update(t,d,want)
   if(island)island.update(t,dt,d,speed>.3||want.wind||want.alert>.5)
   if(saddle)saddle.visible=d<68
   if(eyes)eyes.visible=d<11&&mood.sleep<.44
   // Distant or deeply sleeping animals do not need 60 Hz bone updates.
   const quiet=!want.move&&!want.flinch&&!want.fall&&!want.air&&!want.swim
   if(posed&&p.ready&&quiet&&(d>38||mood.sleep>.98&&mood.sit>.98&&gait<.02&&speed<.02&&(want.sleep||0)>.9)){
    const gap=(d>75?(speed<.1?.25:.1):d>38?(speed<.1?.12:.05):.066)+stagger
    if(carryDt+dt<gap){carryDt=min(1,carryDt+dt);return false}
    dt+=carryDt;carryDt=0;stagger=0
   }else if(carryDt){dt+=carryDt;carryDt=0}
   if(p.ready)posed=true
   const e24=1-Math.exp(-dt*2.4),e3=1-Math.exp(-dt*3),e6=1-Math.exp(-dt*6)
   if(want.swim)mood.swim=1
   mood.graze+=((want.graze||0)-mood.graze)*(deer&&want.alert?1-Math.exp(-dt*11):e24)
   mood.rear+=((want.rear||0)-mood.rear)*(want.move?1-Math.exp(-dt*9):e24)
   mood.sit+=((want.sit||0)-mood.sit)*e24
   mood.sleep+=((want.sleep||0)-mood.sleep)*e24
   mood.swim+=((want.swim||0)-mood.swim)*e24
   mood.look+=((want.look||0)-mood.look)*e3
   mood.alert+=((want.alert||0)-mood.alert)*(deer?e6:e24)
   mood.tired+=((want.tired||0)-mood.tired)*(want.tired||mood.tired>.001?1-Math.exp(-dt*11):e24)
   gait+=(speed-gait)*e6
   // A hare has no walk. It sits, or it hops.
   const run=way.crawl?0:way.hop?soft(gait/.5):soft((gait-way.walk*1.25)/(way.run*.55-way.walk)),go=soft(gait/(way.walk*.5)),A=way.swing*(1+.55*run)*go
   const stride=mix(stepLength,4*reach*sin(way.swing*1.55)*1.9,run)
   phase=(phase+dt*speed/max(.05,stride*scale))%1
   const breath=sin(t*(1.7-mood.sleep*.85+run*4)+seed*9),w=phase*tau
   for(let i=0;i<articulation.length;i++)articulation[i].rotation.set(0,0,0)
   if(walker)walker.step(t,dt,speed/scale,want,mood,breath,seed)
   else{
   for(let i=0;i<legs.length;i++){
    const q=legs[i]
    // A walk is four beats. A run gathers the pairs together.
    const at=mix(q.at,q.f==='b'?(q.s>0?0:.1):(q.s>0?.5:.6),run),a=w+at*tau,s=sin(a),lift=max(0,cos(a))*go
    if(q.f==='f'){q.u.rotation.x=A*s+.1*lift;q.l.rotation.x=-(.75+.7*run)*lift*way.swing*2;q.e.rotation.x=-.45*lift-.25*A*min(0,s)}
    else{q.u.rotation.x=A*s*.95+.22*lift;q.l.rotation.x=-(.8+.5*run)*lift*way.swing*2;q.e.rotation.x=.75*lift*way.swing*2-.2*A*s}
    q.l.position.copy(q.shin);q.e.position.copy(q.toe)
    // The shell stays level. A splayed elbow swings out to clear its rim.
    if(way.crawl){
     q.u.rotation.y=q.s*A*s*.75
     q.u.rotation.z=-q.s*.29*lift
     q.l.rotation.x*=.38
     q.e.rotation.x=-q.u.rotation.x-q.l.rotation.x
    }
    const f=((phase+at+.75)%1)
    q.travel=go*stepLength*(f<.5?f-.25:.25-.5*soft((f-.5)*2))
    q.contact=1-soft((f-.5)*12)*soft((1-f)*12)*go
   }
   const bob=go*(1-run)*.018*cos(2*w)+run*(way.hop?.16*max(-.2,sin(w+.6)):.055*sin(w+.6))
   bones.hips.position.set(base.x,base.y*(1+bob),base.z)
   const sw=sin(w),cw=cos(w),s2w=sin(2*w),still=(1-go)*(1-mood.sleep)
   bones.hips.rotation.set(.009*breath-run*(way.hop?.3:way.arch?.34:.15)*cw*go,.05*sw*go,way.roll*sw*go)
   bones.chest.rotation.set(run*(way.hop?.36:way.arch?.6:.24)*cw*go+.012*breath,-.08*sw*go,-way.roll*sw*go*.6)
   bones.neck.rotation.set(-.03*breath-.05*s2w*go-run*.18-mood.graze*(bow[kind]??.62),mood.look*.45+.06*sin(t*.4+seed*5)*still,0)
   bones.head.rotation.set(.04*sin(2*w+.8)*go+.02*breath-mood.graze*.28+mood.graze*.05*sin(t*5+seed)+(want.up||0)*.4,mood.look*.5+.05*sin(t*.63+seed*3)*still,0)
   }
   if(way.crawl){
    // Draw back behind the forefeet before shooting the neck out.
    const bite=soft(want.swing||0),coil=soft(want.wind||0)*(1-bite)
    bones.neck.position.z=joints.neck[3]-joints.chest[3]+reach*(.32*coil-.48*bite)
    bones.head.rotation.x-=.21*mood.alert+.19*coil
   }
   if(kind==='cow'){
    const nod=go*sin(w)
    bones.neck.rotation.x-=.12+.034*nod
    bones.head.rotation.x-=.055-.041*nod
   }
   const alarm=deer?max(run,want.run||0):run
   if(flag){
    flag.visible=alarm>.18;flag.scale.setScalar(alarm)
    bones.neck.rotation.x+=.24*mood.alert
    bones.head.rotation.x-=.21*mood.alert
   }
   for(let i=0;i<tails.length;i++){
    const b=tails[i]
    b.rotation.set(.07*sin(t*.9+i)-(lift[i]?.[0]||0)-alarm*(lift[i]?.[1]||.08),(.16+.1*i)*sin(t*(1.4+run*2)+seed*4-i*.8)*(1-mood.sleep*.8),0)
   }
   if(kind==='bear'&&want.forage>.05&&mood.rear<.1&&!want.move){
    const fg=soft(want.forage),dig=sin(t*4.2+seed)
    bones.neck.rotation.x-=.55*fg;bones.head.rotation.x-=.25*fg;bones.head.rotation.y+=.22*fg*dig
    bones.chest.rotation.y+=.12*fg*dig
    for(const q of legs)if(q.f==='f'){
     const p=max(0,q.s*dig)*fg
     q.u.rotation.x+=.78*p;q.l.rotation.x-=.52*p
    }
   }
   if(mood.rear>.01){
    // Up on the hind legs to have a proper look.
    const r=soft(mood.rear),k=1.12*r
    bones.hips.rotation.x+=k;bones.hips.position.y+=reach*.1*r;bones.hips.position.z+=reach*.12*r
    for(const q of legs)if(q.f==='b'){q.u.rotation.x-=k*.84;q.l.rotation.x-=.12*r}else{q.u.rotation.x-=.42*r+.06*r*sin(t*2+q.s);q.l.rotation.x+=.72*r;q.e.rotation.x-=.4*r}
    bones.neck.rotation.x-=.62*r;bones.head.rotation.x-=.42*r;bones.head.rotation.y+=.3*r*sin(t*.8)
   }
   if(mood.sit>.001){
    const rest=soft(mood.sit)
    bones.hips.position.y-=rest*reach*(kind==='pig'?.42:kind==='sheep'?.45:.55)
    for(let i=0;i<legs.length;i++){
     const q=legs[i],sign=q.f==='b'?1:-1
     q.u.rotation.x+=sign*1.01*rest
     q.l.rotation.x-=sign*2.15*rest
     q.e.rotation.x+=sign*.76*rest
    }
   }
   if(mood.sleep>.001){
    const sl=soft(mood.sleep),side=seed<.5?1:-1
    bones.hips.position.y-=sl*reach*.08
    bones.hips.rotation.z+=sl*.12*side
    bones.neck.rotation.x-=sl*.46
    bones.neck.rotation.y+=sl*.22*side
    bones.head.rotation.x-=sl*.24
    bones.head.rotation.y+=sl*.28*side
   }
   if(!walker&&mood.sit<.01&&d<24&&(soles||gait>.02||speed>.02||want.tread)&&run<1&&mood.rear<.1&&!want.swim){
    for(let i=0;i<legs.length;i++){const q=legs[i];if(q.contact>0)plant(q,q.contact*(1-run)*(1-mood.rear*10),want.tread)}
   }
   if(want.move||want.flinch||want.fall||mood.alert>.01){
    const {move,wind=0,run=0,swing=0,flinch=0,fall=0,side=1}=want
    const load=soft(wind)*(1-run),hit=soft(swing),drop=soft(fall)
    const paw=move==='swipe',leap=move==='leap',rush=move==='charge'||move==='rush'
    // Coil, then reach from the shoulders. For a swipe the leading
    // foreleg clears the ground and crosses in front of the chest.
    if(want.zone&&(load||hit)&&!paw){
     const high=want.zone==='top'?1:want.zone==='low'?-1:0
     const arc=high?0:side*(load*.43-hit*.59)
     bones.chest.rotation.y+=arc*.52
     bones.neck.rotation.y+=arc
     bones.neck.rotation.x+=high*(.32*load-.24*hit)
     bones.head.rotation.x+=high*(.14*load-.21*hit)
     bones.hips.position.y-=reach*(high<0?.13:high>0?-.072:0)*load
    }
    if(paw){
     bones.chest.rotation.y+=side*(load*.39-hit*.52)
     for(const q of legs)if(q.f==='f'&&q.s===side){
      q.u.rotation.x+=load*1.06+hit*1.27
      q.u.rotation.z+=side*(load*.55-hit*.61)
      q.l.rotation.x+=load*.39-hit*.22
     }
    }
    if(leap||rush){
     bones.hips.position.y+=reach*((leap?.31:.05)*run-(leap?.26:.08)*load)
     bones.neck.rotation.x-=load*.39+run*(leap?.04:.32)
     bones.head.rotation.x+=leap?.3*load:.09*run
     if(leap)for(const q of legs)q.u.rotation.x+=(q.f==='f'?.83:-.51)*run
    }
    bones.neck.rotation.x+=mood.alert*(way.warn??(kind==='wolf'?.52:.12))-.31*mood.tired-.29*hit+.3*flinch
    if(want.caught){
     bones.neck.rotation.x-=.61+.09*sin(t*14)
     bones.head.rotation.z+=.18*sin(t*12)
    }
    if(move==='maul'&&(kind==='redthroat'||kind==='barrowhound')){
     // The hounds draw their chin back to the breast before going for the throat.
     bones.neck.rotation.x+=.73*load-.1*hit
     bones.head.rotation.x-=.6*load-.37*hit
     bones.head.rotation.z+=side*(.34*load-.5*hit)
     bones.chest.rotation.x+=.16*load
    }
    if(move==='sweep'){
     bones.neck.rotation.y+=side*(load*.94-hit*1.14)
     bones.head.rotation.z+=side*(load*.31-hit*.53)
    }
    if(move==='toss')bones.neck.rotation.x+=hit*.84-load*.74
    if(move==='stamp'){
     bones.chest.rotation.x+=.27*load-.17*hit
     for(const q of legs)if(q.f==='f'){q.u.rotation.x+=.87*load;q.l.rotation.x+=.46*load}
    }
    if(want.call){
     const lift=Math.sin(Math.PI*want.call)
     bones.neck.rotation.x+=.79*lift
     bones.head.rotation.x+=.4*lift
    }
    if(want.part==='head')bones.head.rotation.x+=.63*flinch
    if(want.part==='leg')bones.hips.position.y-=reach*.21*flinch
    bones.chest.rotation.z+=side*flinch*(way.crawl?.065:.24)
    bones.hips.position.y-=reach*(.12*mood.tired+.09*flinch)
    if(drop&&way.crawl){
     // Fold the legs under the shell. Its broad belly comes down flat.
     bones.hips.position.y-=reach*.39*drop
     bones.tail0.rotation.x-=.2*drop
     bones.neck.rotation.x-=.38*drop
     bones.head.rotation.x-=.18*drop
     for(const q of legs){
      q.l.position.y+=(q.f==='b'?.165:.11)*drop
      q.u.rotation.z-=q.s*.73*drop
      q.e.rotation.z+=q.s*.51*drop
     }
    }else if(drop&&kind==='hollowking'){
     // The foreknees catch him first, then the haunches settle.
     const bend=soft(min(1,drop*1.6)),rest=soft(max(0,(drop-.27)/.73))
     bones.hips.position.y-=.31*bend+.83*rest
     bones.hips.rotation.x-=.46*(bend-rest)
     bones.neck.rotation.x-=.54*drop
     bones.head.rotation.x-=.33*drop
     for(const q of legs){
      const front=q.f==='f',k=front?bend:rest
      q.u.rotation.x+=(front?.84:-.87)*k
      q.l.rotation.x+=(front?-2.11:2.19)*k
      q.e.rotation.x+=(front?.46:-.63)*k
     }
    }else if(kind==='longcarry'&&drop){
     bones.hips.position.y-=.48*drop
     bones.neck.rotation.x-=.43*drop
     bones.head.rotation.z+=.27*drop
     for(const q of legs)q.u.rotation.z+=q.s*drop*.43
    }else if(drop){
     bones.hips.rotation.z+=side*1.48*drop
     if(way.rack){bones.neck.rotation.y-=side*.23*drop;bones.head.rotation.z-=side*way.rack*drop}
     bones.hips.position.y*=1-.67*drop
     for(const q of legs){q.u.rotation.x+=drop*.58;q.l.rotation.x-=drop*1.16}
    }
   }
   if(mood.swim>.01){
    const r=mood.swim,kick=t*5+seed
    for(const q of legs){q.u.rotation.x=mix(q.u.rotation.x,(q.f==='b'?-.9:.35)+.35*sin(kick+q.at*tau),r);q.l.rotation.x=mix(q.l.rotation.x,-.5,r)}
    if(kind==='marshdrake'||island){
     const beat=t*(2.7+go*1.9)+seed
     bones.hips.rotation.set(.012*breath,.085*sin(beat),.022*sin(beat))
     bones.chest.rotation.set(.012*breath,-.13*sin(beat),0)
     if(island&&want.move==='sweep'){
      const turn=(want.wind||0)*.48-(want.swing||0)*1.01
      bones.hips.rotation.y+=turn
     }
     bones.neck.rotation.x+=.018-.095*soft(want.wind||0)
     for(let i=0;i<tails.length;i++)tails[i].rotation.set(0,(.13+i*.052)*sin(beat-.95*i)*(.45+.55*go)+(island&&want.move==='sweep'?bones.hips.rotation.y*.58:0),0)
    }else{
    const otter=kind==='otter'
    bones.neck.rotation.x=mix(bones.neck.rotation.x,otter?-.32:.3,r)
    bones.hips.rotation.x=mix(bones.hips.rotation.x,(otter?.025:.1)+.03*sin(t*1.7),r)
    bones.chest.rotation.x*=1-r
    for(let i=0;i<tails.length;i++)tails[i].rotation.y=.35*sin(t*2.4-i)*r
    }
   }
   if(kind==='borrower'){
    // The wrists and ankles draw the sheet taut. Keep the stern trailing
    // behind the shoulders and drop the nose to sight the landing.
    const spread=want.air?1:(want.spread||0)*.6
    for(const q of legs){
     const front=q.f==='f'
     q.u.scale.y=1+spread*.91
     q.u.rotation.z=mix(q.u.rotation.z,-q.s*1.51,spread)
     q.u.rotation.x=mix(q.u.rotation.x,front?.12:-.15,spread)
     q.u.rotation.y=q.s*(front?-.24:.31)*spread
     q.l.rotation.x=mix(q.l.rotation.x,front?-.18:.13,spread)
     q.e.rotation.z=q.s*spread*1.19
    }
    if(want.air){
     bones.hips.rotation.x=-.045+.045*sin(t*4)
     bones.chest.rotation.set(.035,0,0)
     bones.neck.rotation.x=-.142
     bones.head.rotation.x=-.074
    }else if(!want.fall){
     bones.head.rotation.x*=.41
     bones.neck.rotation.x+=.31*mood.tired
     bones.hips.rotation.y+=.046*sin(t*1.62)
     bones.chest.rotation.y-=.092*sin(t*1.62)
    }
    for(let i=0;i<tails.length;i++){
     tails[i].rotation.y=(.168+.036*i)*sin(t*1.56-.98*i)
     tails[i].rotation.x=(want.air?-.113:.042)*cos(i*.67)+.03*sin(t*2-i)
    }
   }
   if(kind==='longcarry'){
    // Draw the head in for almost the whole warning. The neck uncoils
    // in the last fifth of a second and stays out over the hook.
    const bill=want.move==='bill',wind=want.wind||0,hit=want.swing||0
    const load=bill?soft(wind*1.3):0,snap=bill?max(soft((wind-.89)/.11),soft(hit)):0
    const rest=bill?mood.tired:0,coil=load*(1-snap)
    bones.neck.position.z=joints.neck[3]-joints.chest[3]+.62*coil-1.84*snap-.43*rest
    bones.neck.rotation.x+=.19*coil-.21*rest+.2*hit
    bones.head.rotation.x+=.27*load-.3*snap
    bones.jaw.rotation.x=-.035-.027*breath-.79*load-.13*rest-.17*(want.fall||0)
    if(want.move==='gunwale'){
     const rock=soft(wind)-soft(hit)
     bones.hips.rotation.z+=rock*.18
     bones.hips.rotation.y+=rock*.27
     bones.neck.rotation.y+=rock*.69
    }
    for(const b of [-1,1]){
     const key='bow'+b,bow=bones[key],age=b===1?want.loose:want.secondBow
     const f=want.bows&(b===1?1:2)?1:min(1,max(0,(age||0)/1.4))
     const pull=want.move==='painter'&&want.lineSide===b?wind:0
     bow.rotation.z=b*(.21*pull+1.4*f)
     bow.position.x=joints[key][1]-b*(pull*.23+f*2.23)
     bow.position.y=joints[key][2]-joints.hips[2]+.16*pull-2.7*f*f
     bow.scale.setScalar(max(.0001,1-soft((f-.82)/.18)))
    }
    for(let i=0;i<tails.length;i++){
     tails[i].rotation.y=(.059+.021*i)*sin(t*.78-.73*i)+(want.move==='gunwale'?.36*(soft(wind)-soft(hit)):0)
     tails[i].rotation.x=.012*cos(i*.86+t)
    }
   }
   // After the body settles, put each planted sole on its own piece
   // of rock. A beast in a tree follows its branch instead.
   if(want.floor&&!want.air&&!want.fall&&d<43)for(const q of legs){
    if(q.f==='f'&&want.move==='swipe'&&q.s===want.side)continue
    settleFoot(q,want.floor)
   }
   if(bones.bell1){
    for(const s of [-1,1]){
     const bell=bones['bell'+s]
     bell.rotation.x=-bones.neck.rotation.x-bones.head.rotation.x+.057*sin(t*3+s)+.45*go*cos(2*w-.6)
     bell.rotation.z=-bones.head.rotation.z+.058*sin(2.4*t+s)+.22*go*sin(w+s)
    }
   }
   if(bones.charm){
    // A heavy pendant hangs plumb and swings a beat behind the chest.
    const tilt=bones.neck.rotation.x+bones.chest.rotation.x+bones.hips.rotation.x
    bones.charm.rotation.x=-tilt+.23*go*sin(2*w-.47)
    bones.charm.rotation.z=.055*sin(3*t)+.08*go*sin(w)-bones.hips.rotation.z
   }
   return true
  }
 }
}
