import * as T from 'three/webgpu'
import {cameraPosition,vec3} from 'three/tsl'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {groveCell,spacing} from '../../shared/grove.js'
import {loadAtlas} from '../../src/atlas.js'
import {shape} from '../../src/woodlandTrees.js'
import {understory} from '../../src/woodlandFloor.js'
import {herb} from '../../src/foliage.js'

const X=-23040,Z=-2150
const {floor,abs,hypot}=Math

async function sheets(renderer){
 const loader=new KTX2Loader().setTranscoderPath('/basis/').detectSupport(renderer)
 const maps={}
 try{
  await Promise.all(['sprays','herbs','portraits','pine','birch','moss'].map(async name=>{
   const bark=['pine','birch','moss'].includes(name)
   const map=await loader.loadAsync(bark?'/materials/'+name+'.c.ktx2':'/forest/'+name+'.ktx2')
   map.colorSpace=T.SRGBColorSpace
   if(bark)map.wrapS=map.wrapT=T.RepeatWrapping
   maps[name]=map
  }))
 }finally{loader.dispose()}
 return maps
}

// The same 16 portraits and UVs as woodlandHorizon. In the last level turn
// the card about the foot of the tree to keep it facing the eye.
function portrait(form){
 const g=new T.PlaneGeometry(12.6,17.1).translate(0,17.1*(.5-.034),0)
 const green=form===5||form===6?form-4:form,uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,(green%8+uv.getX(i))/8,(2-(green>>3)+uv.getY(i))/3)
 return g
}
function face({position,matrix}){
 const to=cameraPosition.sub(matrix[3].xyz)
 const right=vec3(to.z,0,to.x.negate()).normalize()
 return vec3(right.dot(matrix[0].xyz.normalize()).mul(position.x),position.y,right.dot(matrix[2].xyz.normalize()).mul(position.x))
}

function forest(chart,stage,materials,cluster){
 const trees=Array.from({length:16},()=>[]),pose=new T.Matrix4()
 let count=0
 for(let i=-197;i<=197;i++)for(let j=-197;j<=197;j++){
  const o=groveCell(chart,floor(X/spacing)+i,floor(Z/spacing)+j)
  if(o?.type!=='tree')continue
  pose.makeRotationY(o.angle).scale(new T.Vector3(o.s,o.s,o.s)).setPosition(o.x-X,o.y,o.z-Z)
  trees[o.form].push(pose.clone());count++
 }
 for(const [form,poses] of trees.entries()){
  const bark=form%4===1?materials.birch:materials.pine
  const levels=[2,1,0].map((l,i)=>{
   const [wood,leaves]=shape(form,l)
   return {until:[32,60,165][i],object:[{geometry:wood,material:bark},{geometry:leaves,material:materials.sprays}]}
  })
  levels.push({object:{geometry:portrait(form),material:materials.portraits}})
  stage.crowd(levels[0].object[0].geometry,bark,poses,{levels,cluster})
 }
 return count
}

// Bake the resting shape of a tuft once per herb. The game supplies the
// actual cards, the stem locations, height and two horizontal axes.
function tuft(g,kind){
 const {position,uv,panel,normal,color}=g.attributes
 const geo=new T.BufferGeometry(),pos=[],tex=[],axis=[],tint=[]
 for(let i=0;i<12;i++){
  const y=position.getY(i),w=y?1.14:.77
  pos.push(position.getX(i)*w+panel.getZ(i),y,-position.getZ(i)*w-panel.getW(i))
  axis.push(normal.getX(i),normal.getY(i),-normal.getZ(i))
  tint.push(color.getX(i)*.77,color.getY(i)*.84,color.getZ(i)*.78)
  tex.push(...herb(kind,uv.getX(i),uv.getY(i)))
 }
 for(const [name,a] of Object.entries({position:pos,normal:axis,uv:tex,color:tint}))geo.setAttribute(name,new T.Float32BufferAttribute(a,name==='uv'?2:3))
 geo.setIndex([...g.index.array.slice(0,18)])
 return geo
}
function plants(chart,stage,material){
 const {seed,thickets}=understory(chart,'high',{grassRange:{value:{z:15}}})
 const groups=new Map()
 let count=0
 // Extend the 60 m circle over the full walk, including both endpoints.
 for(const [span,create] of [[15,seed],[60,thickets]]){
  for(let i=floor((X-84)/span);i<=floor((X+84)/span);i++)for(let j=floor((Z-84)/span);j<=floor((Z+84)/span);j++){
   const work=create({i,j,span,x:(i+.5)*span,z:(j+.5)*span})
   let result
   do{result=work.next()}while(!result.done)
   const g=result.value?.geometry
   if(!g)continue
   const {stem,spray}=g.attributes
   for(let k=0;k<stem.count;k++){
    const x=stem.getX(k)-X,z=stem.getZ(k)-Z
    if(hypot(x,z)>84)continue
    const kind=spray.getZ(k)%32,a=spray.getX(k),b=spray.getY(k)
    if(!groups.has(kind))groups.set(kind,{g:tuft(g,kind),poses:[]})
    groups.get(kind).poses.push(new T.Matrix4().set(a,0,-b,x,0,stem.getW(k),0,stem.getY(k)-.058,b,0,a,z,0,0,0,1))
    count++
   }
  }
 }
 for(const {g,poses} of groups.values())stage.crowd(g,material,poses)
 return count
}

// Same sampled terrain in both runs. Order each tile in 8 by 8 squares,
// so a cluster is a patch of ground instead of a long strip across a hill.
function ground(chart,stage,material,cluster){
 const coord=i=>i+(abs(i)>64?Math.sign(i)*(abs(i)-64)**2*.18:0)
 for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
  const pos=[],uv=[],indices=[],geometry=new T.BufferGeometry()
  for(let a=0;a<=32;a++)for(let b=0;b<=32;b++){
   const x=coord(i*32+a),z=coord(j*32+b)
   pos.push(x,chart.height(X+x,Z+z)-.035,z)
   uv.push(x/4,z/4)
  }
  for(let u=0;u<32;u+=8)for(let v=0;v<32;v+=8)for(let a=u;a<u+8;a++)for(let b=v;b<v+8;b++){
   const k=a*33+b
   indices.push(k,k+1,k+33,k+33,k+1,k+34)
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  stage.add(new T.Mesh(geometry,material),{cluster})
 }
}

export async function plantForest(renderer,stage,cluster){
 const [chart,maps]=await Promise.all([loadAtlas(X,Z),sheets(renderer)])
 const materials={}
 let textureBytes=0
 for(const [name,map] of Object.entries(maps)){
  const cut={herbs:.36,sprays:.42,portraits:.26}[name]||0
  materials[name]=new T.MeshBasicMaterial({map,alphaTest:cut,side:cut?T.DoubleSide:T.FrontSide})
  for(const mip of map.mipmaps)textureBytes+=mip.data.byteLength
 }
 materials.portraits.kw={place:face}
 ground(chart,stage,materials.moss,cluster)
 const trees=forest(chart,stage,materials,cluster),herbs=plants(chart,stage,materials.herbs)
 if(trees<60000)throw Error('The sample no longer has 60,000 trees')
 return {trees,herbs,textureBytes,height:z=>chart.height(X,Z+z)}
}
