import * as T from 'three'
import {clamp,offset,range,specs,windAt,tau} from '../shared/navy.js'
import {Mason,sides,iron} from './portsMason.js'
import {yard,slab,ringed,dark,oiled,honey,cream} from './shipwright.js'
import {dispose} from './boatwright.js'
import {single} from './props.js'
import {lay} from './cordage.js'
import {FLASH,GLOW,SMOKE,WATER,vapour} from './vapour.js'

// What a sea fight throws about: powder smoke that rolls downwind and thins,
// columns of water, flying oak, round shot, and what is left afloat afterwards.
const {sin,cos,abs,min,max,hypot,random,exp,floor}=Math
const rnd=()=>random()-.5

// A torn length of plank, thicker at one end, in its own box of one metre.
function splinter(){
 const b=new Mason(),p=[[-.5,-.05,.12],[.18,-.06,.16],[.5,-.01,.03],[.33,.02,-.07],[-.12,.05,-.1],[-.44,.03,-.14]]
 slab(b,'hull',0xb98a5c,[p[0],p[1],p[3],p[5]].map(([x,,z])=>[x,.03,z]),.055,0x8a5c3a)
 slab(b,'hull',0xd0a271,[p[1],p[2],p[3],p[3]].map(([x,,z],i)=>[i===3?x-.01:x,.03,z]),.04,0x8a5c3a)
 return b.batches.hull.geometry()
}
// What floats where a ship went down.
function wreckage(seed){
 const root=new T.Group(),h=i=>{const v=sin(seed*12.9+i*78.2)*43758.5;return v-floor(v)},palette=yard()
 for(let k=0;k<5;k++){
  const b=new Mason(),a=k*tau/5+h(k),r=.9+2.6*h(k+7),g=new T.Group()
  if(k===0){
   b.tube('oak',oiled,[[-2.6,0,.1],[-.4,.03,0],[1.7,-.02,-.05],[2.2,-.1,-.05]],t=>.12*(1-.25*t),11)
   for(const x of [-1.8,-.7,.6])b.cord(ringed([x,.02,.05],[1,0,0],.125,.014,3),.014,cream,5)
   b.cord([[-.7,.1,.1],[-.5,-.02,.7],[.1,.01,1.2],[.5,-.05,1.1]],.014,cream,5)
   const n=9,point=(i,j)=>[-1.5+2.1*i/n,.045+.03*sin(i*1.9+j*2.1)-.05*(j/5)**2,.12+1.5*j/5*(1-.25*sin(i*.9))]
   for(let i=0;i<n;i++)for(let j=0;j<5;j++)b.face('canvas',0xd9cba6,point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),.8)
  }else if(k<3){
   for(let i=0;i<4;i++){const l=.8+.9*h(k*5+i),x=(h(k+i*3)-.5)*.5;slab(b,'oak',i%2?0x4f3826:0x644a33,[[x-l,.03,i*.21+.19],[x+l*.7,.03,i*.21+.19],[x+l*.8,.03,i*.21+.02],[x-l*.9,.03,i*.21]],.05)}
   b.box('oak',dark,-.1,-.06,.4,.12,.06,.95);b.box('plain',iron,-.1,.03,.3,.04,.012,.04)
  }
  g.add(b.finish(palette))
  if(k===3){const m=single('barrel');m.rotation.set(1.45,h(9)*6,0);m.position.y=-.06;g.add(m)}
  if(k===4){const m=single(h(3)>.5?'crate':'case');m.rotation.set(.3,h(4)*6,.25);m.position.y=-.24;g.add(m)}
  g.position.set(r*cos(a),0,r*sin(a));g.rotation.y=h(k+20)*tau;root.add(g)
 }
 return root
}

export function battleEffects(scene,g,marks){
 const group=new T.Group(),most=520
 scene.add(group)
 const air=vapour(most+60);group.add(air.mesh)
 const matrix=new T.Object3D(),frame=new T.Matrix4(),unitX=new T.Vector3(),unitY=new T.Vector3(),unitZ=new T.Vector3(),scale3=new T.Vector3(),pivot=new T.Vector3(),unit=new T.Vector3(0,1,0),palette=yard()
 const chipsMesh=new T.InstancedMesh(splinter(),palette.hull,170)
 const shot=new T.InstancedMesh(new T.IcosahedronGeometry(.115,2),new T.MeshStandardMaterial({name:'Round shot',color:0x2a2827,roughness:.52,metalness:.55}),64)
 const streaks=new T.InstancedMesh(new T.CylinderGeometry(.05,.004,1,6,1,true).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xe9ddc8,transparent:true,opacity:.34,depthWrite:false}),64)
 const strand=new T.CylinderGeometry(.03,.03,1,7,1,true),uv=strand.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*Math.round(1.2/(lay*.03)))
 strand.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(uv.count*3).fill(.9),3))
 const cable=new T.InstancedMesh(strand,palette.hemp,132)
 chipsMesh.castShadow=cable.castShadow=true;chipsMesh.receiveShadow=cable.receiveShadow=true
 for(const m of [chipsMesh,shot,streaks,cable]){m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m)}
 const light={position:new T.Vector3(),intensity:0}
 // Wind made visible: long pale threads that only show when she is really moving.
 const threads=44,gust=new T.InstancedMesh(new T.PlaneGeometry(1,1,6,1).translate(0,0,0),new T.ShaderMaterial({name:'Speed',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:0},day:{value:1}},
  vertexShader:'varying vec2 q;varying float f;void main(){q=uv;vec4 p=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);f=smoothstep(3.,9.,-p.z)*(1.-smoothstep(52.,80.,-p.z));gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform float k,day;varying vec2 q;varying float f;void main(){float a=sin(q.x*3.1416);a*=a*(1.-abs(q.y*2.-1.));gl_FragColor=vec4(vec3(.8,.93,1.)*a*k*f*(.2+.8*day),1.);}'}),threads)
 gust.frustumCulled=false;gust.count=0;gust.renderOrder=930;gust.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(gust)
 const lanes=Array.from({length:threads},(_,i)=>({x:rnd()*46,y:.6+random()**1.5*17,z:random()*90,l:3+random()*7,v:.7+random()*.6}))
 let rushed=0
 function rush(dt,s,camera){
  const v=max(0,s.speed||0),want=clamp((v-13)/17,0,1)
  rushed+=(want-rushed)*(1-exp(-dt*3));gust.count=rushed>.02?threads:0
  if(!gust.count)return
  gust.material.uniforms.k.value=rushed*.34;gust.material.uniforms.day.value=g.day??1
  const e=camera.matrixWorldInverse.elements,yaw=s.yaw
  for(const [i,q] of lanes.entries()){
   q.z+=v*(q.v+.35)*dt;if(q.z>52){q.z-=96;q.x=rnd()*46;q.y=.6+random()**1.5*17}
   const p=offset(s,q.x,q.z);pivot.set(p.x-camera.position.x,q.y-camera.position.y,p.z-camera.position.z)
   // Flat to the eye, along the way she goes.
   matrix.position.set(p.x,q.y,p.z);matrix.rotation.set(0,0,0);const ax=sin(yaw),az=-cos(yaw)
   unitX.set(ax,0,az);unitZ.copy(pivot).normalize().negate();unitY.crossVectors(unitZ,unitX).normalize();unitZ.crossVectors(unitX,unitY)
   frame.makeBasis(unitX,unitY,unitZ).scale(scale3.set(q.l*(.5+v*.045),.045+.0009*pivot.length(),1)).setPosition(p.x,q.y,p.z);gust.setMatrixAt(i,frame)
  }
  gust.instanceMatrix.needsUpdate=true
 }
 const kegs=[],wrecks=new Map()
 let seen=0,dust=[],chips=[],labels=[],shake=0,last=0,lastSfx=0,snapshot,lag=0,trail=0
 const white=[1,.98,.94],powder=[.93,.89,.82],soot=[.13,.12,.115],grey=[.5,.48,.45],spray=[1,1,1],ember=[2.6,.8,.12]
 const puff=(kind,x,y,z,vx,vy,vz,color,size,time,{alpha=1,heat=0,grow=1.6,drag=2.1,tall=1,fall=0,lift=0}={})=>
  dust.push({kind,x,y,z,vx,vy,vz,color,size,time,age:0,seed:random(),alpha,heat,grow,drag,tall,fall,lift})
 const debris=(x,y,z,n,force=1)=>{
  for(let i=0;i<n;i++)chips.push({x:x+rnd(),y:y+rnd()*.6,z:z+rnd(),vx:rnd()*13*force,vy:(1.5+random()*8)*force,vz:rnd()*13*force,a:random()*6,b:random()*6,c:random()*6,sa:rnd()*15,sb:rnd()*15,
   size:.16+.75*random()**2.4,age:0,float:3+random()*5})
 }
 // Shot in the lake: a column, a crown at its foot, and mist drifting off.
 const fountain=(x,z,k=1)=>{
  puff(WATER,x,.1,z,0,2.2*k,0,spray,1.05*k,1.15,{grow:1.5,tall:2.9,alpha:.96,fall:3,drag:1})
  puff(WATER,x+rnd()*.3,.1,z+rnd()*.3,rnd(),1.4*k,rnd(),spray,.75*k,1.35,{grow:1.8,tall:3.6,alpha:.8,fall:3,drag:1})
  for(let i=0;i<5;i++){const a=i*1.26+random();puff(WATER,x+cos(a)*.6*k,.05,z+sin(a)*.6*k,cos(a)*2.6*k,.8,sin(a)*2.6*k,spray,.62*k,.7+.3*random(),{grow:1.9,tall:1.15,alpha:.75,fall:2,drag:2.4})}
  for(let i=0;i<4;i++)puff(SMOKE,x+rnd()*1.4,.8+random()*1.6*k,z+rnd()*1.4,rnd()*1.2,.9,rnd()*1.2,white,.9*k,1.5+random(),{alpha:.22,grow:2.4})
 }
 function event(e,s,t){
  const d=range(e,s),near=clamp(1-d/420,.045,1),pan=clamp(((e.x-s.x)*cos(s.yaw)+(e.z-s.z)*sin(s.yaw))/24,-1,1)
  const play=(k,gain=1)=>g.sound?.sea?g.sound.sea(k,e,gain):g.sound?.play(k,near*gain,pan,min(.32,d/340))
  const {x,z,id,kind,yaw}=e
  if(kind==='smoke'){
   for(let i=0;i<34;i++)puff(SMOKE,x+rnd()*5,.7+random()*2,z+rnd()*5,rnd()*8,random()*1.6,rnd()*8,powder,2.4+random()*2.6,7+random()*5,{alpha:.92,grow:1.9})
  }else if(kind==='claw'){
   play('grapple')
   for(let i=0;i<6;i++)puff(SMOKE,e.ex+rnd()*5,1.8,e.ez+rnd()*4,rnd()*3,1,rnd()*3,grey,.7,1.1,{alpha:.4})
   debris(e.ex,1.7,e.ez,4,.5)
  }else if(kind==='gun'){
   const bolt=e.weapon==='bolt',dx=sin(yaw),dz=-cos(yaw)
   marks.get(id)?.model.kick(e.bank,e.i,yaw)
   play(bolt?'cast':'cannon',e.bank==='deck'?1:.77)
   if(bolt)return
   if(d<60){light.position.set(x+dx*1.6,e.y+.4,z+dz*1.6);light.intensity=max(light.intensity,420*(1-d/75))}
   shake=max(shake,.105*near**3)
   puff(FLASH,x+dx*.9,e.y,z+dz*.9,dx*5,0,dz*5,ember,1.75,.1,{grow:1.5});puff(GLOW,x+dx,e.y,z+dz,0,0,0,ember,5.5,.16,{grow:1})
   // The jet out of the barrel, still burning, then the bank it leaves behind.
   for(let i=0;i<7;i++){
    const power=5+i*3.6
    puff(SMOKE,x+dx*i*.22,e.y+rnd()*.15,z+dz*i*.22,power*dx+rnd()*1.7,.25+rnd()*1.1,power*dz+rnd()*1.7,powder,.55+i*.1,3+random()*2.4,{heat:.95-i*.09,grow:3.1,drag:2.5,alpha:.95,lift:.35})
   }
   for(let i=0;i<5;i++)puff(SMOKE,x+dx*(1+i*.5)+rnd()*.7,e.y+rnd()*.5,z+dz*(1+i*.5)+rnd()*.7,dx*3+rnd()*2.2,.5+random()*.7,dz*3+rnd()*2.2,powder,1+random()*.6,4.4+random()*2.8,{grow:2.7,alpha:.8,lift:.3})
   for(let i=0;i<5;i++)puff(GLOW,x+dx,e.y,z+dz,dx*(12+random()*14)+rnd()*7,random()*4,dz*(12+random()*14)+rnd()*7,ember,.13,.5+random()*.5,{fall:9,grow:.4,drag:1.4,alpha:3})
  }else if(kind==='hit'||kind==='burst'||kind==='sink'){
   const blast=kind!=='hit',wreck=marks.get(e.id)
   if(kind==='sink'&&wreck)wreck.sink=5.3
   if(e.damage){
    const salvo=labels.find(l=>l.id===id&&l.age<.86)
    if(salvo){
     salvo.damage+=e.damage;salvo.hits++
     salvo.x+=(e.x-salvo.x)/salvo.hits;salvo.z+=(e.z-salvo.z)/salvo.hits
     salvo.age=min(.47,salvo.age)
    }else labels.push({...e,hits:1,age:0})
   }
   play(blast?'cannon':'splinter')
   shake=max(shake,(blast?.19:.13)*near**4)
   debris(x,1.6,z,blast?22:12,blast?1.25:.85)
   if(blast){
    if(d<120){light.position.set(x,3,z);light.intensity=max(light.intensity,520*(1-d/140))}
    puff(GLOW,x,2,z,0,1,0,ember,9,.34)
    for(let i=0;i<14;i++){const a=random()*tau,v=3+random()*6;puff(SMOKE,x+rnd()*2,1.2+random(),z+rnd()*2,cos(a)*v,2.4+random()*5,sin(a)*v,i%3?soot:grey,1.3+random(),2.6+random()*2.6,{heat:1.25-.03*i,grow:2.6,alpha:.96,lift:1.4})}
    for(let i=0;i<14;i++)puff(GLOW,x,1.6,z,rnd()*17,4+random()*9,rnd()*17,ember,.15,.7+random()*.8,{fall:11,grow:.4,drag:.8,alpha:3})
    fountain(x+rnd()*2,z+rnd()*2,1.5)
   }else{
    for(let i=0;i<5;i++)puff(SMOKE,x+rnd(),1.5+rnd()*.6,z+rnd(),rnd()*3.4,1+random()*2.2,rnd()*3.4,i<2?[.42,.31,.21]:grey,.6+random()*.4,1.5+random(),{heat:i<2?.5:0,grow:2.4,alpha:.72})
    puff(GLOW,x,1.6,z,0,0,0,ember,2.4,.12)
   }
  }else if(kind==='splash'){
   if(d<45&&t-lastSfx>.24){play(e.id<0?'whistle':'splash');lastSfx=t}
   fountain(x,z,.95+random()*.35)
  }else if(kind==='grapple')play('grapple')
 }
 // A ship going under: water down her sides and up through her hatches, the
 // fire put out with a hiss, and at the end of it a boil and some casks.
 const under=new Map()
 function going(m,t){
  const h=specs(m),u=under.get(m.id)||{};if(!under.has(m.id)||t<u.t)under.set(m.id,u);const first=k=>(u.t||0)<k&&t>=k
  if(t<7.4){
   const k=clamp(t/3,.25,1)
   for(const e of sides){const q=offset(m,e*h.B*(.5+.1*random()),rnd()*h.L*.5);puff(WATER,q.x,-.05,q.z,rnd()*1.4,1.1*k,rnd()*1.4,spray,.5*k+.3*random(),.8+.4*random(),{grow:2.2,tall:.8,alpha:.7*k,fall:2,drag:1.5})}
   if(t>1.3&&t<6.6){const a=offset(m,0,h.L*(t%1<.5?.2:-.14));puff(WATER,a.x,h.H*(1-t/7),a.z,rnd()*.8,4.2,rnd()*.8,spray,.42,1,{grow:1.7,tall:2.7,alpha:.9,fall:7,drag:.7})}
   if(t>1.1&&t<5.4&&random()<.55){const a=offset(m,rnd()*h.B*.4,rnd()*h.L*.4);puff(SMOKE,a.x,h.H*(1.1-t/8),a.z,rnd(),2.6,rnd(),white,.7+random()*.6,2+random()*1.2,{alpha:.27,grow:2.6,lift:1.6,drag:1})}
  }
  for(const k of [1,2.6,4.8])if(first(k)){const a=offset(m,rnd()*h.B*.3,rnd()*h.L*.3);debris(a.x,h.H*.8,a.z,7,.55);fountain(a.x+rnd()*3,a.z+rnd()*3,.8)}
  if(first(6.2)){shake=max(shake,.08);for(let i=0;i<8;i++){const a=offset(m,rnd()*h.B*.8,rnd()*h.L*.5);fountain(a.x,a.z,.9+random()*.7)}debris(m.x,.4,m.z,16,.8)}
  if(t>5.8){for(let i=0;i<3;i++){const a=random()*tau,r=h.B*(.3+1.1*random());puff(WATER,m.x+cos(a)*r,-.05,m.z+sin(a)*r,cos(a)*1.3,.9+random(),sin(a)*1.3,spray,.7+.6*random(),1.3,{grow:2.4,tall:.6,alpha:.85,fall:1.6,drag:1.6})}}
  u.t=t
 }
 function update(dt,camera,s,time,ships){
  const f=g.w.fleet
  if(snapshot!==g.w){snapshot=g.w;lag=0}
  else lag=min(.1,lag+dt)
  const wind=windAt(g.w.time),wx=sin(wind.yaw),wz=-cos(wind.yaw)
  let ropes=0
  function throwLine(a,b,shift,amount){
   const u=offset(a,0,shift),v=offset(b,0,-shift*.4)
   const length=range(u,v),from=specs(a).H+.95,to=specs(b).H+.85
   const height=t=>from+(to-from)*t-sin(t*Math.PI)*amount
   for(let i=0;i<14&&ropes<132;i++){
    const t=(i+.5)/14,delta=height(t+1/28)-height(t-1/28)
    matrix.position.set(u.x+(v.x-u.x)*t,height(t),u.z+(v.z-u.z)*t)
    matrix.quaternion.setFromUnitVectors(unit,pivot.set((v.x-u.x)/14,delta,(v.z-u.z)/14).normalize())
    matrix.scale.set(1,hypot(length/14,delta)+.02,1);matrix.updateMatrix()
    cable.setMatrixAt(ropes++,matrix.matrix)
   }
  }
  for(const own of ships)if(own.board){
   const foe=ships.find(q=>q.id===own.board.enemy)
   if(foe)for(const p of [-1,0,1])throwLine(own,foe,p*specs(own).L*.22,.55+.21*sin(time*3+p))
  }
  for(const e of f.events)if(e.n>seen){
   seen=e.n
   if(range(s,e)<500)event(e,s,time)
  }
  if(time-last>.065){
   for(const m of ships){
    const h=specs(m),lost=m.hp<=0&&m.lost&&marks.get(m.id)?.gone
    if(lost){going(m,lost);if(lost>3)continue}
    // She smokes from the first bad wound, and the worse it is the more.
    const ill=1-m.hp/h.hp;if(m.fire>0||m.hp>0&&ill>.58&&random()<(ill-.5)*2.1){
     // Your own smoke goes up from the waist and off to leeward: you still have to see to steer.
     const own=m===ships[0],p=offset(m,rnd()*h.B*(own?.35:.5),own?-h.L*(.08+.3*random()):rnd()*h.L*.5),y=h.H+1.1
     if(!own||random()<.5)puff(SMOKE,p.x,y,p.z,rnd(),2.6+random()+(own?1.4:0),rnd(),soot,own?.5+random()*.3:.8+random()*.5,own?2.2+random():3.6+random()*1.6,{heat:m.fire>0?.85:0,grow:own?2.3:3.2,alpha:own?.42:.85,lift:own?1.9:1.1,drag:.7})
     if(m.fire>0&&random()<.6)puff(GLOW,p.x,y,p.z,rnd()*2,3+random()*3,rnd()*2,ember,.1,1.1+random(),{grow:.5,alpha:3,drag:.5})
    }
    if(m.fouled>0)puff(SMOKE,m.x+rnd()*2,1,m.z+rnd()*2,rnd()*3,1,rnd()*3,grey,.7,1.2,{alpha:.5})
    // Spray thrown off the shoulders of a ship running hard.
    if(m.speed>5.5&&random()<(m.speed-4)/9){
     const own=m===ships[0],hard=clamp((m.speed-17)/11,0,1)
     for(const e of sides){
      const q=offset(m,e*h.B*(.3+.2*hard),-h.L*(.44-.12*hard*random())),w=2.4+hard*5,f=m.speed*.45,c=cos(m.yaw),n=sin(m.yaw)
      puff(WATER,q.x,-.1,q.z,c*e*w+n*f,.7+hard*.9,n*e*w-c*f,spray,.4+m.speed*.014,.5+hard*.15,{grow:2.1,tall:.62,alpha:.5+hard*.3,fall:2.5+hard*2,drag:1.5})
      if(own&&hard>.05){
       // Beads and rags of it fly wide of the bow and fall back.
       for(let i=0;i<1+hard*6;i++){
        const u=random(),k=offset(m,e*(h.B*.44+u*1.5),-h.L*(.42-.34*u)),out=3+6*random(),up=1.2+hard*2.6*random()
        puff(WATER,k.x,.1,k.z,c*e*out+n*f*.9,up,n*e*out-c*f*.9,spray,.1+.2*random(),.4+.4*random(),{grow:1.5,tall:.75,alpha:.95,fall:8,drag:.8})
       }
       if(random()<hard)puff(SMOKE,q.x+c*e*2,.9,q.z+n*e*2,c*e*3+n*f*.3,1.2,n*e*3-c*f*.3,white,1.3+random(),.9+random()*.5,{alpha:.07*hard,grow:2.4,drag:1.2})
       const t=offset(m,rnd()*h.B*.8,h.L*.5);puff(WATER,t.x,-.05,t.z,rnd()*2.4+n*f*.5,.8+hard*1.4,rnd()*2.4-c*f*.5,spray,.24+.2*random(),.5+.2*random(),{grow:1.7,tall:.6,alpha:.4+.3*hard,fall:4,drag:1.4})
      }
     }
    }
   }
   last=time
  }
  rush(dt,s,camera)
  shake*=exp(-dt*9);light.intensity*=exp(-dt*13)
  if(light.intensity>.1){const {x,y,z}=light.position;g.lamps?.move(x,y,z,light.intensity,1)}
  labels=labels.filter(l=>(l.age+=dt)<1.36)
  dust=dust.filter(p=>(p.age+=dt)<p.time).slice(-most)
  const eye=camera.position
  for(const p of dust){
   const u=p.age/p.time,k=exp(-dt*p.drag),blow=p.kind===SMOKE?min(1,p.age*.8)*wind.speed*.2:0
   p.vx*=k;p.vz*=k;p.vy=(p.vy-p.lift)*k+p.lift-p.fall*dt
   p.x+=(p.vx+wx*blow)*dt;p.y+=p.vy*dt;p.z+=(p.vz+wz*blow)*dt
   p.far=(p.x-eye.x)**2+(p.y-eye.y)**2+(p.z-eye.z)**2
  }
  dust.sort((a,b)=>b.far-a.far)
  air.begin()
  for(const p of dust){
   const u=p.age/p.time,swell=1-(1-u)**2.6,size=p.size*(1+p.grow*(p.kind===GLOW?u-.5*u:swell))
   const fade=p.kind===GLOW?1-u:p.kind===WATER?1-u**3:min(1,p.age*14)*(1-u**4)
   air.add(p.kind,p.x,p.kind===WATER?p.y+size*p.tall*.86:p.y,p.z,size,p.seed,u,p.alpha*fade,p.color,p.heat,p.tall)
  }
  let k=0,m=0
  const bit=(p,size)=>{
   if(k>=170)return
   matrix.position.set(p.x,p.y,p.z);matrix.rotation.set(p.a,p.b,p.c);matrix.scale.set(size,size*.9,size*(.45+.3*sin(p.sa)));matrix.updateMatrix();chipsMesh.setMatrixAt(k++,matrix.matrix)
  }
  chips=chips.filter(p=>p.age<p.float).slice(-150)
  for(const p of chips){
   p.age+=dt
   if(p.y>.03||p.vy>0){p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=13*dt;p.a+=p.sa*dt;p.b+=p.sb*dt;p.vx*=1-dt*.4;p.vz*=1-dt*.4
    if(p.y<=.03&&p.vy<0){p.vy=0;p.y=.03;p.a=rnd()*.2;p.c=rnd()*.2;if(p.size>.4&&range(p,s)<70)puff(WATER,p.x,.02,p.z,0,.8,0,spray,.22,.5,{grow:1.6,tall:1.6,alpha:.7,fall:2})}
   }else{p.y=.03+.05*sin(time*2+p.b*9);p.x+=wx*.3*dt;p.z+=wz*.3*dt}
   const distance=hypot(eye.x-p.x,eye.y-p.y,eye.z-p.z)
   if(distance>.9)bit(p,max(p.size,.0035*distance)*min(1,(p.float-p.age)*2))
  }
  const smoky=(trail+=dt)>.035
  if(smoky)trail=0
  for(const b of f.shots){
   if(b.age<0||m>=64)continue
   const flight=b.life-.06,t=min(1,(b.age+lag)/flight),advance=max(0,flight*t-b.age)*b.v
   const x=b.x+sin(b.yaw)*advance,z=b.z-cos(b.yaw)*advance,y=(b.y+4*b.arc*t)*(1-t),hot=b.kind==='hot'||b.kind==='pot'
   const dist=hypot(eye.x-x,eye.y-y,eye.z-z),size=max(1,dist*.0085/.115)
   matrix.position.set(x,y,z);matrix.rotation.set(0,0,0);matrix.scale.setScalar(size);matrix.updateMatrix();shot.setMatrixAt(m,matrix.matrix)
   const long=min(b.v*.05,dist*.3)
   matrix.scale.set(size*.9,size*.9,long)
   matrix.rotation.set(Math.atan2(4*b.arc*(1-2*t)-b.y,flight*b.v),-b.yaw,0,'YXZ');matrix.translateZ(long*.5);matrix.updateMatrix()
   streaks.setMatrixAt(m++,matrix.matrix)
   if(hot)air.add(GLOW,x,y,z,1.5+dist*.02,.5,0,1,ember)
   if(smoky&&dust.length<most-40)puff(SMOKE,x,y,z,rnd()*.4,.2,rnd()*.4,hot?soot:white,hot?.34:.16,hot?1.5:.6,{alpha:hot?.8:.2,heat:hot?.9:0,grow:2})
  }
  // Powder casks adrift, each with a slow match smouldering on its lid.
  let n=0
  for(const q of f.mines||[]){
   if(n>=42||range(q,s)>480)continue
   const keg=kegs[n]??=single('barrel');if(!keg.parent)group.add(keg)
   keg.visible=true;keg.scale.setScalar(.95)
   keg.position.set(q.x,-.3+.08*sin(time*1.7+q.x),q.z);keg.rotation.set(.16*sin(time*1.3+q.z),q.x,.16+.06*sin(time*1.1))
   air.add(GLOW,q.x,.66+.08*sin(time*1.7+q.x),q.z,.3+.07*sin(time*17+q.x),.5,0,1.5,ember)
   if(random()<dt*5)puff(SMOKE,q.x,.7,q.z,rnd()*.2,.6,rnd()*.2,grey,.1,1.6,{alpha:.4,grow:3,lift:.4});n++
  }
  for(;n<kegs.length;n++)kegs[n].visible=false
  air.end()
  const live=new Set()
  // Casks and planks come up round her before she is quite gone.
  const own=s.hp<=0&&s.lost&&(marks.get(s.id)?.gone||0)>3.6?[{id:s.id,x:s.x,z:s.z,rise:clamp((marks.get(s.id).gone-3.6)/2.6,0,1)}]:[]
  for(const p of [...own,...f.wrecks]){
   if(range(s,p)>420)continue
   const id=p.id+':'+Math.round(p.x);live.add(id)
   let w=wrecks.get(id)
   if(!w){w=wreckage(abs(p.id)+p.x*.01);group.add(w);wrecks.set(id,w)}
   w.position.set(p.x,p.rise===undefined?0:-1.6*(1-p.rise),p.z)
   w.children.forEach((c,i)=>{c.position.y=.05*sin(time*1.5+i*2.1);c.rotation.x=.05*sin(time*1.2+i);c.rotation.z=.06*sin(time*1.6+i*3)})
  }
  for(const [id,w] of wrecks)if(!live.has(id)){dispose(w);wrecks.delete(id)}
  for(const [obj,n] of [[chipsMesh,k],[shot,m],[streaks,m],[cable,ropes]]){obj.count=n;obj.visible=n>0;obj.instanceMatrix.needsUpdate=true}
  return {labels,shake}
 }
 return {update,group,dispose(){
  for(const w of wrecks.values())dispose(w)
  for(const mesh of [chipsMesh,shot,streaks,cable]){mesh.geometry.dispose();mesh.dispose()}
  shot.material.dispose();streaks.material.dispose();air.dispose();group.removeFromParent()
 }}
}
