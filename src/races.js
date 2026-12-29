import './races.css'
import * as T from 'three'
import {Mason} from './portsMason.js'
import {lathe} from './masonry.js'
import {rowboat} from './backwoods.js'
import {makeFolk} from './folk.js'
import {glowball} from './beacons.js'
import {model} from './shipwright.js'
import {vessel,windAt} from '../shared/navy.js'
import {races,raceById,gatesOf,gateAt,clock,cupNames} from '../shared/races.js'
const {sin,cos,PI,abs,min,max,atan2,hypot,exp,floor,round}=Math
const wrap=a=>atan2(sin(a),cos(a)),tau=PI*2
const RED=0xc8321f,GREEN=0x1f7a4c,IVORY=0xf1e6cc,GOLD=0xe8b23a

// A cage of laths on a float, with a flag on it. Cones are red and go to
// starboard. Cans are green, and somebody has left them out in all weathers.
const buoyBodies=new WeakMap()
let pennantMat=null
function buoyParts(palette,right,big){
 let map=buoyBodies.get(palette);if(!map)buoyBodies.set(palette,map=new Map())
 const key=(right?2:0)|(big?1:0),hit=map.get(key);if(hit)return hit
 const b=new Mason(),c=right?RED:GREEN,k=big?2:1.5
 lathe(b,'oak',0x3b2a1e,0,-.75,0,[[.35,0],[.92,.25],[1.02,.62],[.98,.95],[.7,1.12],[.2,1.16]].map(p=>p.map(v=>v*k)),18)
 for(const y of [.36,.82])b.round('plain',0x23211f,0,(-.75+y)*k,0,1.035*k,.09*k,1.035*k,18)
 for(let i=0;i<20;i++){const a=i*tau/20,q=(i+1)*tau/20;b.cord([[1.05*k*sin(a),.12*k-.05*(i%4===0),1.05*k*cos(a)],[1.05*k*sin(q),.12*k-.05*(i%4===3),1.05*k*cos(q)]],.05*k,0xb9a37a,5)}
 b.round('oak',IVORY,0,.3*k,0,.085*k,4.6*k,.05*k,9)
 for(const y of [1.0,2.05])b.round('oak',c,0,y*k,0,.09*k,.42*k,.082*k,9)
 // The head: laths round two hoops.
 const lo=2.35*k,hi=3.75*k,n=12,r0=.62*k,r1=right?.06*k:.62*k
 for(let i=0;i<n;i++){const a=i*tau/n,q=a+.17,s=x=>[x*sin(a),x*cos(a),x*sin(q),x*cos(q)],[ax,az,bx,bz]=s(r0),[cx,cz,dx,dz]=s(r1);const col=i%2?IVORY:c
  b.face('oak',col,[ax,lo,az],[bx,lo,bz],[dx,hi,dz],[cx,hi,cz],.9);b.face('oak',col,[bx,lo,bz],[ax,lo,az],[cx,hi,cz],[dx,hi,dz],.6)}
 b.round('oak',c,0,lo-.05,0,r0+.03,.1*k,r0+.03,16);if(!right)b.round('oak',c,0,hi-.05,0,r0+.03,.1*k,r0+.03,16)
 const parts=b.finish(palette).children.filter(m=>m.isMesh).map(m=>({geometry:m.geometry,material:m.material,receiveShadow:m.receiveShadow}))
 map.set(key,parts);return parts
}
function buoy(palette,right,big){
 const k=big?2:1.5,root=new T.Group(),hull=[]
 for(const part of buoyParts(palette,right,big)){
  const m=new T.Mesh(part.geometry,part.material)
  m.receiveShadow=part.receiveShadow;m.castShadow=false;m.userData.shared=true;m.matrixAutoUpdate=false
  root.add(m);hull.push(m)
 }
 // The pennant is cut fine enough to blow about.
 const L=big?3.6:2.4,H=big?1.7:1,g=new T.PlaneGeometry(L,H,12,2),p=g.attributes.position,col=[]
 for(let i=0;i<p.count;i++){const u=(p.getX(i)+L/2)/L,v=p.getY(i)/H;p.setXYZ(i,.05+u*L,(4.9*k-H/2-.02)+v*H*(1-(big?.0:.82)*u),0);const w=big?((floor(u*6-1e-4)+floor((v+.5)*3-1e-4))%2?.055:.85):1,t=new T.Color(big?0xffffff:right?0xe23a22:0x2f9c63);col.push(t.r*w,t.g*w,t.b*w)}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.userData.rest=p.array.slice()
 pennantMat??=new T.MeshStandardMaterial({name:'Pennant',vertexColors:true,side:T.DoubleSide,roughness:.85})
 const cloth=new T.Mesh(g,pennantMat);cloth.castShadow=false;root.add(cloth)
 const glow=glowball(right?0xff5a35:0x5dffa8,big?3.4:2.6);glow.position.y=3.05*k;glow.updateMatrix();glow.matrixAutoUpdate=false;root.add(glow)
 return {root,cloth,glow,hull,cast:false,L,right}
}
// Light standing on the water between two buoys, so that it can be found
// across a mile of it.
function curtain(){
 const m=new T.ShaderMaterial({name:'Gate',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{power:{value:0},t:{value:0},tint:{value:new T.Color(1,.78,.36)}},
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float power,t;uniform vec3 tint;varying vec2 q;void main(){
   float side=pow(abs(q.x*2.-1.),9.),up=pow(1.-q.y,2.6),run=.5+.5*sin(q.y*26.-t*3.2),mid=exp(-pow((q.x-.5)*9.,2.));
   float a=up*(.16+.1*run)*(.35+.65*side)+mid*up*.22*run+side*pow(1.-q.y,1.2)*.35;
   gl_FragColor=vec4(tint*a*power,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const o=new T.Mesh(new T.PlaneGeometry(1,1),m);o.renderOrder=6;o.frustumCulled=false;o.name='Gate';o.visible=false;o.matrixWorldAutoUpdate=false;return o
}

// Three arrowheads on the water, one behind the other, pointing through.
function arrows(){
 const s=new T.Shape([[-7,-3],[0,3.4],[7,-3],[7,-6.4],[0,0],[-7,-6.4]].map(p=>new T.Vector2(...p))),g=new T.ShapeGeometry(s).rotateX(-PI/2),root=new T.Group();root.name='Way through'
 for(let i=0;i<3;i++){const m=new T.Mesh(g,new T.MeshBasicMaterial({name:'Way through',color:0xffc65a,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));m.position.set(0,.55,26-i*13);m.renderOrder=6;root.add(m)}
 root.visible=false;root.matrixWorldAutoUpdate=false;return root
}
export function makeRaces(scene,chart,g,palette){
 const built=new Map(),v=new T.Vector3(),veil=curtain(),way=arrows();scene.add(veil,way)
 const el=document.createElement('div');el.id='race';el.innerHTML='<small></small><b></b><p></p><i></i>';document.body.append(el)
 const arrow=document.createElement('div');arrow.id='race-mark';document.body.append(arrow)
 const [title,face,line,rail]=el.children
 let ghost=null,shade=null,run=null,hint=0,last='',flash=0,delta=null
 function build(r){
  const root=new T.Group(),list=[];root.matrixAutoUpdate=false;scene.add(root)
  r.gates.forEach((q,i)=>{
   const big=i===0||!r.loop&&i===r.gates.length-1,[x,z,yaw,w]=q
   for(const f of [-1,1]){const b=buoy(palette,f>0,big);b.root.position.set(x+f*w*cos(yaw),0,z+f*w*sin(yaw));b.root.rotation.y=-yaw;b.gate=i;b.at={x:b.root.position.x,z:b.root.position.z};b.seed=i*2.1+f;root.add(b.root);list.push(b)}
  })
  // The committee. It has been out here since breakfast, and has a bell.
  const [x,z,yaw,w]=r.gates[0],o={x:x+(w+13)*cos(yaw),z:z+(w+13)*sin(yaw)},site={id:'race',yaw:-yaw,index:races.indexOf(r)},base=new T.Group();base.position.set(o.x,0,o.z);base.rotation.y=-yaw;base.updateMatrix();base.matrixAutoUpdate=false;root.add(base)
  const kit={root:base,palette,site,g,toWorld:(a,b)=>({x:o.x+a*cos(yaw)-b*sin(yaw),z:o.z+a*sin(yaw)+b*cos(yaw)})}
  const boat=rowboat(kit,0,0,0,{paint:IVORY,trim:RED,y:.12,load:m=>{m.round('brass',0xd9a441,0,1.32,-1.15,.2,.05,.09,14);lathe(m,'brass',0xe3b04e,0,1.02,-1.15,[[.24,0],[.2,.07],[.16,.2],[.09,.3],[.02,.32]],16);m.beam('oak',0x6b4a30,[-.32,.4,-1.15],[-.32,1.5,-1.15],.06);m.beam('oak',0x6b4a30,[.32,.4,-1.15],[.32,1.5,-1.15],.06);m.beam('oak',0x6b4a30,[-.36,1.48,-1.15],[.36,1.48,-1.15],.07)}})
  const folk=makeFolk(kit,[{id:'one',x:0,z:-.45,y:.3,a:-PI/2,as:['crone','elder','docker','goodwife'][site.index],dye:[0x7b2f25,0x2f5a50,0x3f5a6b,0x6b4a7a][site.index],pose:'sit',far:240},{id:'two',x:0,z:.75,y:.3,a:-PI/2,as:['clerk','maid','cook','elder'][site.index],dye:[0x3f5a6b,0x7a5a26,0x7b2f25,0x4d6b3a][site.index],pose:'sit',far:240}])
  const e={r,root,list,boat,folk,cheer:0};built.set(r.id,e);return e
 }
 function drop(e){e.folk.dispose();e.root.traverse(o=>{if(o.isGoods||o.userData.shared)return;o.geometry?.dispose();if(o.material?.name==='Far light')o.material.dispose()});e.root.removeFromParent();built.delete(e.r.id)}
 // The best anybody has done, sailing the way they sailed it.
 function haunt(q,course){
  lay();if(!q?.path?.length)return
  const m=model({id:'ghost',hull:q.hull,fit:q.fit,name:'',crew:4,hp:200,ready:{}},false)
  shade??=new T.MeshLambertMaterial({name:'Best run',color:0x9fd8ff,emissive:0x2f77b0,emissiveIntensity:.7,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide})
  // Everything set and drawing, before the colour goes out of it.
  const as=Object.assign(vessel('ghost',{id:'west',x:0,z:0,yaw:0},q.hull),{fit:q.fit,active:true,anchor:false,sail:3,canvas:1,speed:10,x:m.root.position.x,z:0});for(let i=0;i<4;i++)m.update(as,i*.4,.4,()=>0,null,false,1,i*.4)
  m.root.traverse(o=>{if(!o.isMesh)return;if(o.isSkinnedMesh||o.material?.blending===T.AdditiveBlending||o.material?.isShaderMaterial||Array.isArray(o.material)){o.visible=false;return}o.userData.was=o.material;o.material=shade;o.castShadow=o.receiveShadow=false})
  m.root.visible=m.root.matrixWorldAutoUpdate=false;scene.add(m.root);ghost={...q,course,m}
 }
 function lay(){if(!ghost)return;ghost.m.root.traverse(o=>{if(o.userData.was)o.material=o.userData.was});ghost.m.root.removeFromParent();ghost.m.dispose();ghost=null}
 const best=id=>g.w.province?.races?.[id]?.[0]
 function event(m){
  const c=raceById.get(m.course),me=m.id===(g.p.mate||g.p.id),s=g.players?.find(p=>p.id===m.id),e=built.get(m.course);if(!c)return
  if(m.type==='raceGhost')return haunt(m.ghost,m.course)
  if(m.op==='start'){
   if(me){
    lay();run={c,at:g.w.time,from:g.clock,splits:[]};delta=null;flash=0
    g.places.say(c.name,'Red on the right.',{urgent:true,kind:'They’re off',note:m.top?'To beat  ·  '+m.top.name+'  ·  '+clock(m.top.t):'Nobody has been round it yet',time:4.5});g.sound?.play('horn',.8)
   }else if(s)g.note?.(s.name+' has crossed the line  ·  '+c.name)
   if(e)e.cheer=1
   return
  }
  if(m.op==='gate'&&me){
   if(run){run.splits.push(m.t)}
   delta=m.best===undefined?null:m.t-m.best;flash=1
   g.sound?.play('mark',.9);if(m.clean){g.sound?.play('gust',.7);g.sound?.play('sail',.5)}
   el.classList.toggle('clean',!!m.clean);return
  }
  if(m.op==='wrong'&&me){
   g.places.say('Wrong way','Red on the right. Come round and take it from the other side.',{urgent:true,now:true,kind:c.name,time:3.4});g.sound?.play('toll',.7);return
  }
  if(m.op==='off'&&me){
   const at=run?clock(max(0,g.w.time-run.at)):'';run=null;lay()
   g.places.say('Race over',{fast:'No fast passage between the buoys.',far:'You have left the course.',slow:'A quarter of an hour is as long as they wait. They have packed up and gone home.',ashore:'The race is for people who are in a boat.',left:'You went elsewhere.'}[m.why]||'',{urgent:true,now:true,kind:c.name,note:at&&'Stopped at '+at+'  ·  Cross the first line to go again',time:6});g.sound?.play('bell',.7);return
  }
  if(m.op==='finish'){
   if(e)e.cheer=1
   if(!me)return
   run=null;setTimeout(lay,4000)
   const t=clock(m.t),cup=m.cup>m.had
   g.places.say(t,m.first&&m.top?m.top.name+' held it at '+clock(m.top.t)+'. Somebody ought to tell them.':m.first?'Nobody has been round it faster. Nobody else has been round it.':m.own&&m.t<m.own?'Better than your last by '+(m.own-m.t).toFixed(1)+'. '+(m.top?m.top.name+' is still '+(m.t-m.top.t).toFixed(1)+' in front.':''):m.top?m.top.name+' did it '+(m.t-m.top.t).toFixed(1)+' faster, and will not mention it unless asked.':'You have done it quicker. The buoys remember.',{big:true,kind:c.name+(m.cup?'  ·  '+cupNames[m.cup]:''),note:cup?'The '+cupNames[m.cup]+' cup  ·  +'+(m.gold+m.marks)+' crowns':'',time:9})
   if(m.title)g.places.say(m.title,'Four courses, four gold cups. They have given you the ladle.',{big:true,kind:'The Nipissing Cup',time:8})
   g.sound?.play(m.cup?'success':'mark',.9);setTimeout(()=>g.sound?.play('applause',.8),700);setTimeout(()=>g.sound?.play('bell-ship',1),200)
  }
 }
 function sail(b,t,day,on){
  const p=b.cloth.geometry.attributes.position,q=b.cloth.geometry.userData.rest
  for(let i=0;i<p.count;i++){const u=(q[i*3]-.05)/b.L;p.setZ(i,.24*u*sin(t*7-u*7+b.seed)+.07*u*sin(t*12.3-u*11));p.setY(i,q[i*3+1]-.14*u*u+.05*u*sin(t*5.1-u*5+b.seed))}
  p.needsUpdate=true
  b.glow.material.uniforms.power.value=(on?1.1+.5*sin(t*5):.12)*(1.15-.65*day)+(on?.35:0)
 }
 function update(dt,camera,wave){
  const wind=windAt(g.w.time).yaw,eye=camera.position,t=g.clock,day=g.day??1,s=g.p.ship?.active&&!g.p.travel?g.p.ship:null,r=g.p.race
  for(const c of races){
   const d=min(...c.gates.map(q=>hypot(q[0]-eye.x,q[1]-eye.z))),e=built.get(c.id)
   if(d<1900&&!e)build(c);else if(d>2500&&e)drop(e)
  }
  for(const e of built.values()){
   const next=r?.id===e.r.id?r.g%e.r.gates.length:0
   for(const b of e.list){
    const d=hypot(b.at.x-eye.x,b.at.z-eye.z)
    b.root.visible=b.root.matrixWorldAutoUpdate=d<1500
    if(!b.root.visible)continue
    const cast=d<160;if(b.cast!==cast){b.cast=cast;for(const m of b.hull)m.castShadow=cast}
    const on=b.gate===next;b.root.position.y=(wave?wave(b.at.x,b.at.z,t):.05*sin(t*1.4+b.seed))-.08
    b.root.rotation.x=.07*sin(t*1.25+b.seed);b.root.rotation.z=.08*sin(t*1.05+b.seed*1.7)
    b.cloth.rotation.y=PI/2-wind-b.root.rotation.y
    if(d<420)sail(b,t,day,on);else b.glow.material.uniforms.power.value=(on?1.1+.5*sin(t*5):.12)*(1.15-.65*day)+(on?.35:0)
   }
   e.boat.bob?.(t);e.folk.update({t,g,camera,night:day<.5?1:0});e.cheer=max(0,e.cheer-dt*.12)
  }
  // Ahead of the bow.
  const c=r&&raceById.get(r.id),near=!r&&s&&races.find(c=>hypot(c.gates[0][0]-s.x,c.gates[0][1]-s.z)<380)
  const gate=c?gateAt(c,r.g):near?near.gates[0]:null
  veil.visible=veil.matrixWorldAutoUpdate=!!gate
  if(gate){const [x,z,yaw,w]=gate,H=r?26:15;veil.position.set(x,H/2-.4,z);veil.scale.set(w*2,H,1);veil.rotation.y=-yaw;const u=veil.material.uniforms;u.t.value=t;u.power.value=(r?.8:.4)*(1.25-.5*day)*min(1,hypot(x-eye.x,z-eye.z)/60)}
  way.visible=way.matrixWorldAutoUpdate=!!gate&&hypot(gate[0]-eye.x,gate[1]-eye.z)<900
  if(way.visible){way.position.set(gate[0],0,gate[1]);way.rotation.y=-gate[2];way.children.forEach((m,i)=>{m.position.y=.5+(wave?max(0,wave(gate[0],gate[1],t)):0);m.material.opacity=(r?.75:.45)*(.25+.75*max(0,sin(t*4.2-i*1.1)))})}
  // Somebody else's best, or your own.
  if(ghost&&c&&ghost.course===c.id){
   const k=g.w.time-r.at,i=floor(k),a=ghost.path[i],b=ghost.path[i+1]
   if(a&&b){
    const f=k-i,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,yaw=a[2]+wrap(b[2]-a[2])*f,d=s?hypot(x-s.x,z-s.z):99
    ghost.m.root.visible=ghost.m.root.matrixWorldAutoUpdate=true;ghost.m.root.position.set(x,(wave?wave(x,z,t):0)+.05,z);ghost.m.root.rotation.set(.02*sin(t*1.1),-yaw,.03*sin(t*.9),'YXZ');shade.opacity=.3*min(1,max(.1,(d-14)/30))
   }else if(ghost.m.root.visible&&i>=ghost.path.length-1)ghost.m.root.visible=ghost.m.root.matrixWorldAutoUpdate=false
  }
  if(near&&g.mode==='nav'&&hint!==near.id&&hypot(near.gates[0][0]-s.x,near.gates[0][1]-s.z)<300){
   hint=near.id;const top=best(near.id),mine=g.w.province?.races?.[near.id]?.find(q=>q.name===g.p.name)
   g.places.say(near.name,near.line,{kind:'Cross the line and the clock starts',note:top?top.name+'  ·  '+clock(top.t)+(mine&&mine!==top?'      You  ·  '+clock(mine.t):''):'Gold  '+clock(near.cups[0])+'     Silver  '+clock(near.cups[1])+'     Bronze  '+clock(near.cups[2]),time:7})
  }else if(!near&&!r&&hint&&s&&races.every(c=>hypot(c.gates[0][0]-s.x,c.gates[0][1]-s.z)>700))hint=0
  hud(dt,camera,c,r,gate,s)
 }
 function hud(dt,camera,c,r,gate,s){
  const on=!!(c&&g.mode==='nav');el.classList.toggle('on',on)
  if(!on){arrow.hidden=true;return}
  const total=gatesOf(c)-1,rival=(g.players||[]).find(p=>p.id!==g.p.id&&p.id!==g.p.mate&&p.race?.id===r.id)
  flash=max(0,flash-dt*.4)
  face.textContent=clock(max(0,g.w.time-r.at));el.classList.toggle('gust',(s?.gust||0)>g.w.time)
  const text=(delta===null?'':'<em class="'+(delta<=0?'up':'down')+'">'+(delta<=0?'−':'+')+abs(delta).toFixed(1)+'</em>')+(rival?'<span>'+rival.name.replace(/[<&]/g,'')+'  '+(rival.race.g===r.g?'level':rival.race.g>r.g?rival.race.g-r.g+' ahead':r.g-rival.race.g+' behind')+'</span>':'')
  const sig=c.id+r.g+text;if(sig!==last){last=sig;title.textContent=c.name;line.innerHTML=text;rail.innerHTML=Array.from({length:total},(_,i)=>`<u class="${i<r.g-1?'done':i===r.g-1?'next':''}"></u>`).join('')}
  // Which way to the next pair, on the glass or at the edge of it.
  const [x,z]=gate,d=hypot(x-s.x,z-s.z);v.set(x,7,z).project(camera);let X=v.x,Y=v.y
  const out=v.z>1||abs(X)>.9||abs(Y)>.82
  if(out){if(v.z>1){X=-X;Y=-Y}const side=wrap(atan2(x-camera.position.x,camera.position.z-z)-atan2(camera.matrixWorld.elements[8]*-1,camera.matrixWorld.elements[10]));X=side>0?.9:-.9;Y=.1}
  arrow.hidden=d<34;arrow.className=out?X>0?'right':'left':'';arrow.style.left=(X+1)*50+'%';arrow.style.top=(1-Y)*50+'%';arrow.textContent=round(d/5)*5+' m'
 }
 return {update,event,state:()=>({on:g.p.race,ghost:!!ghost?.m.root.visible,built:[...built.keys()],run:!!run}),best}
}
