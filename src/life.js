import * as T from 'three'
import {burning} from './flames.js'
import {flock} from './gulls.js'
import {Mason,gilt,granite,lime,oak} from './portsMason.js'
import {lathe} from './timbers.js'
import {wrought} from './portsIronwork.js'
import {yard} from './shipwright.js'

// Signs of life about the homestead: gulls over the bay, seed drifting in the
// light, smoke from every lit hearth and two standards by the tunnel.
const {sin,cos,PI,max}=Math

// Cloth hung by its upper edge, blown about on the GPU.
export function windcloth(map){
 const cloth=new T.MeshStandardMaterial({name:'Standard',map,side:T.DoubleSide,roughness:.86}),clock={value:0}
 cloth.onBeforeCompile=shader=>{
  shader.uniforms.wind=clock
  shader.vertexShader='uniform float wind;\n'+shader.vertexShader
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    float slack=1.-uv.y,yaw=modelMatrix[3].x;
    float p1=wind*2.6+position.x*3.1+position.y*1.7+yaw,p2=wind*4.7+position.x*6.3-position.y*2.6;
    objectNormal=normalize(vec3(-(.13*3.1*cos(p1)+.05*6.3*cos(p2))*slack-.42*cos(position.x*15.)*.16,-(.13*1.7*cos(p1)-.05*2.6*cos(p2))*slack,1.));`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed.z+=slack*(.13*sin(p1)+.05*sin(p2))+.0045*sin(position.x*15.);
    transformed.x+=.04*slack*sin(wind*1.9+position.y*2.2+yaw);`)
 }
 return {material:cloth,clock}
}
function standards(root,terrain){
 const paint=()=>{
  const c=document.createElement('canvas');c.width=512;c.height=768
  const g=c.getContext('2d'),field=g.createLinearGradient(0,0,512,0)
  for(const [t,v]of[[0,'#8f2f12'],[.3,'#b8471a'],[.55,'#a63d15'],[.8,'#bd4c1c'],[1,'#8a2c10']])field.addColorStop(t,v)
  g.fillStyle=field;g.fillRect(0,0,512,768)
  // A damask of small sprigs in the ground.
  g.globalAlpha=.16;g.fillStyle='#f3b25a'
  for(let j=0;j<14;j++)for(let i=0;i<9;i++){
   const x=i*62+(j%2)*31,y=j*58+20
   for(let k=0;k<4;k++){g.save();g.translate(x,y);g.rotate(k*PI/2+PI/4);g.beginPath();g.ellipse(0,-9,4,10,0,0,7);g.fill();g.restore()}
  }
  g.globalAlpha=1
  // Woven border, then the crown in gold thread.
  for(const [m,w,v]of[[14,20,'#d8a441'],[14,3,'#6e4412'],[31,3,'#f0cb74'],[40,5,'#5b1c0c']]){g.lineWidth=w;g.strokeStyle=v;g.strokeRect(m,m,512-2*m,768-2*m)}
  for(let i=0;i<34;i++)for(const x of[14,498]){g.fillStyle=i%2?'#9c6a1e':'#f0cb74';g.beginPath();g.arc(x,22+i*22.2,5,0,7);g.fill()}
  const gold=g.createLinearGradient(130,240,390,480)
  for(const [t,v]of[[0,'#ffe9a8'],[.35,'#e2ad42'],[.6,'#b67c20'],[1,'#f0c765']])gold.addColorStop(t,v)
  g.fillStyle=gold;g.strokeStyle='#5a3208';g.lineWidth=6;g.lineJoin='round'
  g.beginPath();g.moveTo(128,470);g.lineTo(110,292);g.quadraticCurveTo(152,352,184,364);g.quadraticCurveTo(206,300,212,248);g.quadraticCurveTo(240,300,256,330)
  g.quadraticCurveTo(272,300,300,248);g.quadraticCurveTo(306,300,328,364);g.quadraticCurveTo(360,352,402,292);g.lineTo(384,470);g.quadraticCurveTo(256,498,128,470);g.closePath();g.fill();g.stroke()
  g.beginPath();g.moveTo(122,486);g.quadraticCurveTo(256,516,390,486);g.lineTo(386,524);g.quadraticCurveTo(256,554,126,524);g.closePath();g.fill();g.stroke()
  for(const [x,y,r]of[[110,280,13],[212,234,15],[300,234,15],[402,280,13]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()}
  for(const [i,v]of['#3f7f86','#a02a1c','#3f7f86','#a02a1c','#3f7f86'].entries()){g.fillStyle=v;g.beginPath();g.ellipse(166+i*45,510+(i%4?6:0),11,8,0,0,7);g.fill();g.stroke()}
  g.lineWidth=2;g.strokeStyle='#fff3c0';g.globalAlpha=.5
  for(let i=0;i<24;i++){g.beginPath();g.moveTo(132+i*11,466);g.lineTo(130+i*11,420-30*sin(i*.8));g.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
 }
 const {material:cloth,clock}=windcloth(paint())
 for(const [x,z,face]of[[-4.5,.4,.18],[4.5,.4,-.18]]){
  const g=new T.Group(),b=new Mason()
  g.position.set(x,terrain.height(x,z),z);g.rotation.y=face
  lathe(b,'stone',granite,0,-.4,0,[[.6,0],[.6,.52],[.54,.58]],8)
  lathe(b,'stone',lime,0,.18,0,[[.46,0],[.46,.12],[.4,.2],[.27,.24],[.24,.34],[.27,.38],[.27,.43],[.12,.46]],16)
  b.tube('oak',oak,[[0,.5,0],[0,2.2,0],[0,3.6,0],[0,4.5,0]],t=>.07-.02*t,12)
  for(const y of[.66,1.5,3.86])lathe(b,'brass',wrought,0,y,0,[[.066,0],[.082,.012],[.082,.06],[.066,.072]],14)
  lathe(b,'brass',gilt,0,4.46,0,[[.05,0],[.075,.03],[.05,.06],[.035,.09],[.09,.15],[.1,.21],[.07,.27],[.03,.3],[.05,.33],[.055,.4],[.02,.56],[.0001,.7]],14)
  b.tube('oak',oak,[[-.78,4.05,.075],[0,4.05,.09],[.78,4.05,.075]],.033,10)
  for(const f of[-1,1])b.tube('brass',gilt,[[f*.77,4.05,.075],[f*.8,4.05,.075],[f*.85,4.05,.074],[f*.89,4.05,.073]],t=>[.036,.06,.05,.004][Math.round(t*3)]??.04,10)
  b.cord([[-.05,4.12,.03],[0,4.0,.13],[.05,4.12,.03]],.012);b.cord([[-.05,3.98,.03],[0,4.1,.13],[.05,3.98,.03]],.012)
  for(let i=0;i<8;i++)b.cord(Array.from({length:8},(_,k)=>{const a=k/7*2*PI;return [(i-3.5)*.172,4.04+.045*cos(a),.08+.045*sin(a)]}),.007,0xd8b45c,4)
  const post=b.finish(yard());g.add(post)
  // A swallow-tailed cloth on its rings.
  const geo=new T.PlaneGeometry(1.36,2.1,16,18),q=geo.attributes.position
  for(let i=0;i<q.count;i++){const u=q.getX(i)/.68,v=.5-q.getY(i)/2.1;q.setY(i,q.getY(i)-max(0,v-.72)/.28*.36*Math.abs(u)**1.2)}
  const m=new T.Mesh(geo,cloth);m.position.set(0,2.95,.09);m.castShadow=m.receiveShadow=true;g.add(m)
  root.add(g)
 }
 return t=>{clock.value=t%3600}
}

export function makeLife(scene,terrain){
 const root=new T.Group();root.name='life';scene.add(root)
 // --- gulls: a wide soaring circuit over the bay, banked into the turn
 const wing={value:0},GULLS=9,birds=flock(GULLS,wing)
 birds.mesh.frustumCulled=false;root.add(birds.mesh)
 const path=(i,t)=>{
  const a=t*(.178+i%3*.016)+i*1.37,r=17+i%4*2.6
  return [-3+cos(a)*r,17.5+i%5*1.1+sin(t*.6+i*.83)*.9,-9+sin(a)*r*.68]
 }
 // --- down drifting through the light near the player
 const MOTES=110,seeds=Array.from({length:MOTES},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.BufferAttribute(new Float32Array(MOTES*3),3).setUsage(T.DynamicDrawUsage))
 const motes=new T.Points(dust,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying float alpha;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    alpha=smoothstep(.8,2.5,-p.z)*(1.-smoothstep(5.,8.,-p.z));
    gl_PointSize=clamp(11./max(.5,-p.z),1.,6.);
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying float alpha;
   void main(){
    float lum=1.-smoothstep(.01,.48,length(gl_PointCoord-.5));
    gl_FragColor=vec4(1.6,1.1,.47,lum*alpha*.43);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 motes.frustumCulled=false;root.add(motes)
 // --- smoke from the north town's forge and from every finished hearth
 const turn=(x,z,a)=>[x*cos(a)+z*sin(a),-x*sin(a)+z*cos(a)],forge=turn(1.48,-1.18,-.5)
 const flues={cottage:[1.55,-.9,5.95],smithy:[-1.7,-.8,6.95]}
 let smoke,known
 function chimneys(world){
  const lit=(world?.builds||[]).filter(b=>b.done&&flues[b.kind]),key=lit.map(b=>[b.id,b.x,b.y,b.z,b.kind,b.r].join()).join('|')
  if(key===known)return
  known=key
  if(smoke){smoke.removeFromParent();smoke.geometry?.dispose()}
  const list=[['smoke',-8+forge[0],terrain.height(-8,-30)+6.25,-30+forge[1],.85,0]]
  for(const b of lit){
   const [x,z,top]=flues[b.kind],[u,v]=turn(x,z,(b.r||0)*PI/2)
   list.push(['smoke',b.x+u,(b.y??terrain.height(b.x,b.z))+top,b.z+v,.62,0])
  }
  root.add(smoke=burning(list))
 }
 const wave=typeof document!=='undefined'?standards(root,terrain):()=>{}
 return function update(time,world,player){
  wing.value=time%3600
  for(let i=0;i<GULLS;i++){
   const [x,y,z]=path(i,time),[u,v,w]=path(i,time+.12)
   birds.place(i,x,y,z,Math.atan2(x-u,z-w),(v-y)*.5,-.26-.12*sin(i*.83),.95)
  }
  birds.done()
  const px=player?.x??0,py=(player?.y??terrain.height(px,20))+1.2,pz=player?.z??20,at=dust.attributes.position.array,R=15
  for(let i=0;i<MOTES;i++){
   const [a,b,c,d]=seeds[i]
   at[i*3]=px+(a*R+time*(.25+d*.3))%R-R/2+sin(time*.7+d*9)*.4
   at[i*3+1]=py+(b*4.5+sin(time*(.3+c*.4)+a*8)*.8+4.5)%4.5-1.6
   at[i*3+2]=pz+((c*R+time*.12*(d-.3))%R+R)%R-R/2+cos(time*.5+a*7)*.4
  }
  dust.attributes.position.needsUpdate=true
  chimneys(world)
  wave(time)
 }
}
