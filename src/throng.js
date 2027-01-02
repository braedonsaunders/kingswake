import {crowdBody} from './bodySpace.js'
import {mountArmour,forged} from './webgpu/armour.js'
import {smithMaterial} from './webgpu/armourSmith.js'
import {clad} from './armourFit.js'
import {wornOf} from '../shared/armour.js'
import {outfitted} from './cloth.js'
import {sharedLight} from './webgpu/light.js'
import {followActor,livingBatches,submitted} from './webgpu/livingBatches.js'
import {uniform} from 'three/tsl'
import {join} from './webgpu/livingCrowd.js'
// A great many people. What a person does is written down once for each figure,
// joint by joint, and the graphics card reads it back for everybody at once, so
// a hundred of them cost about what three used to. Whoever comes within a few
// steps of the player is swapped for the real thing, in the same clothes and in
// the same middle of the same movement.
import {peoples} from '../shared/peoples.js'
import {child} from '../shared/citizens.js'
import {logShape,plankShape,timberSkin} from './logSkin.js'
import {plumb} from './plumb.js'
import {wicker} from './wicker.js'
import * as T from 'three'
import {kinds as cast,styleOf,dress,together,headNo,faceOf} from './kinds.js'
import {tailored} from './tailorShop.js'
import {crowdCloth,fetchCloth,fabric} from './cloth.js'
import {headSheet,askHeads,headsReady,crowdHeads} from './heads.js'
import {makePerson,seatKnees} from './people.js'
import {errand} from './errands.js'
import {grips,grasped,L,HEAD} from './propGrips.js'
import {present,dyed} from './figures.js'
import {packed,complete,winterLook} from './wardrobe.js'
import {lightData} from './webgpu/lightField.js'
import {warmHat,hatFor,hatWeather,rack,capAll,capNo,crownOf,setOf,wearHat} from './hats.js'
import {single,has,whenReady,propGeometryView,stockSample} from './props.js'
import {warmLayout} from './webgpu/warmLayout.js'
import {coatOf} from './beasts.js'
import {catCoat} from './cat.js'
import {dogCoat} from './dog.js'
import {coated} from './dealers.js'
import {makeCarried} from './carried.js'
import {attend,partsOf,chooseGesture} from './greetings.js'
import {pace} from './optics.js'
const {PI,min,max,floor,hypot,sin,cos,sqrt,atan2,fround}=Math
export const women=new Set(['captain','goodwife','crone','deckhand','maid','abbess'])
// Nobody shoots a child.
const little=q=>child({as:q.kind,size:q.size})
export const young=['lad','cub','lass','lad','lass','cub']
// Metres covered by one turn of the legs at a walk.
export const step=.905
const gait=.74,turn=2*PI/(4.65+5.1*gait)
// And flat out, which is mostly done by children.
const flat=1.5,pelt=1.84
// name: seconds, frames a second. Walks are exactly one turn of the legs long.
const walks=['walk','ledger','crate','cradle','shoulder','sling','pail','barrow','haul','staff'],stands={sing:[7.5,12],caulk:[4,20],kindle:[4.6,12],idle:[5.6,9],browse:[4.76,11],draw:[4.05,13],warm:[5.4,11],read:[5,8],tally:[3.7,13],count:[3.7,13],lift:[5.26,11],mend:[4.83,12],tend:[4.19,11],knock:[8.5,9],gaze:[6,8],chat:[6.8,12],hear:[6.8,9],
 chop:[1.55,20],hammer:[.92,20],hoe:[1.6,15],dig:[2.3,17],saw:[2.417,18],sow:[1.4,16],reap:[2.1,16],stir:[2.513,13],sit:[6,7],sweep:[2.167,14],heave:[2.2,14],clap:[1.366,18],cheer:[4.12,14],dance:[4.654,15],lute:[3.4,17],swim:[1.6,14],wave:[1.963,14],lean:[6,7],angle:[5.15,9],
 row:[2.7,12],paddle:[1.68,14],paddler:[1.68,14],peg:[5.2,11],steer:[4.189,8],dangle:[5.15,8],ahoy:[1.963,14],
 surrender:[3.6,14],crouch:[3.2,12],huddle:[3.2,12],shout:[2.6,16],brandish:[2.6,16],
 fiddle:[3.2,20],wheel:[4.189,8],dine:[6,11],bear:[5.6,7],bring:[5.6,7],lug:[5.6,7],sup:[7.2,10],skate:[1.6,17],skip:[.64,25],toss:[3,12],hammock:[4,4],bandage:[2,12]}
export const clips={}
// Routes measure metres on the street. The stride baked into a walk
// stretches with the figure along its local Z axis. Other clips use seconds.
export function strideOf(hand,clip,run){
 return clips[clip]?.walk?run/(hand.breadth||hand.size||1):run
}
let rows=0
for(const n of walks){clips[n]={row:rows,frames:20,secs:turn,walk:true};rows+=20}
clips.run={row:rows,frames:20,secs:2*PI/(4.65+5.1*flat),walk:true,gait:flat,step:pelt};rows+=20
for(const name of ['leadLeft','leadRight']){clips[name]={...clips.run,row:rows};rows+=20}
for(const [n,[secs,fps]] of Object.entries(stands)){const frames=Math.round(secs*fps);clips[n]={row:rows,frames,secs};rows+=frames}
// Twenty-one bones, two palms, the chest, and where a hat would sit.
const LANE=75,lanes=8,WIDE=LANE*lanes
// Pack only clips that have been baked. Keep a figure's clips in
// one lane so a blend still reads both poses in the same column.
const ends=new Uint32Array(lanes),HIGH=Math.ceil(Object.keys(cast).length/lanes)*rows
let texture,allocated=null,baking=null
const pending=[]
const placed=new Map(),desk=[],order=Object.keys(cast)
// How far each kind carries its head above where the tailor's own dummy has it.
const lifts={value:order.map(()=>new T.Vector3())}
const cutOf=(kind,style)=>tailored(together(kind,style))
function ledger(){
 if(texture)return texture
 // The shader addresses the whole picture. On the CPU only the strips
 // already baked need to exist, for shots and things held in the hands.
 texture=new T.DataTexture(null,WIDE,Math.min(HIGH,1024),T.RGBAFormat,T.HalfFloatType)
 texture.source.dataReady=false
 texture.minFilter=texture.magFilter=T.NearestFilter;texture.generateMipmaps=false;texture.needsUpdate=true
 return texture
}
const firm=new Set(['ledger','count','brandish','caulk','staff','kindle','cheer','shout','chop','hammer','dig','saw','reap','sweep','heave','angle','stir','hoe','crate','shoulder','pail','barrow','haul','row','paddle','paddler','steer','dangle','fiddle','wheel','read','cradle','bear','bring','lug','lift','sup'])
// Whatever is held in both arms says how it is held, walking or standing.
const broad=new Set(['crate','hay','bolts']),snug=new Set(['basket','fishbasket','grain','stone1']),long=new Set(['log','plank']),standing=new Set(['idle','gaze','chat','hear','browse'])
const mugs=new Set(['tankard','mug'])
// Both hands on something, and standing still does not free one.
const full=new Set(['caulk','barrow','haul','row','paddle','paddler','steer','wheel','fiddle','lute','saw','dine'])
function carry(clip,prop){
 if(!prop)return clip
 const still=standing.has(clip)
 if(prop==='books')return clip==='walk'?'ledger':clip==='tally'?'count':still?'read':clip
 if(prop==='pitchfork')return 'brandish'
 if(prop==='lamppole'&&(clip==='walk'||still))return 'staff'
 if(prop==='pick'&&clip==='dig')return 'chop'
 if(snug.has(prop))return clip==='crate'?'cradle':still?'bring':clip
 if(still){
  if(mugs.has(prop))return 'sup'
  if(broad.has(prop))return 'bear'
  if(long.has(prop))return 'lug'
 }
 return clip
}
// These begin when they begin; the rest go round and round.
const apart=new Set(['row','skip','toss','caulk','kindle','chat','hear','knock','lift'])
const open=new Set(['wave','ahoy','clap','sling','surrender'])
function fingers(man,name,prop){
 if(name==='lute'){man.grasp(1,.42);man.grasp(-1,.8);return}
 if(name==='saw'){man.grasp(1,1);man.grasp(-1,.08);return}
 const box=name==='crate'||name==='bear'||name==='lift',basket=name==='cradle'||name==='bring'
 const grip=box?.51:basket?.28:name==='barrow'?1:null
 const left=grips[prop]?.on===L
 man.grasp(1,grip??(prop&&!left||firm.has(name)?1:open.has(name)?.06:.24))
 man.grasp(-1,grip??(left?1:firm.has(name)?.8:.19))
}
// Writes down one movement of one figure. Nobody notices a few milliseconds.
function linkedArm(man,name){
 const side=name==='leadLeft'?-1:1
 man.bones['arm'+side].rotation.set(-.19,0,side*.64)
 man.bones['elbow'+side].rotation.set(.32,0,0)
}
const half=T.DataUtils.toHalfFloat,crest=new T.Matrix4()
// Incremental clip baker so long idle poses spread across frames and upload only
// their 75-column strip instead of re-uploading the full 600x7689 HalfFloat ledger.
function startJot(kind,name){
 const place=placed.get(kind)
 if(!place.man){place.man=makePerson('settler',kind,true);place.habit=errand(place.man.group)}
 const {man,habit}=place,{skeleton}=man.group.children[0],n=skeleton.bones.length,cut=place.cut,blend=5
 const c=clips[name],dt=c.secs/c.frames,walk=c.walk?c.gait||gait:0,act=name==='walk'||name==='run'||name==='idle'?'':name==='hear'?'chat':name
 const hands=['hand1','hand-1','chest'].map(h=>man.bones[h]),at=skeleton.bones.indexOf(man.bones.head),brow=crownOf(cast[kind].sex,cut.lift||undefined)
 const clothed=()=>{skeleton.boneInverses=skeleton.bones.map((b,i)=>cut.inverses[i]||skeleton.boneInverses[i])}
 return {name,place,man,habit,skeleton,n,blend,c,dt,walk,act,hands,at,brow,clothed,t:place.t||40,from:0,warm:0,k:0,total:c.frames+(c.walk?0:blend),take:[]}
}
function stepJot(j,deadline){
 const {name,place,man,habit,skeleton,n,blend,c,dt,walk,act,hands,at,brow,clothed,take}=j
 while(j.warm<20){
  man.update(j.t+=c.walk?c.secs/20:turn/20,walk,0,false,{},j.t);j.warm++
  if(j.warm===20){man.beat(0);j.from=j.t}
  if(j.warm%5===0&&performance.now()>=deadline)return false
 }
 while(j.k<j.total){
  const k=j.k++
  man.update(j.t=j.from+k*dt,walk,0,false,{},j.t);fingers(man,name)
  if(name==='leadLeft'||name==='leadRight')linkedArm(man,name)
  else if(act)habit.do(act,1,k*dt,{since:k*dt,first:name==='chat'})
  man.group.updateMatrixWorld(true);clothed();skeleton.update()
  const m=new Float32Array((n+4)*16);m.set(skeleton.boneMatrices.subarray(0,n*16));hands.forEach((h,i)=>h.matrixWorld.toArray(m,(n+i)*16));crest.fromArray(m,at*16).multiply(brow).toArray(m,(n+3)*16);take.push(m)
  if(j.k<j.total&&j.k%4===0&&performance.now()>=deadline)return false
 }
 const strip=new Uint16Array(c.frames*LANE*4)
 for(let k=0;k<c.frames;k++){
  const m=take[k],was=k<blend&&!c.walk?take[c.frames+k]:null,w=was?(k+.5)/blend:1
  let o=k*LANE*4
  for(let b=0;b<n+4;b++)for(let r=0;r<3;r++)for(let q=0;q<4;q++){const i=b*16+q*4+r;strip[o++]=half(was?was[i]+(m[i]-was[i])*w:m[i])}
 }
 place.t=j.t;place.palm=n;place.knows.add(name)
 const row=ends[place.lane]
 ends[place.lane]+=c.frames
 place.offsets.set(c.row,row)
 place.strips.set(row,strip)
 pending.push([place.lane*LANE,row,strip])
 return true
}
function flushBones(renderer){
 if(!texture||!renderer)return
 if(pending.length){
  const end=Math.max(...ends)
  if(end>texture.image.height){
   texture.dispose()
   texture.image.height=Math.min(HIGH,Math.ceil(end/1024)*1024)
   texture.needsUpdate=true
   allocated=null
  }
 }
 if(allocated!==renderer){
  renderer.initTexture(texture);allocated=renderer;pending.length=0
  for(const p of placed.values())for(const [row,strip] of p.strips)pending.push([p.lane*LANE,row,strip])
 }
 while(pending.length){
  const [x,y,strip]=pending.pop()
  const target={texture:renderer.backend.get(texture).texture,origin:[x,y,0]}
  renderer.backend.device.queue.writeTexture(target,strip,{bytesPerRow:8*LANE},[LANE,strip.length/(LANE*4)])
 }
}
function placeOf(kind){
 let p=placed.get(kind)
 if(!p){const i=placed.size;p={lane:i%lanes,offsets:new Map(),knows:new Set(),strips:new Map(),asked:new Set()};placed.set(kind,p);ledger();askHeads();p.cut=cutOf(kind,0);const up=()=>{if(p.cut.lift)lifts.value[order.indexOf(kind)].set(...p.cut.lift)};p.cut.ready?up():p.cut.waiting.push(up);learn(kind,'idle');learn(kind,'walk')}
 return p
}
const learn=(kind,clip)=>{const p=placed.get(kind);if(p.asked.has(clip))return;p.asked.add(clip);if(clip==='walk'||clip==='idle')desk.unshift([kind,clip]);else desk.push([kind,clip])}
const crowdClock=uniform(0),previousClock=uniform(0)
const book={get bones(){return ledger()},laneWidth:LANE,now:crowdClock,last:previousClock}
// The few tools the library has no model of.
const basketCloth=new T.MeshStandardMaterial({name:'Wicker',vertexColors:true,roughness:.82,side:T.DoubleSide})
const iron=new T.MeshStandardMaterial({name:'Tool',vertexColors:true,roughness:.78})
const made=new Map(),wood=[.19,.115,.062],ash=[.31,.215,.125],steel=[.2,.21,.225]
function shape(name){
 if(made.has(name))return made.get(name)
 if(name==='handbasket'){const g=wicker();g.computeBoundingSphere();g.computeBoundingBox();g.userData.shared=true;made.set(name,{g,m:basketCloth});return made.get(name)}
 if(name==='log'||name==='plank'){const g=name==='log'?logShape():plankShape();g.computeBoundingSphere();g.computeBoundingBox();g.userData.shared=true;made.set(name,{g,m:timberSkin().material});return made.get(name)}
 const parts=[],put=(g,c,m)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){const k=.86+.28*((i*7919%97)/97);a.set([c[0]*k,c[1]*k,c[2]*k],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');if(m)g.applyMatrix4(m);parts.push(g.index?g.toNonIndexed():g)}
 const rod=(a,b,r,R,c,n=7)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(R,r,d.length(),n);put(g,c,new T.Matrix4().compose(p.add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)))}
 const box=(x,y,z,w,h,d,c,turn=[0,0,0])=>put(new T.BoxGeometry(w,h,d),c,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...turn)),new T.Vector3(1,1,1)))
 if(name==='accordion'){
  // Painted bellows, a brass grille and two banks of ivory buttons.
  for(let i=-8;i<=8;i++)box(i*.017,0,0,.018,.211+.018*(i&1),.135+.018*(i&1),i&1?[.24,.036,.019]:[.061,.014,.012])
  for(const s of [-1,1]){
   box(.195*s,0,0,.096,.267,.185,[.115,.032,.017])
   for(const y of [-.118,.118])box(.195*s,y,-.094,.096,.008,.008,[.48,.29,.083])
   for(let i=0;i<7;i++)for(const x of [.179,.208])rod([x*s,(i-3)*.029,-.092],[x*s,(i-3)*.029,-.104],.009,.008,[.95,.862,.67])
  }
 }else if(name==='netting'){
  const cord=[.18,.128,.072],knot=(i,j)=>[(i-3)*.044+(j%2)*.018,-j*.053-.026*sin(i*.52),.036*sin(j*.82)]
  for(let i=0;i<7;i++)for(let j=0;j<6;j++){
   if(i<6)rod(knot(i,j),knot(i+1,j),.0017,.0017,cord,4)
   if(j<5)rod(knot(i,j),knot(i,j+1),.0017,.0017,cord,4)
  }
  for(const i of [0,3,6])box(...knot(i,0),.032,.014,.014,ash)
 }else if(name==='pipe'){
  rod([0,0,0],[0,-.115,0],.006,.003,wood)
  rod([0,0,.016],[0,0,-.039],.014,.021,wood)
  rod([0,0,-.039],[0,0,-.04],.015,.015,[.023,.009,.005])
 }else if(name==='pitchfork'){
  rod([0,0,0],[0,1.56,0],.022,.017,ash)
  box(0,1.56,0,.32,.03,.024,steel)
  for(const x of [-.145,0,.145])rod([x,1.56,0],[x,1.92,-.046],.014,.002,steel)
 }
 else if(name==='hoe'){rod([0,0,0],[0,1.45,0],.017,.015,ash);box(0,.01,-.07,.17,.012,.15,steel,[.35,0,0])}
 else if(name==='scythe'){const at=t=>[.12*sin(t*PI)*(1-t),1.5*t,.1*sin(t*4)];for(let i=0;i<8;i++)rod(at(i/8),at((i+1)/8),.017,.017,ash);rod([.04,.945,.062],[.04,.985,-.12],.013,.013,ash);const o=new T.Shape();o.moveTo(.03,.035);o.quadraticCurveTo(-.38,.03,-.74,-.2);o.quadraticCurveTo(-.4,-.075,.03,-.055);o.closePath();const g=new T.ExtrudeGeometry(o,{depth:.007,bevelEnabled:false,curveSegments:9});g.rotateX(.965);g.translate(0,.02,0);put(g,steel)}
 else if(name==='rod'){for(let i=0;i<6;i++){const y=i*.52;rod([0,y,-.012*i*i],[0,y+.52,-.012*(i+1)**2],.014-.002*i,.012-.002*i,i?ash:wood,6)}}
 else if(name==='mallet'){rod([0,0,0],[0,.29,0],.019,.014,ash);rod([-.098,.26,0],[.098,.26,0],.056,.056,wood,12);for(const f of [-1,1])rod([f*.066,.26,0],[f*.082,.26,0],.058,.058,steel,12)}
 else if(name==='caulker'){rod([0,0,0],[0,.22,0],.022,.014,steel);box(0,.223,0,.057,.035,.008,steel)}
 else if(name==='lamppole'){rod([0,0,0],[0,2.33,0],.019,.014,ash);rod([0,0,0],[0,.09,0],.022,.022,steel);rod([0,2.2,0],[0,2.335,0],.02,.024,steel)}
 else if(name==='fiddle'){
  // Strung along +y, the strings to +z: a waisted box, a neck, a scroll.
  const n=30,edge=[];for(let i=0;i<=n;i++){const t=i/n*PI,y=-.17*cos(t),w=.1*sqrt(max(0,sin(t)))*(1-.34*Math.exp(-((y-.01)**2)/.0022))*(y<0?1.08:.9);edge.push([w,y])}
  const o=new T.Shape();o.moveTo(edge[0][0],edge[0][1]);for(const [w,y] of edge)o.lineTo(w,y);for(const [w,y] of [...edge].reverse())o.lineTo(-w,y);const g=new T.ExtrudeGeometry(o,{depth:.036,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:4});g.translate(0,0,-.018);put(g,[.36,.13,.045])
  const dark=[.035,.022,.016];box(0,.075,.03,.027,.27,.009,dark);box(0,.2,.004,.024,.22,.026,[.2,.075,.03]);box(0,.335,-.012,.03,.07,.022,dark,[.35,0,0]);rod([-.016,.365,-.03],[.016,.365,-.03],.016,.016,[.2,.075,.03],10);box(0,-.05,.034,.052,.006,.026,[.5,.33,.14]);box(0,-.125,.026,.03,.075,.01,dark)
  for(const f of [-1,1]){rod([f*.024,.345,-.006],[f*.045,.345,-.006],.005,.007,dark,6);box(f*.048,-.02,.0225,.005,.075,.002,dark,[0,0,f*.12])}
  for(let i=0;i<4;i++)rod([-.011+i*.0073,-.1,.041],[-.008+i*.0053,.32,.012],.0011,.0011,[.75,.72,.62],4)
 }
 else if(name==='runner'){
  rod([0,-.081,.067],[0,-.123,.039],.012,.009,steel)
  rod([0,-.123,.039],[0,-.123,-.17],.009,.009,steel)
  rod([0,-.123,-.17],[0,-.067,-.235],.009,.005,steel)
  rod([0,-.123,-.114],[0,-.072,-.114],.009,.012,steel)
 }
 else if(name==='fiddlebow'){rod([0,.006,.05],[0,.02,-.3],.0052,.0046,wood,6);rod([0,.02,-.3],[0,.004,-.66],.0046,.004,wood,6);box(0,-.006,.02,.012,.02,.045,[.03,.022,.02]);box(0,-.004,-.655,.007,.024,.012,[.03,.022,.02]);box(0,-.015,-.315,.009,.0016,.67,[.78,.74,.62])}
 else return null
 const count=parts.reduce((n,g)=>n+g.attributes.position.count,0),g=new T.BufferGeometry()
 for(const [k,w] of [['position',3],['normal',3],['color',3]]){const a=new Float32Array(count*w);let o=0;for(const p of parts){a.set(p.attributes[k].array,o);o+=p.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,w))}
 g.computeBoundingSphere();g.computeBoundingBox();g.userData.shared=true
 made.set(name,{g,m:iron});return made.get(name)
}
function piece(name){const s=shape(grips[name]?.of||name);if(s){const root=new T.Group(),m=new T.Mesh(s.g,s.m);m.castShadow=m.receiveShadow=true;root.add(m);return root}const of=grips[name]?.of||name
 // The lighter cut of the wooden lantern ends at the hood. Only the
 // original cut has the wire bail above it.
 return has(of)?single(of,{close:of==='lantern'}):null
}
// A nearby worker carries the basket in one hand. A barrow rolls
// along the ground in its own instance batch. Neither uses the
// posed goods layout for loads that move with a distant worker.
export function warmMarket(scene,approach=false){
 const basket=piece('handbasket').children[0]
 const m=new T.Mesh(propGeometryView(basket.geometry),basket.material)
 m.castShadow=m.receiveShadow=true
 warmLayout(scene,m)
 whenReady(()=>{
  const barrow=piece('wheelbarrow')?.children[0]
  if(!barrow)return
  if(approach){
   warmLayout(scene,stockSample())
   // The flyover sees single loose goods in both sun and colour passes.
   // Leave the shared geometry's draw range untouched.
   const one=new T.Mesh(propGeometryView(barrow.geometry),barrow.material)
   one.castShadow=one.receiveShadow=true
   warmLayout(scene,one)
  }
  const mesh=new T.InstancedMesh(propGeometryView(barrow.geometry),barrow.material,1)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.receiveShadow=true
  warmLayout(scene,mesh)
 })
}

// A sack over the shoulder of somebody who is not one of the crowd.
export function shouldered(name='sack'){const o=piece(name);if(!o)return null;const root=new T.Group();root.add(o);root.matrixAutoUpdate=false;root.matrix.copy(grasped(name));return root}
// The same tools, put into the hand of somebody who lives by the road.
export function given(group,name){
 const g=grips[name],m=g&&shouldered(name)
 if(!m)return null
 const item=g.hung?plumb(m,[-.023,-.077,0],group):m
 group.getObjectByName(['hand1','hand-1','chest','head'][g.on||0]).add(item)
 return item
}
const stepped=new T.Vector3(),clash=new T.Matrix4(),tilt=new T.Matrix4(),here=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1.35),frustum=new T.Frustum(),spot=new T.Vector3(),grow=new T.Vector3()
// Set by whoever is having a conversation: who would be standing in the picture.
export const aside={test:null}
// Where a lantern in somebody's hand reports itself.
export const glow={add:null}
// Everybody there is, wherever they are standing, so that a voice in the open air
// can be given to whoever is nearest to it.
const crowds=new Set(),mouthAt=new T.Vector3()
export function sayAt(at,v,r=1.5){
 let best=null,d=r
 for(const c of crowds){c.root.worldToLocal(mouthAt.set(at.x,at.y??0,at.z));for(const q of c.people)if(q.shown&&q.far<30&&Math.abs(q.y+1.4-mouthAt.y)<2.2){const l=hypot(q.x-mouthAt.x,q.z-mouthAt.z);if(l<d){d=l;best=q}}}
 if(best){best.say=v;best.sayAt=performance.now()}
 return !!best
}
export function makeThrong(scene,{quality='balanced',room=160,close=quality==='low'?5:10,most=quality==='low'?2:quality==='high'?8:6,renderer=null}={}){
 // The figure and prop libraries can also be loaded from a single guard.
 for(const name of rack)grips['hat_'+name]??={on:HEAD,fit:setOf(name)}
 const coats=()=>[coatOf('hollowking'),coatOf('lasthatch'),coatOf('reddrummer'),coatOf('horse'),coatOf('bear'),coatOf('elk'),coatOf('beaver'),coated(coatOf('horse'),'chestnut'),dogCoat({name:'',coat:0}),catCoat(0)]
 const skin=livingBatches(scene,renderer,{fabric,crowdCloth,headSheet,coats,warmHat,piece,basketCloth,iron,timberSkin,single,get bones(){return ledger()},now:crowdClock,wide:()=>sharedLight(renderer).shadows.wide.shadow.camera})
 const root=new T.Group();root.name='Throng';root.matrixAutoUpdate=false;scene.add(root)
 // Group instanced meshes by shader so tree-order shadow passes keep one program bound.
 const bodyRoot=new T.Group(),crownRoot=new T.Group(),thingRoot=new T.Group(),doubleRoot=new T.Group()
 for(const g of [bodyRoot,crownRoot,thingRoot,doubleRoot]){g.matrixAutoUpdate=false;root.add(g);g.updateWorldMatrix(true,false)}
 bodyRoot.matrixWorldAutoUpdate=crownRoot.matrixWorldAutoUpdate=thingRoot.matrixWorldAutoUpdate=false
 const low=quality==='low',reach=low?84:quality==='high'?260:190,fine=low?9:19,shadow=low?0:quality==='high'?34:24
 const people=new Set(),closePeople=[],bodies=new Map(),things=new Map(),doubles=new Map(),spare=[]
 function batch(make,count,holder=root){
  const m=make(count);m.frustumCulled=true;m.boundingSphere=new T.Sphere();m.matrixAutoUpdate=false;m.count=0
  const u=m.userData;u.room=count;u.canCast=m.castShadow;u.near=false;u.inView=false;u.pad=holder===thingRoot?3.5:2.5
  u.matMin=1e9;u.matMax=-1;u.matInit=0;u.dynMin=1e9;u.dynMax=-1;u.dynInit=0;u.colMin=1e9;u.colMax=-1;u.colInit=0
  u.minX=u.minY=u.minZ=1e9;u.maxX=u.maxY=u.maxZ=-1e9
  // Pack dynamic per-instance pose/dye attributes into one interleaved buffer so
  // each batch uploads a single compact range instead of 4-5 full-buffer subdatas.
  if(m.userData.dyed){
   const buf=new T.InstancedInterleavedBuffer(new Float32Array(count*15),15).setUsage(T.DynamicDrawUsage)
   m.geometry.setAttribute('beat',new T.InterleavedBufferAttribute(buf,4,0))
   m.geometry.setAttribute('fade',new T.InterleavedBufferAttribute(buf,4,4))
   m.geometry.setAttribute('dyeing',new T.InterleavedBufferAttribute(buf,4,8))
   m.geometry.setAttribute('who',new T.InterleavedBufferAttribute(buf,3,12))
   m.userData.dyn=buf
  }else if(m.userData.held){
   const buf=new T.InstancedInterleavedBuffer(new Float32Array(count*9),9).setUsage(T.DynamicDrawUsage)
   m.geometry.setAttribute('beat',new T.InterleavedBufferAttribute(buf,4,0))
   m.geometry.setAttribute('fade',new T.InterleavedBufferAttribute(buf,4,4))
   m.geometry.setAttribute('palm',new T.InterleavedBufferAttribute(buf,1,8))
   m.userData.dyn=buf
  }
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);holder.add(m);m.updateWorldMatrix(true,false);m.matrixWorldAutoUpdate=false;return m
 }
 // Two cuts of each figure in each of its outfits: the middle one near by and the least far away.
 function body(kind,style,level,uniform){
  const key=kind+(uniform?.key||style)+'/'+level;let m=bodies.get(key)
  if(m)return m
  const cut=uniform?.cut||cutOf(kind,style);if(!cut.ready||!headsReady()||!placeOf(kind).knows.has('walk'))return null
  fetchCloth([cast[kind].sex==='m'?'m':'w',...uniform?.wear||styleOf(kind,{style})]);const src=cut.levels[level]||cut.levels[2]
  m=batch(n=>{
   const g=new T.BufferGeometry();for(const [k,a] of Object.entries(src.attributes))if(k!=='blink'&&k!=='agape')g.setAttribute(k,a);g.setIndex(src.index)
   const mesh=new T.InstancedMesh(g,join(crowdCloth(kind),book),n);followActor(mesh,0,{members:[]});mesh.userData.dyed=true;mesh.name='Throng · '+kind+style+'/'+level
   mesh.receiveShadow=true;mesh.castShadow=level===1&&shadow>0;return mesh
  },level===1?32:Math.min(room,80),bodyRoot)
  // Read the same two frames and cross-fade as crowdJoint in the vertex shader.
  // Only the handful of figures along a shot need their joints back on the CPU.
  m.shotIds=[];m.shotPeople=[]
  m.shotCrowd=(i,root)=>{
   const {beat,fade}=m.geometry.attributes,place=placeOf(kind),s=place.man.group.children[0].skeleton
   const bones={},blend=fade.getW(i)
   function sample(base,n,t,j){
    const a=floor(t),f=t-a
    const store=place.strips.get(base),at=k=>(((k%n)+n)%n*LANE+j*3)*4
    const x=at(a),y=at(a+1),matrix=new T.Matrix4()
    if(!store)return matrix
    for(let r=0;r<12;r++)matrix.elements[(r%4)*4+floor(r/4)]=wide(store[x+r])*(1-f)+wide(store[y+r])*f
    return matrix
   }
   const base=floor((beat.getX(i)+.5)/8),bn=beat.getY(i),bt=beat.getZ(i)+crowdClock.value*beat.getW(i)
   const fb=fade.getX(i),fn=fade.getY(i),ft=fade.getZ(i)
   for(const [j,b] of s.bones.entries()){
    const mat=sample(base,bn,bt,j)
    if(blend>.002){
     const other=sample(fb,fn,ft,j)
     for(let r=0;r<16;r++)mat.elements[r]+=(other.elements[r]-mat.elements[r])*blend
    }
    bones[b.name]={matrixWorld:mat.multiply(s.boneInverses[j].clone().invert()).premultiply(root)}
   }
   return bones
  }
  bodies.set(key,m);return m
 }
 // The distant version reads the exact same walk and cross-fade as the
 // instanced body. No individual skeleton or attachment transforms.
 const metal=new Map()
 function armourBatch(q,place){
  if(q.plateBatch)return q.plateBatch
  const id=q.kind+'/'+q.suit
  let m=metal.get(id)
  if(!m){
   m=batch(n=>{
    // As with the underlying crowd model, use the trade's standard
    // proportions. Personal breadth is applied by the instance matrix.
    const look={body:cast[q.kind].shape,plates:q.look.plates}
    const src=forged(place.cut,q.kind,look,true).levels[0],geo=new T.BufferGeometry()
    for(const [k,a] of Object.entries(src.attributes))geo.setAttribute(k,a)
    geo.setIndex(src.index)
    const mesh=new T.InstancedMesh(geo,join(smithMaterial(),book),n)
    mesh.userData.dyed=true;mesh.receiveShadow=true;mesh.castShadow=shadow>0
    mesh.name='Throng · armour '+id
    return mesh
   },room,bodyRoot)
   metal.set(id,m)
  }
  return q.plateBatch=m
 }
 // And everybody's head, whatever body it is on.
 const crowns=[null,null]
 function crownsAt(l){
  if(crowns[l]||!headsReady())return crowns[l]
  return crowns[l]=batch(n=>{const h=crowdHeads(l,book,capAll(),lifts.value),mesh=new T.InstancedMesh(h.geometry,h.material,n);followActor(mesh,1,{members:[],head:h.head});mesh.userData.dyed=true;mesh.name='Throng · heads'+l;mesh.receiveShadow=true;mesh.castShadow=l===0&&shadow>0;return mesh},l?room*2:96,crownRoot)
 }
 const grab=new T.Matrix4(),plainWool=new T.Color(0xffffff),wool=new T.Color()
 function thing(name,distant=false){
  const woven=distant&&name==='handbasket',key=woven?'basket at distance':name
  let q=things.get(key)
  if(q)return q.ready?q:null
  const g=grips[name],part=g&&piece(name);if(!part)return null
  if(woven)part.children[0].geometry=wicker({distant:true})
  q={ready:false,g};things.set(key,q)
  const fill=()=>{
   const src=part.children[0];if(!src){setTimeout(fill,120);return}
   grab.copy(grasped(name))
   const grip=grab.clone()
   q.mesh=batch(n=>{
    const geo=propGeometryView(src.geometry)
    // Ground loads need no grip uniforms. Keep the library material
    // so the first barrow uses the graph prepared for the market.
    let mat=src.material
    if(!g.ground){
     mat=mat.clone();mat.defines={...src.material.defines};mat.kw=src.material.kw
     mat=join(mat,book,grip,g.hung)
    }
    const bulky=!!(g.ground||broad.has(name)||long.has(name)||snug.has(name))
    const mesh=new T.InstancedMesh(geo,mat,n);mesh.userData.held=!g.ground;mesh.userData.hand=g.on||0;mesh.name='Throng · '+name;mesh.castShadow=shadow>0&&bulky;mesh.receiveShadow=true
    if(!g.ground)followActor(mesh,g.hung?3:2,{grip,members:[]})
    return mesh
   },g.fit?110:64,thingRoot)
   if(g.fit)q.mesh.setColorAt(0,plainWool)
   q.ready=true
  }
  fill();return null
 }
 // Nobody holds out their arms for something that has not been fetched yet.
 const doing=q=>!q.prop||!grips[q.prop]||!firm.has(q.clip)||thing(q.prop)?q.clip:clips[q.clip].walk?'walk':'idle'
 // Somebody. put() says where they are and what they are at; the rest follows.
 function add({as='sailor',look=null,size=1,thing:prop=null,hat,detail=close}={}){
  const kind=present(as,women.has(as));look=complete(kind,look)
  const automatic=hat===undefined
  let worn=automatic?hatWeather(lightData[11]):0
  const initial=worn===2?winterLook(kind,look):look
  if(automatic)hat=hatFor(kind,look,worn)
  // Use the same breadth on either side of the handover. The distant
  // suits share one cut per trade, so vary the frame beneath it too.
  const breadth=size*(1+(look.shape?.[1]||0)*.082+(look.girth||0)*.14)
  const q={kind,look:initial,plainLook:look,colour:packed(kind,initial),size,breadth,detail:min(close,detail),hatRange:detail<close?max(28,detail*12):Infinity,fine:detail<close?min(fine,detail*5):fine,prop,hat,capped:hat?capNo(cast[kind].sex,hat.name):0,face:headNo(faceOf(kind,look)),row:order.indexOf(kind),style:(look.style||0)%cast[kind].styles.length,tint:hat?new T.Color(hat.tint??0xffffff):null,x:0,y:0,z:0,bx:0,bz:0,ox:0,oz:0,a:0,shown:false,clip:'idle',run:0,prevRun:NaN,prevClip:'',ancClip:'',ancEpoch:-1,base:0,rate:0,last:null,left:0,since:0,offset:people.size*1.93%7,talk:0}
  const {height=1,width=1}=peoples[look.people]||{}
  q.height=height;q.width=width
  const cut=l=>{
   if(l===look&&(!l.people||l.people==='human'))return null
   const wear=dress(l.wear||styleOf(kind,l))
   return {key:'/'+(look.people||'human')+'/'+wear.join(','),cut:tailored({...together(kind,q.style,look.people),wear}),wear}
  }
  q.uniform=cut(initial)
  const originalHat=hat
  function change(sig,p,weather){
   const suit=(q.suit||'')!==sig||(weather===2)!==(worn===2)
   worn=weather
   let l=q.look
   if(suit){
    const base=worn===2?winterLook(kind,look):look
    // Dress from the original outfit every time. Equipment always goes
    // on last, including when a watchman changes kit during a thaw.
    l=sig?clad(base.wear?base:{...base,wear:styleOf(kind,base)},p):base
   }
   const helmet=!!sig&&!!wornOf(p,'head')
   const hat=helmet?l.hat:automatic?(worn<0?null:hatFor(kind,look,worn)):originalHat
   if(!suit&&q.hat?.name===hat?.name&&q.hat?.tint===hat?.tint)return
   drop(q);q.cloth=null
   if(suit){
    q.suit=sig;q.equipment=sig?p:null;q.look=l
    q.plateBatch=null;q.uniform=cut(l);q.colour=packed(kind,l)
   }
   q.helmet=helmet;q.hat=hat
   q.capped=hat?capNo(cast[kind].sex,hat.name):0
   q.tint=hat?new T.Color(hat.tint??0xffffff):null
  }
  q.setArmour=(sig,p)=>{if((q.suit||'')!==sig)change(sig,p,worn)}
  if(automatic)q.dress=weather=>{if(worn!==weather)change(q.suit||'',q.equipment,weather)}
  q.pause=eye=>{
   if(!q.pauseAt)q.pauseAt={x:q.x,y:q.y,z:q.z,eye,path:[],elapsed:0,step:q.run}
  }
  q.put=(x,y,z,a,clip,run=0,prop)=>{
   q.waitHide=false
   // Remember the turns of the street during an answer. Walking straight
   // to the new position can cut right through the corner of a building.
   const stop=q.pauseAt
   if(stop){
    const tail=stop.path.at(-1)||stop
    if(hypot(x-tail.x,z-tail.z)>.25)stop.path.push({x,y,z})
    const dt=min(.2,stop.elapsed);stop.elapsed=0
    const next=stop.path[0],d=next&&hypot(next.x-q.x,next.z-q.z)
    if(q.reply>0){
     x=q.x;y=q.y;z=q.z;clip='chat';run=q.run+dt;prop=null
     a=atan2(x-stop.eye.x,z-stop.eye.z)
    }else if(next&&d<4){
     const k=min(1,dt*2.15/max(.001,d))
     a=atan2(q.x-next.x,q.z-next.z)
     x=q.x+(next.x-q.x)*k;y=q.y+(next.y-q.y)*k;z=q.z+(next.z-q.z)*k
     clip='walk';run=stop.step+=d*k/q.breadth;prop=null
     if(k===1)stop.path.shift()
    }else q.pauseAt=null
    if(q.pauseAt)a=q.a+atan2(sin(a-q.a),cos(a-q.a))*min(1,dt*10)
   }
   if(prop!==undefined)q.prop=prop
   clip=carry(clips[clip]?clip:'idle',q.prop);learn(kind,clip)
   if(clip!==q.clip){q.last=q.clip;q.lastRun=q.run;q.left=q.shown?1:0;q.clip=clip;q.since=q.shown?0:1}
   const seated=clip==='sit'||clip==='dine'||clip==='dangle'||clip==='row'
   q.x=q.bx=x;q.y=y+(seated?.43*(1-height)*size:0);q.z=q.bz=z;q.a=a;q.run=run;q.shown=true
  }
  q.prepared=()=>q.shown&&(doubles.has(q)||(q.uniform?.cut||cutOf(kind,q.style)).ready&&headsReady()&&placeOf(kind).knows.has('walk'))
  q.ready=()=>q.shown&&submitted(doubles.get(q)?.man.group.children[0]||q)
  q.hide=()=>{if(speaking(q))q.waitHide=true;else q.shown=false}
  // Good day to you too. manner: how such people answer; smile: how gladly.
  q.greet=({secs=3,manner='plain',smile=.6,gesture,off}={})=>{
   const both=broad.has(q.prop)||snug.has(q.prop)||long.has(q.prop)||full.has(q.clip),hands=both?0:q.prop||firm.has(q.clip)?1:2
   q.reply=secs+.4
   q.regard={secs,smile,k:q.regard?.k||0,side:hands<2||Math.random()<.6?-1:1,gesture:q.waved=gesture||chooseGesture(manner,hands,q.waved,undefined,off)};return q.waved
  }
  q.leave=()=>{if(!disposed&&speaking(q)){q.waitLeave=true;return}people.delete(q);q.cloth=null;drop(q);if(q.taper){q.taper.removeFromParent();q.taper.geometry.dispose()}}
  people.add(q);placeOf(kind);if(!q.uniform)cutOf(kind,q.style);return q
 }
 const speaking=q=>q.reply>0||aside.with?.(q)
 function drop(q){const d=doubles.get(q);if(!d)return;q.fitKit?.(d.man,true);if(q.suit){d.man.fittings({});mountArmour(d.man,null)}doubles.delete(q);d.man.group.visible=false;d.man.group.matrixWorldAutoUpdate=false;if(d.hand)d.hand.removeFromParent();d.hand=null;d.other?.removeFromParent();d.other=null;bare(d);spare.push(d);if(spare.length>9){const o=spare.shift();o.man.group.removeFromParent();o.man.group.children[0].skeleton.dispose()}}
 const bare=d=>{if(d.hat){d.hat.removeFromParent();d.hat.release?.();d.hat=null}}
 // Somebody only steps out of the crowd when their own clothes are ready.
 const sewn=q=>{
  const m=q.cloth??=dyed(q.kind,q.hat&&!q.flat?{...q.look,hat:q.hat}:q.look)
  if(update.hurry&&q.far<13)m.userData.cut.prioritise?.()
  return m.userData.cut.ready&&(!skin||outfitted(m))
 }
 // The real thing, for whoever is close enough to be looked in the face.
 function double(q,t,dt){
  let d=doubles.get(q)
  if(!d){
   const i=spare.findIndex(o=>o.kind===q.kind&&o.bow===q.bow);d=i<0?null:spare.splice(i,1)[0]
   if(!d){const man=makePerson(q.bow?'archer':'settler',q.kind);d={kind:q.kind,bow:q.bow,man,habit:errand(man.group),bones:man.bones};doubleRoot.add(man.group)}
   if(q.suit)d.man.fittings(q.equipment)
   d.painted=!skin
   bare(d);d.man.group.children[0].material=q.cloth;if(q.suit)mountArmour(d.man,q.look);if(q.hat&&!q.flat&&!q.look.forgedHat)d.hat=wearHat(d.man.group,q.kind,q.hat);d.fresh=true;d.prop=null;doubles.set(q,d)
  }
  const {man,habit}=d,{group}=man,clip=q.knockedUntil>t?'idle':doing(q),c=clips[clip],walking=c.walk
  const body=group.children[0]
  if(!d.fresh&&submitted(body))d.painted=true
  if(body.living)body.living.speaking=q.speaking
  group.shotId=little(q)?false:q.shotId
  group.visible=true;group.matrixWorldAutoUpdate=true;group.position.set(q.x,q.y,q.z);group.rotation.set(q.flat?PI/2:0,q.a,0,'YXZ');group.scale.set(q.breadth,q.size,q.breadth)
  if(walking)man.beat((q.run/(c.step||step)+q.offset)*2*PI)
  const pose={id:q.offset*10|0,knockedUntil:q.knockedUntil,wound:q.wound?.ball?null:q.wound}
  if(q.bow)Object.assign(pose,{x:q.x,y:q.y,z:q.z,move:'arrow',duration:1.45,target:!!q.draw},q.draw)
  man.update(t+q.offset,walking?c.gait||gait:0,0,false,pose,q.bow?q.lakeTime:t)
  if(walking&&q.wound?.part==='leg')d.bones.hips.position.y-=.074*max(0,Math.sin((t-q.wound.time)*6))
  const act=clip==='walk'||clip==='run'||clip==='idle'?'':clip==='hear'?'chat':clip
  fingers(man,clip,clip===q.clip?q.prop:null)
  // At the same point of it as the same person in the crowd.
  if(clip==='leadLeft'||clip==='leadRight')linkedArm(man,clip)
  else if(act)habit.do(act,walking?1:min(1,q.since*3),q.run+(walking||apart.has(clip)?0:q.offset),{since:q.run,first:clip==='chat',work:q.work,size:q.size*q.height,breadth:q.breadth*q.width})
  if(act==='sit'||act==='dine')seatKnees(d.bones,q.height)
  q.fitKit?.(man)
  // Runners follow the same boots as the skating pose. A close rig
  // can return to the pool and become another child later.
  if(clip==='skate'&&!d.runners)d.runners=[-1,1].map(side=>{
   const blade=piece('runner')
   d.bones['foot'+side].add(blade)
   return blade
  })
  if(d.runners)for(const blade of d.runners)blade.visible=clip==='skate'
  q.onPose?.(man)
  if(q.shot)group.takeShot(q.shot,max(.008,t-q.shot.time),q.a)
  const propChanged=d.prop!==q.prop
  if(propChanged){
   d.hand?.removeFromParent();d.hand=null;const g=grips[q.prop],m=g&&piece(q.prop);d.prop=m||!g?q.prop:null;d.other?.removeFromParent();d.other=g?.also&&m?piece(g.also):null
   if(d.other){d.other.matrixAutoUpdate=false;d.other.matrix.copy(grasped(g.also));if(grips[g.also].hung)d.other=plumb(d.other,[-.023,-.077,0],group);d.bones[['hand1','hand-1','chest'][grips[g.also].on||0]].add(d.other)}
   if(m){m.matrixAutoUpdate=false;m.matrix.copy(grasped(q.prop));d.hand=g.hung?plumb(m,[-.023,-.077,0],group):m;(g.ground?group:d.bones[['hand1','hand-1','chest'][g.on||0]]).add(d.hand)}
  }
  // A log on a shoulder does not go in at one eye and out at the other.
  if(d.hand&&(q.prop==='log'||q.prop==='plank')){const dx=spot.x-q.x,dz=spot.z-q.z,u=dx*Math.sin(q.a)+dz*Math.cos(q.a),v=dx*Math.cos(q.a)-dz*Math.sin(q.a);d.hand.visible=Math.abs(u)>1.9||hypot(v,spot.y-q.y-1.5*q.size)>.5}
  if(q.lit&&q.prop==='lamppole'&&d.hand){if(q.taper.parent!==d.hand)d.hand.add(q.taper);q.taper.position.set(0,0,0);q.taper.visible=true}
  if(d.fresh||propChanged)group.traverse(m=>{if(m.isMesh)m.castShadow=shadow>0&&!m.userData.burning})
  // Somebody has said good day to them.
  if(!q.regard&&!q.flat&&!q.wound&&(clip==='idle'||clip==='walk')){
   const dx=spot.x-q.x,dz=spot.z-q.z
   const angle=atan2(dz*sin(q.a)-dx*cos(q.a),-dx*sin(q.a)-dz*cos(q.a))
   const notice=(1-min(1,max(0,q.far-2)*.34))*max(0,min(1,(1.55-Math.abs(angle))*2))
   const glance=notice*(.66+.34*sin(t*1.8+q.offset*3))
   d.glance=(d.fresh?0:d.glance||0)+(glance-(d.fresh?0:d.glance||0))*(1-Math.exp(-dt*6))
   d.bones.head.rotation.y+=max(-.62,min(.62,angle))*d.glance
   d.bones.head.rotation.x+=max(-.24,min(.24,(spot.y-q.y-1.65*q.size*q.height)/max(.6,q.far)))*d.glance
  }
  if(q.regard&&!attend(d.parts??=partsOf(group),q.regard,dt,spot.x-q.x,spot.y-q.y-1.56*q.size*q.height,spot.z-q.z,q.a))q.regard=null
  if(q.sayAt>performance.now()-240)man.speak?.(q.say)
  else if(clip==='sing')man.speak?.(.53+.26*sin(q.run*4.3+q.offset))
  if(q.speaking)aside.stage?.(group,q.populationKey,man.grasp,man.speak)
  if((q.flat||clip==='hammock')&&d.bones.lids)d.bones.lids.scale.x=2
  d.fresh=false
 }
 const glass=new T.Vector3()
 function lantern(q,t,d){
  // The glass hangs 30 cm below the bail, including when a short
  // carrier swings an arm on the way up a flight of stairs.
  if(d?.hand){
   root.worldToLocal(d.bones.hand1.localToWorld(glass.copy(d.hand.position)))
  }else if(q.far<40&&palm(q,1,glass,true)){
   const x=glass.x*q.breadth*q.width,z=glass.z*q.breadth*q.width,c=cos(q.a),s=sin(q.a)
   glass.set(q.x+x*c+z*s,q.y+glass.y*q.size*q.height,q.z+z*c-x*s)
  }else return carried.add(q,t)
  glass.y-=.30*q.size*q.height
  carried.add(q,t,glass)
 }
 const chosen=new Set(),shining=[],carried=makeCarried(root,(x,y,z,k)=>glow.add?.(x,y,z,k)),near=[],lying=new T.Matrix4().makeRotationX(PI/2)
 let epoch=null,prevCt=0
 function writeMat(m,i,mat,q,inView){
  const u=m.userData,ma=m.instanceMatrix.array,mo=i*16,e=mat.elements
  let md=i>=u.matInit
  if(md)u.matInit=i+1
  for(let k=0;k<16;k++){const v=fround(e[k]);if(ma[mo+k]!==v){ma[mo+k]=v;md=true}}
  if(md){if(i<u.matMin)u.matMin=i;if(i>u.matMax)u.matMax=i}
  if(q.far<shadow)u.near=true
  if(inView)u.inView=true
  if(q.x<u.minX)u.minX=q.x;if(q.x>u.maxX)u.maxX=q.x
  if(q.y<u.minY)u.minY=q.y;if(q.y>u.maxY)u.maxY=q.y
  if(q.z<u.minZ)u.minZ=q.z;if(q.z>u.maxZ)u.maxZ=q.z
 }
 function writeCol(m,i,c){
  const u=m.userData,ca=m.instanceColor.array,co=i*3,r=fround(c.r),g=fround(c.g),b=fround(c.b)
  let cd=i>=u.colInit
  if(cd)u.colInit=i+1
  if(ca[co]!==r){ca[co]=r;cd=true}
  if(ca[co+1]!==g){ca[co+1]=g;cd=true}
  if(ca[co+2]!==b){ca[co+2]=b;cd=true}
  if(cd){if(i<u.colMin)u.colMin=i;if(i>u.colMax)u.colMax=i}
 }
 function write(m,i,q,place,inView){
  if(m.living)m.living.members[i]=q
  writeMat(m,i,here,q,inView)
  const u=m.userData,dyn=u.dyn
  if(dyn){
   const a=dyn.array,o=i*dyn.stride,c=q.seen
   let dd=i>=u.dynInit
   if(dd)u.dynInit=i+1
   let v
   if(a[o]!==(v=fround(place.offsets.get(c.row)*8+place.lane))){a[o]=v;dd=true}
   if(a[o+1]!==(v=fround(c.frames))){a[o+1]=v;dd=true}
   if(a[o+2]!==(v=fround(q.base))){a[o+2]=v;dd=true}
   if(a[o+3]!==(v=fround(q.rate))){a[o+3]=v;dd=true}
   if(q.left>0&&q.last&&place.knows.has(q.last)){
    const k=clips[q.last],e=q.left*q.left*(3-2*q.left)
    if(a[o+4]!==(v=fround(place.offsets.get(k.row)))){a[o+4]=v;dd=true}
    if(a[o+5]!==(v=fround(k.frames))){a[o+5]=v;dd=true}
    if(a[o+6]!==(v=fround(q.lastPhase*k.frames))){a[o+6]=v;dd=true}
    if(a[o+7]!==(v=fround(e))){a[o+7]=v;dd=true}
   }else if(a[o+7]!==0){a[o+7]=0;dd=true}
   if(u.dyed){
    const col=q.colour
    if(a[o+8]!==(v=fround(col[0]))){a[o+8]=v;dd=true}
    if(a[o+9]!==(v=fround(col[1]))){a[o+9]=v;dd=true}
    if(a[o+10]!==(v=fround(col[2]))){a[o+10]=v;dd=true}
    if(a[o+11]!==(v=fround(col[3]))){a[o+11]=v;dd=true}
    if(a[o+12]!==(v=fround(q.face))){a[o+12]=v;dd=true}
    if(a[o+13]!==(v=fround(q.row))){a[o+13]=v;dd=true}
    if(a[o+14]!==(v=fround(q.flat||!q.look.forgedHat&&q.far>=q.hatRange?0:q.capped))){a[o+14]=v;dd=true}
   }else if(u.held){
    if(a[o+8]!==(v=fround(place.palm+(u.hand||0)))){a[o+8]=v;dd=true}
   }
   if(dd){if(i<u.dynMin)u.dynMin=i;if(i>u.dynMax)u.dynMax=i}
  }
 }
 function writePoses(ms){
  const deadline=performance.now()+ms
  let turn=desk.length
  while(performance.now()<deadline){
   if(!baking){
    if(!desk.length||turn--<=0)break
    const job=desk.shift()
    if(placed.get(job[0]).cut.ready)baking=startJot(...job)
    else{desk.push(job);continue}
   }
   if(stepJot(baking,deadline))baking=null
   else break
  }
 }
 // Start the shared walk strips without putting anyone in the street.
 // If the tailor is still cutting, the next real frame can take over.
 function* prepareWalk(roles){
  for(const as of roles){
   placeOf(present(as,women.has(as)))
   yield
  }
  while(baking||desk.some(([kind])=>placed.get(kind).cut.ready)){
   writePoses(1)
   yield
  }
 }
 function update(dt,camera,t,origin=null,casualties){
  if((baking||desk.length)&&(update.hurry||!update.defer))writePoses(update.hurry?8:.35)
  flushBones(renderer)
  // worldToLocal updates the root and its parents. Leave the joints
  // until the new poses are in place, unless the whole crowd moved.
  if(root.matrixWorldNeedsUpdate)root.updateMatrixWorld()
  camera.updateMatrixWorld?.()
  spot.setFromMatrixPosition(camera.matrixWorld);root.worldToLocal(spot);const ex=spot.x,ey=spot.y,ez=spot.z
  frustum.setFromProjectionMatrix(clash.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(root.matrixWorld))
  if(epoch===null||Math.abs(t-epoch)>3600){epoch=floor(t);prevCt=t-epoch}
  previousClock.value=prevCt
  const ct=crowdClock.value=t-epoch,dCt=ct-prevCt;prevCt=ct
  const reset=m=>{const u=m.userData;m.count=0;u.near=false;u.inView=false;u.minX=u.minY=u.minZ=1e9;u.maxX=u.maxY=u.maxZ=-1e9}
  for(const m of bodies.values())reset(m)
  for(const m of metal.values())reset(m)
  for(const m of crowns)if(m)reset(m)
  for(const q of things.values())if(q.mesh)reset(q.mesh)
  const weather=hatWeather(lightData[11])
  near.length=0;closePeople.length=0;carried.start();for(const q of shining)carried.add(q,t);shining.length=0
  for(const q of people){
   if(q.pauseAt)q.pauseAt.elapsed+=dt
   if(q.reply>0)q.reply-=dt
   q.speaking=speaking(q)
   if(!q.speaking){
    if(q.waitLeave){q.leave();continue}
    if(q.waitHide)q.shown=false
   }
   if(q.taper)q.taper.visible=false
   q.far=q.speaking?0:q.shown&&!aside.test?.(q.x,q.z,q)?hypot(q.x-ex,(q.y+1.2-ey)*1.2,q.z-ez):1e9
   if(q.far<13)closePeople.push(q)
   // Outside the view a quay hand can still cast a shadow or carry
   // a light. Past both ranges there is no pose or tool to prepare.
   if(q.detail<close&&q.far<=reach&&q.far>max(shadow,12)&&q.prop!=='lantern'){
    sphere.center.set(q.x,q.y+1,q.z)
    if(!frustum.intersectsSphere(sphere))q.far=1e9
   }
   if(q.far>reach){if(doubles.has(q))drop(q);continue}
   // A passer-by needs both the shared walking rig and the right coat.
   // Allow for the eye height when catching the edge of the 12 m circle.
   if(update.hurry&&q.far<13){
    placeOf(q.kind).cut.prioritise?.()
    const cut=q.uniform?.cut||cutOf(q.kind,q.style);cut.prioritise?.()
   }
   if(!q.speaking||!doubles.has(q))q.dress?.(q.clip==='dine'||q.clip==='sup'||q.clip==='sit'?-1:weather)
   const knows=placeOf(q.kind).knows,at=doing(q),name=knows.has(at)?at:clips[at].walk?'walk':'idle',c=q.seen=clips[name];q.since+=dt;q.left=max(0,q.left-dt*3.6)
   // A newly arrived view or a skip to morning has no previous gesture.
   if(Math.abs(dCt)>.5){q.left=0;q.since=1}
   q.phase=((c.walk?q.run/(c.step||step)+q.offset:(q.run+(apart.has(q.clip)?0:q.offset))/c.secs)%1+1)%1
   const want=q.phase*c.frames
   let diff=((q.base+ct*q.rate-want)%c.frames+c.frames)%c.frames
   if(diff>c.frames*.5)diff-=c.frames
   if(q.ancClip!==name||q.ancEpoch!==epoch||Math.abs(diff)>.12){
    let rate=0
    if(c.walk){
     if(dCt>1e-4&&q.prevClip===name){
      const dr=(q.run-q.prevRun)/dCt
      if(dr>.02&&dr<10)rate=dr/(c.step||step)*c.frames
     }
    }else if(q.run!==q.prevRun||dt===0&&q.rate>0){
     rate=c.frames/c.secs
    }
    q.rate=rate
    q.base=((want-ct*rate)%c.frames+c.frames)%c.frames
    q.ancClip=name;q.ancEpoch=epoch
   }
   q.prevRun=q.run;q.prevClip=name
   if(q.last)q.lastPhase=((clips[q.last].walk?q.lastRun/(clips[q.last].step||step)+q.offset:(q.lastRun+(apart.has(q.last)?0:q.offset))/clips[q.last].secs)%1+1)%1
   if(q.shot&&t-q.shot.time>.8)q.shot=null
   const hurt=casualties?.[q.shotId],wound=q.shot||hurt?.wound
   q.knockedUntil=hurt?.knockedUntil
   q.wound=wound&&t-wound.time<9?wound:null
   // The crowd pose cannot grip a musket. Budget armed defenders with
   // the wounded, so the gun stays in hand across the width of the yard.
   if(q.far<q.detail+1.5||(q.bow||q.wound||q.weaponSlot)&&q.far<24)near.push(q)
   if(q.far<90&&!doubles.has(q)){const dx=q.x-q.px,dy=q.y-q.py,dz=q.z-q.pz;if(dx*dx+dy*dy+dz*dz>1e-7){const e=root.matrixWorld.elements,p=clash.copy(root.matrixWorld).setPosition(0,0,0),v=grow.set(q.x,q.y,q.z).applyMatrix4(p),d=stepped.set(dx,dy,dz).applyMatrix4(p);pace(v.x+e[12],v.y+e[13],v.z+e[14],d.x,d.y,d.z,1.95*q.size,.5)}}
   q.px=q.x;q.py=q.y;q.pz=q.z
  }
  near.sort((a,b)=>Number(!!b.wound)-Number(!!a.wound)||a.far-b.far)
  // Pace crowd-to-actor promotions (at most one per non-shadow frame) so a group
  // stepping within close range cannot trigger several makePerson builds at once.
  chosen.clear();let promoted=0
  for(const q of near)if((q.speaking||chosen.size<most)&&(q.bow||q.wound||q.weaponSlot||q.far<q.detail+(doubles.has(q)?1.5:0))&&sewn(q)){
   if(!doubles.has(q)){if(!q.speaking&&!update.hurry&&(update.defer||promoted>=1))continue;promoted++}
   chosen.add(q)
  }
  for(const q of doubles.keys())if(!chosen.has(q))drop(q)
  let shown=0
  for(const q of people){
   if(q.far>reach)continue
   if(chosen.has(q)){
    double(q,t,dt)
    if(q.prop==='lantern')lantern(q,t,doubles.get(q))
    // Keep the old body and its head for the first real colour draw.
    if(doubles.get(q).painted){shown++;q.drawn=true;continue}
   }else if(q.prop==='lantern'&&q.far<150)lantern(q,t)
   sphere.center.set(q.x,q.y+1,q.z);const inView=q.speaking||frustum.intersectsSphere(sphere)
   if(!inView&&(low||q.far>68))continue
   const place=placeOf(q.kind);if(!place.knows.has('walk'))continue
   const level=q.far<q.fine?1:q.far>(low?25:43)?3:2
   const m=body(q.kind,q.style,level,q.uniform)||body(q.kind,q.style,2,q.uniform),h=crownsAt(q.far<q.fine?0:1);if(!m||m.count>=m.userData.room||!h||h.count>=h.userData.room)continue
   here.makeRotationY(q.a);if(q.flat)here.multiply(lying);here.scale(grow.set(q.breadth*q.width,q.size*q.height,q.breadth*q.width));here.setPosition(q.x,q.y,q.z)
   if(q.shot){
    const hit=q.shot,u=max(.01,t-hit.time)/.065,k=hit.ball*u*Math.exp(1-u)
    const x=hit.x*cos(q.a)-hit.z*sin(q.a),z=hit.x*sin(q.a)+hit.z*cos(q.a)
    here.multiply(tilt.makeRotationX(z*k*.16)).multiply(tilt.makeRotationZ(-x*k*.16))
   }
   m.shotPeople[m.count]=q
   m.shotIds[m.count]=little(q)?false:q.shotId
   if(inView&&m.shotIds[m.count])crowdBody(q)
   write(m,m.count++,q,place,inView)
   if(inView||h.userData.canCast&&q.far<shadow)write(h,h.count++,q,place,inView)
   shown++;q.drawn=true
   if(q.look.plates&&(inView||q.far<shadow)){
    const a=armourBatch(q,place)
    if(a.count<a.userData.room)write(a,a.count++,q,place,inView)
   }
   if(inView&&q.hat&&!q.look.forgedHat&&!q.flat&&q.far<reach*.7&&q.far<q.hatRange){const p=thing('hat_'+q.hat.name);if(p&&p.mesh.count<110){writeCol(p.mesh,p.mesh.count,wool.copy(q.tint));write(p.mesh,p.mesh.count++,q,place,true)}}
   // What fills both arms is there for as long as the arms are.
   if(q.prop&&q.far<(broad.has(q.prop)||snug.has(q.prop)||long.has(q.prop)||full.has(q.clip)?reach:min(reach*.55,q.prop==='lantern'?reach:q.hatRange))){
    const p=thing(q.prop,q.far>16)
    if(p&&(inView||p.mesh.userData.canCast&&q.far<shadow)&&p.mesh.count<64){if(p.g.ground){clash.copy(here).multiply(grasped(q.prop));writeMat(p.mesh,p.mesh.count++,clash,q,inView)}else write(p.mesh,p.mesh.count++,q,place,inView)}
    const o=p?.g.also&&thing(p.g.also);if(o&&(inView||o.mesh.userData.canCast&&q.far<shadow)&&o.mesh.count<64)write(o.mesh,o.mesh.count++,q,place,inView)
    if(p&&q.lit&&q.prop==='lamppole'&&palm(q,-1,q.taper.position,true)){
     if(q.taper.parent!==root)root.add(q.taper)
     q.taper.position.applyMatrix4(here);q.taper.visible=true
    }
   }
  }
  carried.done()
  const flush=m=>{
   const u=m.userData
   m.visible=m.count>0
   m.castShadow=m.visible&&u.canCast&&u.near
   if(!m.count)return
   if(!u.inView&&!m.castShadow){
    m.boundingSphere.center.set(0,-1e6,0);m.boundingSphere.radius=0
    return
   }
   const rx=(u.maxX-u.minX)*.5,ry=(u.maxY-u.minY)*.5,rz=(u.maxZ-u.minZ)*.5
   m.boundingSphere.center.set((u.minX+u.maxX)*.5,(u.minY+u.maxY)*.5+1,(u.minZ+u.maxZ)*.5)
   m.boundingSphere.radius=sqrt(rx*rx+ry*ry+rz*rz)+u.pad
   const n=m.count
   if(u.matMin<n){
    const hi=min(u.matMax,n-1)
    m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(u.matMin*16,(hi-u.matMin+1)*16);m.instanceMatrix.needsUpdate=true
    if(u.matMax>hi)u.matMin=hi+1;else{u.matMin=1e9;u.matMax=-1}
   }
   const dyn=u.dyn
   if(dyn&&u.dynMin<n){
    const hi=min(u.dynMax,n-1)
    dyn.clearUpdateRanges();dyn.addUpdateRange(u.dynMin*dyn.stride,(hi-u.dynMin+1)*dyn.stride);dyn.needsUpdate=true
    if(u.dynMax>hi)u.dynMin=hi+1;else{u.dynMin=1e9;u.dynMax=-1}
   }
   if(m.instanceColor&&u.colMin<n){
    const hi=min(u.colMax,n-1)
    m.instanceColor.clearUpdateRanges();m.instanceColor.addUpdateRange(u.colMin*3,(hi-u.colMin+1)*3);m.instanceColor.needsUpdate=true
    if(u.colMax>hi)u.colMin=hi+1;else{u.colMin=1e9;u.colMax=-1}
   }
  }
  for(const m of metal.values())flush(m)
  for(const m of bodies.values())flush(m);for(const m of crowns)if(m)flush(m);for(const q of things.values())if(q.mesh)flush(q.mesh)
  skin?.step()
  update.shown=shown
 }
 // For the soft dark patch everybody stands in.
 const feet=()=>{const list=[];for(const q of people)if(q.shown&&q.far<48)list.push(q);return list}
 let disposed=false
 function dispose(){
  disposed=true
  for(const q of [...people])q.leave()
  for(const o of spare){bare(o);o.man.group.removeFromParent();o.man.group.children[0].skeleton.dispose()}
  for(const m of [...bodies.values(),...metal.values(),...crowns.filter(Boolean),...[...things.values()].map(q=>q.mesh).filter(Boolean)]){
   if(m.userData.held!==false)m.material.dispose()
   for(const k of ['beat','fade','dyeing','palm','who'])m.geometry.deleteAttribute(k)
   m.dispose()
  }
  skin?.dispose()
  crowds.delete(self);carried.dispose();root.removeFromParent()
 }
 // Where one of somebody's hands is, in their own frame, as it was written down.
 const wide=T.DataUtils.fromHalfFloat
 function palm(q,hand,v,hanging=false){
  const place=placed.get(q.kind);if(!place?.palm||!place.knows.has(q.clip))return null
  const c=hanging?q.seen:clips[q.clip],f=hanging?q.phase*c.frames:(((q.run+(apart.has(q.clip)?0:q.offset))/c.secs)%1+1)%1*c.frames,a=floor(f),k=f-a,b=(a+1)%c.frames,store=place.strips.get(place.offsets.get(c.row))
  if(!store)return null
  const at=n=>(n*LANE+(place.palm+(hand>0?0:1))*3)*4,i=at(a),j=at(b),g=n=>{const p=wide(store[i+n]),w=wide(store[j+n]);return p+(w-p)*k}
  if(hanging)return v.set(g(3)-.023*g(0)-.077*g(1),g(7)-.023*g(4)-.077*g(5),g(11)-.023*g(8)-.077*g(9))
  const s=q.size;return v.set((g(1)*-.085+g(3))*s,(g(5)*-.085+g(7))*s,(g(9)*-.085+g(11))*s)
 }
 // The real thing, for whoever wants to look them in the face.
 const actor=q=>{const d=doubles.get(q);return d&&{group:d.man.group,speak:d.man.speak,q}}
 // Bake the common alarm poses on the same budget as ordinary errands.
 function prepareFlight(q){
  learn(q.kind,'run');learn(q.kind,'crouch');learn(q.kind,'surrender');learn(q.kind,'huddle')
 }
 const self={root,add,update,pose:skin?.step,prepareFlight,prepareWalk,people,closePeople,feet,dispose,actor,palm,shine:o=>shining.push(o),busy:()=>desk.length+(baking?1:0)}
 crowds.add(self);return self
}
