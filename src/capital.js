import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {skin} from './surfaces.js'

// The old capital is built in rising precincts beyond North Landing. Every
// silhouette is real geometry, including the drum towers and lanterns of the
// palace, so the top of the city moves with the viewer and the water mirror.
export function capital(scene,weather){
 const rng=seeded(1197)
 const tau=2*Math.PI
 const root=new T.Group()
 root.name='Corvenne · The old capital'
 scene.add(root)
 const groups=new Map()
 const shapes={
  block:new T.BoxGeometry(1,1,1),drum:new T.CylinderGeometry(.48,.5,1,12),
  cap:new T.CylinderGeometry(.015,.5,1,12),gable:new T.CylinderGeometry(.01,.5,1,4,1,false,Math.PI/4),
  rock:new T.DodecahedronGeometry(.5,0),needle:new T.ConeGeometry(.5,1,6),
 }
 function patina(key,texture){
  const m=key==='glow'?new T.MeshBasicMaterial({color:0xffcb6d}):new T.MeshLambertMaterial()
  if(texture)skin(m,texture,{unit:texture==='slate'?7:9,tone:texture==='slate'?[.24,.25,.26]:[.46,.42,.34]})
  // The upper court rises into clear air above the dense lake fog.
  m.onBeforeCompile=s=>{
   s.vertexShader='varying float altitude;\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
    vec4 site=instanceMatrix*vec4(position,1.);
    altitude=site.y;`)
   s.fragmentShader='varying float altitude;\n'+s.fragmentShader.replace('#include <fog_fragment>',`
   #ifdef USE_FOG
    float density=fogDensity*mix(.8,.46,smoothstep(9.,52.,altitude));
    float f=1.-exp(-density*density*vFogDepth*vFogDepth);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,f);
   #endif`)
  }
  return m
 }
 const materials={
  masonry:patina('masonry','ashlar'),roof:patina('roof','slate'),detail:patina('detail'),
  glow:patina('glow'),rock:patina('rock','moss')
 }
 const proxy=new T.Object3D()
 function piece(geometry,mat,x,y,z,w,h,d,color,angle=0){
  const id=geometry+mat
  if(!groups.has(id))groups.set(id,{geometry,mat,batch:[]})
  proxy.position.set(x,y+h/2,z)
  proxy.scale.set(w,h,d)
  proxy.rotation.set(0,angle,0)
  proxy.updateMatrix()
  const col=new T.Color(color)
  if(mat==='masonry')col.multiplyScalar(1.26+rng()*.44)
  if(mat==='roof')col.multiplyScalar(1.86+rng()*.66)
  groups.get(id).batch.push([proxy.matrix.clone(),col])
 }
 const stone=0xf7e6cb,trim=0xb7916a,slate=0x687a90,iron=0x312d2c
 const block=(...args)=>piece('block','masonry',...args)
 const band=(...args)=>piece('block','detail',...args)
 const drum=(x,y,z,r,h,color=stone)=>piece('drum','masonry',x,y,z,2*r,h,2*r,color)
 const window=(x,y,z,w,h,rot=0)=>{
  piece('block',rng()<.32?'glow':'detail',x,y,z,w,h,.14,rng()<.49?0x463228:0x291d18,rot)
 }
 function pinnacle(x,y,z,r,h){
  piece('cap','roof',x,y,z,r*2.28,h,2.28*r,slate)
  piece('cap','roof',x,y,z,r*2.56,h*.31,2.56*r,slate)
  drum(x,y-.27,z,r*1.11,.3,trim)
  band(x,y+h-.25,z,.095,1.94,.095,iron)
  if(r>1.6)band(x+.75,y+h+.56,z,1.57,.84,.11,0xad3c18,.12)
 }
 function tower(x,z,y,r,h,point=true){
  drum(x,y,z,r,h)
  drum(x,y,z,r*1.13,h*.26,trim)
  const top=y+h
  for(const dh of [-.24,-.8,-3.94])drum(x,top+dh,z,r*1.12,.23)
  for(let i=0;i<10;i++){
   const a=i*tau/10,dx=Math.sin(a),dz=Math.cos(a)
   window(x+dx*r,top-3.45,z+dz*r,r*.225,2.28,a)
   if(!point)block(x+r*.95*dx,top,z+r*.95*dz,r*.44,.9,.39,stone,a)
   if(i%2===0){
    block(x+r*dx,y,z+r*dz,.39,h-3.96,.42,stone,a)
    if(h>10)window(x+(r+.22)*dx,top-8.75,z+(r+.22)*dz,.27,1.81,a)
   }
  }
  if(point)pinnacle(x,top,z,r,r*(2.5+rng()*1.32))
 }
 function house(x,z,y,w,h,d,tiles){
  block(x,y,z,w,h,d,stone)
  const rise=2+Math.min(w,d)*.51
  piece('gable','roof',x,y+h-.2,z,w*1.59,rise,d*1.59,tiles)
  band(x,y+h-.25,z,w+.46,.31,d+.5,iron)
  const column=Math.max(2,Math.floor(w/1.9))
  for(let i=0;i<column;i++)window(x+((i+.5)/column-.5)*w,y+h-2.56,z+d/2,.62,1.67)
  block(x-w*.22,y+h,z+.16,.62,rise+.56,.62,trim)
 }
 // Sloping bedrock plinth and skirt of wind-shaped pines.
 for(let i=0;i<308;i++){
  const a=rng()*tau,r=Math.sqrt(rng()),x=-8+Math.sin(a)*r*55,z=-115+Math.cos(a)*r*29
  const h=(1.-r)*25+3+rng()*7,s=5+rng()*8
  piece('rock','rock',x,-5,z,s,(h+5)*1.04,s,0x747776,a)
  if(r>.68)for(let j=0;j<5;j++){
   const dx=x+rng()*5-2.5,dz=z+rng()*6-3
   const width=1.5+rng()*2.1
   piece('needle','detail',dx,h-3,dz,width,4+rng()*6,width,rng()<.4?0x263e32:0x384d38,a)
  }
 }
 // Lower wharves, the merchants' steps and the battlements.
 for(let j=0;j<4;j++){
  for(let i=-8;i<=8;i++){
   const x=i*6.1+rng()*.8-8,z=-86-j*6.6-Math.abs(i)*1.3
   const y=1+j*3.8
   house(x,z,y,4.4+rng()*2,4+rng()*5,5,rng()<.44?0xa85c34:slate)
  }
 }
 for(let i=-5;i<=5;i++){
  const x=i*8-8,z=-98-Math.abs(i)*1.7
  block(x,2,z,8.2,14.7,3,trim)
  for(let j=0;j<7;j++)block(x-3.4+j*1.12,16.7,z,.73,.79,2.8,stone)
  if(i%2===0)tower(x,z+1,5,2.5,16+rng()*4,false)
 }
 // A steep asymmetrical crown, with a single tall belfry to the west.
 block(-9,5,-116,41,24,21,trim)
 house(-8,-115,26,25,12.4,14,slate)
 for(const [x,z,h,r]of [[-29,-107,11,2.8],[-22,-117,19,3.6],[-18,-109,16,2.5],[-4,-112,17,3],[3,-108,14,2.5],[11,-116,13,3.25],[19,-121,8,2.6]]){
  tower(x,z,23,r,h)
 }
 tower(-11.8,-117,33,4.32,17,false)
 tower(-11.8,-117,49,2.86,6.15)
 for(const dx of [-1,1])for(const dz of [-1,1])tower(-11.8+dx*3.25,-117+dz*3.25,41,1.25,10.1)
 for(let i=0;i<10;i++){
  const x=-26+i*3.87
  block(x,11,-104,.85,16,1,stone)
  window(x+1.45,23,-105.4,.85,3.9)
 }
 for(const {geometry,mat,batch}of groups.values()){
  const mesh=new T.InstancedMesh(shapes[geometry],materials[mat],batch.length)
  batch.forEach(([mx,col],i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,col)})
  mesh.computeBoundingSphere()
  root.add(mesh)
 }
 return ()=>{
  const day=weather?.day.value??1
  materials.glow.color.setRGB(15+day*5,8+day*3,3)
 }
}
