import {enqueue,PRI} from './streamQueue.js'
import {skin} from './surfaces.js'
import {tiers} from '../shared/ladder.js'
// Carry, display and drop the same objects. Local -Z runs out along the
// blade, the grip is the origin, dimensions are metres.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {trap,ammo,twoHands,arms} from '../shared/weapons.js'
const {sin,cos,PI}=Math
const cache=new Map()
const iron=0x414653,edge=0xe3eef1,brass=0xc49248,hide=0x48251d,twine=0xd9b774
const v=(x,y,z)=>new T.Vector3(x,y,z)
// Models point down local -Z. This point also anchors the spell light.
export function tipOf(kind,tier=1){
 const staff=kind==='staff'
 return v(0,0,-(staff?1.18:.405)-(tier-1)*(staff?.006:.002))
}
function model(k,tier){
 const surface=tiers[tier],ranked=Object.hasOwn(arms,k),focus=k==='wand'||k==='staff'
 const oak=ranked?surface.wood.colour:0x92532c,steel=ranked?surface.metal.colour:0xb0c3cc
 const parts=[[],[]]
 const piece=(geo,c,x=0,y=0,z=0,rot)=>{
  const g=geo.index?geo.toNonIndexed():geo
  if(rot)g.applyQuaternion(rot)
  const color=new T.Color(c),n=g.attributes.position.count,colors=new Float32Array(n*3)
  for(let i=0;i<n;i++){
   const p=g.attributes.position,z=p.getZ(i),y=p.getY(i)
   const shade=ranked&&c===oak?.86+.14*sin(z*(18+surface.wood.pattern)+y*140):1
   color.toArray(colors,i*3)
   for(let j=0;j<3;j++)colors[3*i+j]*=shade
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  parts[[steel,edge,brass,iron].includes(c)?1:0].push(g.translate(x,y,z))
 }
 const rod=(a,b,r,c,tip=r,n=12)=>{
  const d=v(...b).sub(v(...a)),m=v(...a).lerp(v(...b),.5)
  piece(new T.CylinderGeometry(tip,r,d.length(),n),c,m.x,m.y,m.z,new T.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()))
 }
 const shaft=(a,b,r,c,tip)=>rod([0,0,a],[0,0,b],r,c,tip)
 const box=(w,h,d,c,x,y,z)=>piece(new T.BoxGeometry(w,h,d),c,x,y,z)
 const globe=(r,c,x,y,z)=>piece(new T.SphereGeometry(r,16,12),c,x,y,z)
 function blade(points,depth,color){
  const shape=new T.Shape(points.map(([z,y])=>new T.Vector2(-z,y)))
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:1,bevelThickness:.001,bevelSize:.001})
  piece(g.translate(0,0,-depth/2).rotateY(PI/2),color)
 }
 const wrap=(z,r,n)=>{
  for(let i=0;i<n;i++)shaft(z+i*.013,z+i*.013+.011,r,i%4?hide:oak)
 }
 if(focus){
  const staff=k==='staff',z=tipOf(k,tier).z,r=staff?.027:.013,end=staff?.66:.124
  const n=staff?5:3,span=r*(staff?8:6),base=z+span
  // Fluted ferrule and a cut stone wedged between twisting roots.
  shaft(end,base,r,oak,r*.76)
  shaft(end+.056,end,r*.48,steel,r*1.24)
  if(staff)for(let i=0;i<3;i++)shaft(-.21-i*.27,-.25-i*.27,r,steel,r*1.06)
  shaft(base+r,base-r,r,steel,r*1.24)
  for(let i=0;i<3;i++)shaft(end-.06+i*r,end-.06+(i+.5)*r,r*1.04,steel)
  wrap(-.084,r*1.09,14)
  for(let i=0;i<n;i++){
   let prev=[0,0,base+.03]
   for(let j=0;j<=10;j++){
    const t=j/10,a=2*PI*i/n+t*(.8+tier*.05),d=r*(.67+1.12*sin(t*PI))
    const next=[d*cos(a),d*sin(a),base-t*span*.94]
    rod(prev,next,r*(.58-.39*t),j>7?steel:oak,r*(.56-.43*t),7)
    prev=next
   }
  }
  piece(new T.OctahedronGeometry(r*1.43).scale(1,1,1.54),steel,0,0,z+r*2.2)
  for(let j=0;j<1+Math.floor(tier/4);j++)shaft(base+.045+j*.014,base+.05+j*.014,r*.93,steel)
 }else if(['shortsword','longsword','greatsword'].includes(k)){
  const great=k==='greatsword',long=k==='longsword',l=great?1.31:long?.97:.62,w=great?.054:long?.035:.043
  const end=great?.31:.14,q=great?.215:long?.15:.118
  shaft(end,-.12,.021,oak);wrap(-.091,.022,great?29:16)
  globe(great?.051:.038,steel,0,0,end)
  for(const s of [-1,1]){
   const a=-.115
   rod([0,0,a],[0,q*s,a-.036*s],.029,steel,.014)
   globe(.021,brass,0,q*s,a-.036*s)
   const points=[[a,0],[a,w*s],[a-.21,w*s*(great?.62:1)],[.74*-l,w*s*(long?.74:1)],[-l,0]]
   blade(points,.013,steel)
   blade([points[1],points[2],points[3],points[4],[points[3][0],points[3][1]*.8],[-.325,w*s*(great?.53:.86)],[a,.85*w*s]],.014,edge)
   if(great)blade([[-.33,0],[-.42,s*.088],[-.4,0]],.023,steel)
  }
  shaft(-.11,-l*.8,.012,iron,.003)
  for(let j=0;j<1+Math.floor(tier/4);j++)globe(.009,brass,.012,0,-.165-.029*j)
 }else if(k==='waraxe'){
  shaft(.19,-.99,.024,oak,.032);wrap(-.1,.027,18);wrap(-.47,.028,11)
  for(const s of [-1,1]){
   const outline=[[-.8,0],[-.93,0],[-1.04,s*.24],[-.93,s*.27],[-.77,s*.27],[-.63,s*.18],[-.78,s*.16]]
   blade(outline,.051,steel)
   blade([...outline.slice(2,6),[-.79,s*.239],[-.92,s*.243]],.053,edge)
  }
  shaft(-.77,-.98,.054,brass);shaft(-.98,-1.12,.041,steel,.001)
 }else if(k==='crossbow'){
  blade([[.32,.04],[-.68,.04],[-.68,-.025],[.02,-.035],[.29,-.12]],.069,oak)
  shaft(-.39,-.67,.044,steel)
  for(const s of [-1,1]){
   let prev=[0,0,-.6]
   for(let i=1;i<=9;i++){
    const t=i/9,next=[s*.43*t,0,-.6+.18*t*t]
    rod(prev,next,.026-.014*t,steel,.025-.014*t);prev=next
   }
   rod(prev,[0,.045,-.04],.003,twine)
   rod([s*.028,.045,-.05],[s*.028,.045,-.61],.008,brass)
  }
  rod([0,.06,-.05],[0,.06,-.75],.009,oak)
  rod([0,.06,-.72],[0,.06,-.82],.023,steel,.001)
  piece(new T.TorusGeometry(.05,.009,6,24).rotateY(PI/2),brass,0,-.055,.035)
 }else if(k==='spear'||k in ammo||k==='plain'){
  const lance=k==='spear',a=lance?-1.91:-.34,b=lance?.43:.37,r=lance?.018:.006
  shaft(b,a,r,oak,r*.69);shaft(a+.034,a-.07,r*1.19,iron)
  for(let j=0;j<4;j++)shaft(a+.04+j*.009,a+.046+j*.009,r,brass)
  if(lance)for(let i=0;i<1+Math.floor(tier/3);i++)shaft(a+.11+i*.058,a+.147+i*.058,r,steel,r*1.17)
  if(lance){wrap(-.12,.019,20);wrap(-.59,.018,9);shaft(b,b+.08,.021,iron,.008)}
  else for(const s of [-1,1])blade([[.18,0],[.27,.025*s],[.36,.026*s],[.34,0]],.005,k==='firearrow'?0xb3421b:k==='hemlockarrow'?0x4f7f3a:twine)
  const l=lance?.34:.133,w=lance?.061:k==='bodkin'?.012:.034
  for(const s of [-1,1])blade([[a-.01,0],[a-.08,w*s],[a-l,0]],.009,steel)
  shaft(a,a-l,.014,edge,.001)
  if(k==='firearrow')globe(.032,0xff8724,0,0,a)
  // The heads are wrapped in a rag wet with it.
  if(k==='hemlockarrow'){globe(.021,0x6f9a4a,0,0,a+.012);globe(.017,0x8fb765,0,0,a-.012)}
 }else if(['boardingaxe','knife','maul','throwknife'].includes(k)){
  const axe=k==='boardingaxe',club=k==='maul',r=axe||club?.021:.016,z=club?-.71:axe?-.52:-.105
  shaft(.17,z-.065,r,oak);wrap(-.092,r*1.12,16)
  shaft(.118,.146,r*1.26,brass);shaft(z+.035,z+.053,r*1.4,brass)
  if(axe){
   box(.076,.124,.121,iron,0,0,z)
   blade([[z+.038,0],[z-.056,.02],[z-.115,.187],[z+.068,.178],[z+.129,.128],[z+.045,.134]],.046,steel)
   blade([[z-.115,.187],[z-.091,.153],[z+.088,.154],[z+.068,.178],[z-.01,.199]],.047,edge)
   rod([0,0,z],[0,-.156,z-.035],.042,iron,.005)
   for(const s of [-1,1])globe(.015,brass,s*.037,.004,z)
  }else if(club){
   box(.143,.27,.176,steel,0,0,z)
   for(const s of [-1,1]){
    box(.172,.042,.205,steel,0,s*.132,z)
    box(.15,.014,.18,brass,0,s*.078,z)
    for(let j=-1;j<=1;j++)globe(.015,brass,s*.071,0,z+j*.05)
   }
  }else{
   box(.035,.123,.021,brass,0,0,z)
   const tip=k==='knife'?-.427:-.31
   blade([[z,.022],[tip,.013],[tip+.065,-.018],[z,-.024]],.011,steel)
   blade([[z,-.019],[tip+.065,-.013],[tip,.013],[tip+.06,-.023],[z,-.03]],.012,edge)
   shaft(z-.014,z+.02,.026,iron)
  }
 }else if(trap(k)){
  if(k==='snare'){
   piece(new T.TorusGeometry(.17,.008,6,36).rotateX(PI/2),brass)
   rod([.15,-.06,0],[.15,.15,0],.019,oak)
   for(let i=0;i<5;i++)rod([.15,i*.01,0],[.15,i*.01+.008,0],.024,twine)
  }else if(k==='deadfall'){
   for(const s of [-1,1])rod([s*.215,0,.22],[s*.215,0,-.22],.028,oak)
   for(let i=-2;i<=2;i++)rod([-.2,.22+i*.083,.09*i],[.2,.22+i*.083,.09*i],.051,oak)
   rod([0,0,.11],[.07,.32,.13],.022,twine)
   box(.31,.2,.27,iron,0,.42,.17)
  }else if(k==='spikes'){
   for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    const a=j*PI*.5+i,x=.2*sin(i*2.4),z=.16*cos(i*2.4)
    rod([x,.044,z],[x+.09*sin(a),j===0?.14:0,z+.09*cos(a)],.018,iron,.002)
   }
  }else{
   for(const x of [-.46,.46])rod([x,0,0],[x,.54,0],.024,oak)
   rod([-.46,.39,0],[.46,.39,0],.008,twine)
   rod([0,.16,0],[0,.37,0],.12,brass,.046)
   globe(.038,iron,0,.143,0)
  }
 }else{
  const c=k==='firepot'?0xbb4222:k==='smokepot'?0x427582:iron
  globe(.107,c,0,.048,-.025)
  for(const y of [.014,.062])rod([0,y,-.025],[0,y+.017,-.025],.11,brass)
  rod([0,.13,-.025],[0,.178,-.025],.044,iron)
  rod([0,.173,-.025],[.034,.248,-.019],.009,twine)
  globe(.015,0xf58122,.034,.248,-.019)
 }
 const group=new T.Group()
 group.name=k
 parts.forEach((list,i)=>{
  if(!list.length)return
  const g=mergeGeometries(list)
  const roughness=ranked?(i?surface.metal:surface.wood).roughness:i?.38:.77
  const m=new T.MeshStandardMaterial({vertexColors:true,metalness:i?.53:.025,roughness})
  if(ranked)skin(m,i?'iron':'timber',{unit:i?1.6:[2+tier*.14,.55],tone:i?[.87,.86,.89]:[.86,.8,.74],rough:roughness,own:.65})
  const mesh=new T.Mesh(g,m)
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 })
 return group
}
function pattern(key,tier){
 const id=key+'/'+tier
 if(!cache.has(id))cache.set(id,model(key,tier))
 return cache.get(id)
}
export function prepareHand(key,tier){
 if(!Object.hasOwn(arms,key)||cache.has(key+'/'+tier))return
 enqueue({key:'arm/'+key+'/'+tier,priority:PRI.NEAR,afterCurtain:true,run:()=>pattern(key,tier)})
}
export function weaponHand(key,tier=1){
 return pattern(key,tier).clone()
}
const mix=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w)
export function poseWeapon(group,k,t,pose){
 const spear=k==='spear',maul=k==='maul',knife=k==='knife',axe=k==='boardingaxe',two=twoHands(k)
 const at=trap(k)?[2.6,-2.21,-6.35]:spear?[2.56,-1.76,-4.52]:maul?[2.6,-2.04,-5.1]:[2.68,-1.69,-5.36]
 const turn=trap(k)?[.25,-.36,-.11]:spear?[.105,.275,-.2]:maul?[.72,.19,-.45]:axe?[.72,-.09,-.41]:knife?[.51,.29,-.47]:[.1,.05,-.13]
 const hard=pose==='heavy',second=pose==='cut2',high=hard||pose==='cut3'||k==='waraxe'
 const f=T.MathUtils.clamp(t,0,1),wind=T.MathUtils.smoothstep(f,0,.31),pass=T.MathUtils.smoothstep(f,.31,.62),ease=T.MathUtils.smoothstep(f,.62,1)
 if(k==='crossbow')return {right:{at:[2,-1.74,-4.3+sin(PI*f)*(pose==='idle'?0:.6)],turn:[.055,.18,0]},left:{at:[1,-1.97,-7.46],turn:[0,0,-.4]}}
 if(k==='waraxe'||k==='greatsword'||k==='longsword'||k==='shortsword')turn.splice(0,3,...({waraxe:[.96,-.09,-.24],greatsword:[.74,.34,.13],longsword:[.58,.19,.44],shortsword:[.46,.35,-.28]})[k])
 let a=at,r=turn
 if(pose==='guard'){a=mix(at,[.72,-.96,-5.82],f);r=mix(turn,[.26,.63,1.31],f)}
 else if(pose==='shove'){a=mix(at,[.3,-.53,-8.6],sin(PI*f));r=[.18,.28,.5]}
 else if(pose!=='idle'){
  const raised=pose==='throw'||pose==='wind',jab=spear||knife||k==='shortsword'
  const pre=raised?[3.12,.54,-3.68]:jab?[3.55,-1.13,-3.8]:high?[1.74,.59,-3.56]:[second?-1.5:3.63,-1.31,-4.12]
  const end=raised?[.31,-.78,-8.1]:jab?[.48,-.85,hard?-9.1:-8.03]:[high?.19:second?2.6:-1.9,high?-2.56:-1.49,-6.54]
  const turn0=raised?[1.02,-.26,-.43]:jab?[.23,.32,-.28]:high?[1.84,.11,-.12]:[.33,second?.68:-.88,second?.91:-1.2]
  const turn1=raised?[.18,.08,0]:jab?[.09,.02,.23]:high?[-.27,.21,.4]:[.12,second?-.72:.87,second?-1.2:1.14]
  if(!raised&&!high){
   // A long sword rises under the arm. The greatsword continues
   // past the other shoulder, clearing space for the return stroke.
   if(k==='longsword'){pre[1]=-2.32;end[1]=.32;turn0[0]=-.19;turn1[0]=.78}
   if(k==='greatsword'){pre[0]*=1.24;end[0]*=1.42;turn0[1]*=1.35;turn1[1]*=1.45}
  }
  const path=(x,y,z)=>pose==='wind'?y:mix(mix(mix(x,y,wind),z,pass),x,ease)
  a=path(at,pre,end);r=path(turn,turn0,turn1)
 }
 const right={at:a,turn:r}
 if(!two||pose==='throw')return {right,left:null}
 const offset=v(0,0,spear?-3.95:k==='greatsword'?1.92:-2.72).applyEuler(new T.Euler(...r))
 return {right,left:{at:offset.add(v(...a)).toArray(),turn:[.08,.12,-.68]}}
}
