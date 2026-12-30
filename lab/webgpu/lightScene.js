// Deterministic fixtures. Both renderers get fresh materials, textures and
// cameras so neither renderer can warm the other's caches or change its UVs.
import * as T from 'three/webgpu'
import {masonry,leaf,cloth} from '../../src/webgpu/lightExamples.js'

function tile(n,paint){
 const a=new Uint8ClampedArray(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)a.set(paint(i,j),(j*n+i)*4)
 const t=new T.DataTexture(new Uint8Array(a.buffer),n,n)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=t.needsUpdate=true
 return t
}

function examples(gl){
 let seed=73
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const joint=(i,j)=>{
  const x=(i+32*(j>>5))%64,y=j%32
  return Math.min(x,63-x,y,31-y)
 }
 const brick=tile(256,(i,j)=>{
  const d=joint(i,j),k=.8+.24*random()+.13*Math.sin((j>>5)*17+((i+32*(j>>5))>>6)*41)
  return d<2?[64*k,59*k,48*k,243]:[73*k,31*k,16*k,183+52*random()]
 })
 const normal=tile(256,(i,j)=>{
  const h=(x,y)=>Math.min(4,joint(x+256,y+256))*28
  const x=128+h(i-1,j)-h(i+1,j)+random()*10-5
  return [x,x,x,128+h(i,j-1)-h(i,j+1)+random()*10-5]
 })
 const twig=tile(128,(i,j)=>{
  const u=i/128-.5,v=j/128,k=82+random()*34+29*v
  let a=Math.abs(u)<.013*(1-v)&&v<.92
  for(let t=0;t<6;t++){
   const x=Math.abs(u),y=v-.04-.14*t-x*.54
   a||=((x-.17)/(.19-.012*t))**2+(y/.066)**2<1
  }
  return [.41*k,k,.14*k,a?255:0]
 })
 const wool=tile(128,(i,j)=>{
  const k=162+((i+(j>>1))%4)*12+random()*42
  return [k,k,k,255]
 })
 const wall=masonry(brick,normal),sprig=leaf(twig),coat=cloth(wool,0x31657d)
 // WebGL controls for the extra three example hooks. The actual lighting
 // comes untouched from today's game, including stain, wrap and figure rim.
 if(gl){
  const y='(cameraPosition-vViewPosition*mat3(viewMatrix)).y'
  function patch(m,colour,rough){
   m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*='+colour+';')
    if(rough)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor='+rough+';')
   }
   m.customProgramCacheKey=()=>m.kw.key
  }
  patch(wall,'mix(.66,1.,smoothstep(.04,.78,'+y+'))')
  patch(sprig,'vMapUv.y*.3+.78')
  patch(coat,'smoothstep(.02,.1,vMapUv.y)*.18+.82','mix(.9,.52,.32*smoothstep(.55,1.,'+y+'))')
 }
 return {wall,sprig,coat,random}
}

export function shore(gl,key){
 const scene=new T.Scene(),sky=new T.HemisphereLight(),point=new T.PointLight(0xffbd6b,1,8)
 scene.fog=new T.FogExp2()
 point.position.set(2.25,1.58,-1.6)
 scene.add(key,key.target,sky,point)
 const {wall,sprig,coat,random}=examples(gl)
 function put(g,m,x,y,z,cast=true){
  const o=new T.Mesh(g,m)
  o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true
  scene.add(o)
  return o
 }
 const box=(m,x,y,z,w,h,d,cast)=>put(new T.BoxGeometry(w,h,d),m,x,y,z,cast)
 const ball=(m,x,y,z,w,h,d)=>{
  const o=put(new T.SphereGeometry(1,20,14),m,x,y,z)
  o.scale.set(w,h,d)
  return o
 }
 const plain=(color,roughness=.8)=>new T.MeshStandardMaterial({color,roughness})
 const wood=plain(0x603924),trim=plain(0xb58a56),roof=plain(0x394044),stone=plain(0x85806e),iron=plain(0x312821)
 const brass=new T.MeshPhysicalMaterial({color:0xc9984c,metalness:.76,roughness:.34,clearcoat:.28})
 const glass=new T.MeshBasicMaterial({color:0xffcd78})
 const ground=plain(0x837766)
 ground.map=tile(128,()=>{const k=153+random()*100;return [k,k,k,255]})
 ground.map.repeat.set(80,80)
 box(ground,0,-.13,0,240,.26,240,false)
 // A post and beam shelter beside a garden wall.
 box(wall,2.3,1.55,-3.1,4.6,3.1,.21)
 box(wall,4.5,1.55,-1.45,.2,3.1,3.5)
 box(wall,.12,1.55,-1.45,.2,3.1,3.5)
 box(wall,-2.1,.65,-2.8,4.4,1.3,.24)
 box(stone,-2.1,1.33,-2.8,4.52,.14,.34)
 box(roof,2.3,3.15,-1.45,5,.19,4)
 box(wood,2.3,2.84,.3,4.65,.32,.22)
 for(const x of [.12,4.5]){
  box(wood,x,1.45,.3,.25,2.9,.27)
  box(trim,x,2.62,.3,.35,.19,.36)
 }
 for(let i=0;i<14;i++)box(i%2?wood:trim,2.3,.075,-3+i*.25,4.3,.15,.244,false)
 box(wood,2.25,.94,-1.6,2.24,.12,1)
 for(const x of [1.33,3.17])for(const z of [-1.95,-1.25])box(wood,x,.52,z,.1,.85,.1)
 for(const y of [1.05,1.52])put(new T.CylinderGeometry(.165,.19,.1,18),brass,2.25,y,-1.6)
 ball(glass,2.25,1.3,-1.6,.13,.23,.13)
 for(const x of [2.1,2.4])box(iron,x,1.3,-1.6,.026,.45,.026)
 put(new T.TorusGeometry(.15,.016,8,24),iron,2.25,1.65,-1.6)
 for(let i=0;i<5;i++)box(i%2?trim:wood,3.78,.35+.41*i,-2.59,.75,.39,.65)
 // The same material covers every branch. The leaves are separate cutouts.
 put(new T.CylinderGeometry(.105,.22,3.7,12),wood,-3,1.85,-.7)
 for(let j=0;j<7;j++){
  const angle=j*2.4,x=Math.cos(angle),z=Math.sin(angle),h=1.8+.2*j
  const branch=put(new T.CylinderGeometry(.04,.095,1.65,9),wood,-3+.6*x,h+.54,-.7+.6*z)
  branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(x,.9,z).normalize())
 }
 const leaves=new T.PlaneGeometry(.86,1.05)
 for(let i=0;i<145;i++){
  const a=i*2.4,r=Math.sqrt(random())*2
  const b=put(leaves,sprig,-3+Math.cos(a)*r,3.25+random()*1.42-.21*r*r,-.7+Math.sin(a)*r)
  b.rotation.set(random()*1.8-.9,a,random()*2-1)
 }
 // Coat, trousers, face and a brim that casts a shadow over the eyes.
 const wool=new T.MeshPhongMaterial({color:0x443835,shininess:9}),skin=plain(0xc58a5f,.5)
 skin.defines.KW_FIGURE=1
 const x=-.66,z=1.13
 for(const k of [-1,1]){
  ball(wool,x+k*.112,.46,z,.105,.44,.115)
  ball(iron,x+k*.112,.102,z+.067,.107,.104,.191)
  ball(coat,x+k*.283,1.12,z,.09,.34,.102).rotation.z=k*.16
  ball(skin,x+k*.33,.83,z+.02,.075,.108,.075)
 }
 put(new T.CylinderGeometry(.203,.278,.732,18),coat,x,1.115,z)
 put(new T.CylinderGeometry(.263,.27,.092,18),iron,x,.983,z)
 for(let i=0;i<4;i++)ball(brass,x,1.075+i*.1,z+.24-.01*i,.025,.025,.025)
 ball(skin,x,1.625,z,.156,.211,.17)
 ball(skin,x,1.605,z+.152,.036,.042,.05)
 for(const k of [-1,1])ball(iron,x+.056*k,1.65,z+.158,.014,.013,.012)
 put(new T.CylinderGeometry(.26,.27,.035,24),wood,x,1.77,z)
 put(new T.CylinderGeometry(.147,.18,.147,24),wood,x,1.855,z)
 const fir=new T.MeshLambertMaterial({color:0x37523a})
 for(let i=0;i<74;i++){
  const h=4+random()*10
  put(new T.ConeGeometry(h*.23,h,8),fir,random()*106-53,h/2,-35-random()*26)
 }
 return {scene,sky,point,glass}
}
